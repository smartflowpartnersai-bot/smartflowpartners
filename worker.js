
const ALLOWED_HOSTS = new Set([
  "smartflowpartners.smartflowpartnersai.workers.dev",
  "smartflowpartners.ai"
]);

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({
        status: "ok",
        service: "SmartFlowPartners API",
        version: "6.4.4"
      });
    }

    if (url.pathname !== "/api/leads") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    let stage = "request_validation";

    try {
      if (!(request.headers.get("Content-Type") || "").includes("application/json")) {
        return json({ error: "Unsupported content type" }, 415);
      }

      const raw = await request.text();

      if (new TextEncoder().encode(raw).length > 16000) {
        return json({ error: "Request too large" }, 413);
      }

      let data;

      try {
        data = JSON.parse(raw);
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      if (!data || typeof data !== "object" || Array.isArray(data)) {
        return json({ error: "Invalid request" }, 400);
      }

      const limits = {
        name: 150,
        email: 254,
        company: 200,
        companyType: 150,
        mainProblem: 500,
        frequency: 100,
        goal: 500,
        problemDetails: 4000,
        recommendation: 1000,
        source: 100
      };

      const payload = {};

      for (const [field, limit] of Object.entries(limits)) {
        const value = data[field] ?? "";

        if (typeof value !== "string" || value.length > limit) {
          return json({ error: "Invalid field", field }, 400);
        }

        payload[field] = value.trim();
      }

      if (
        !payload.name ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) ||
        data.consent !== true
      ) {
        return json({ error: "Required fields or consent missing" }, 400);
      }

      payload.consent = true;

      if (
        !env.TURNSTILE_SECRET_KEY ||
        !env.MAKE_WEBHOOK_URL ||
        !env.MAKE_API_KEY
      ) {
        return json({ error: "Service unavailable" }, 503);
      }

      if (
        typeof data.turnstileToken !== "string" ||
        !data.turnstileToken ||
        data.turnstileToken.length > 2048
      ) {
        return json({ error: "Security token required" }, 403);
      }

      stage = "turnstile_verification";

      const verification = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            secret: env.TURNSTILE_SECRET_KEY,
            response: data.turnstileToken
          })
        }
      );

      if (!verification.ok) {
        return json({ error: "Security service unavailable" }, 503);
      }

      const result = await verification.json();

      if (
        !result.success ||
        !ALLOWED_HOSTS.has(result.hostname) ||
        result.hostname !== url.hostname ||
        result.action !== "lead_submit"
      ) {
        return json({ error: "Security verification failed" }, 403);
      }

      stage = "make_url_validation";

      const makeUrl = new URL(env.MAKE_WEBHOOK_URL.trim());

      if (
        makeUrl.protocol !== "https:" ||
        makeUrl.hostname !== "hook.eu1.make.com" ||
        makeUrl.username ||
        makeUrl.password ||
        makeUrl.port ||
        makeUrl.search ||
        makeUrl.hash ||
        !/^\/[a-zA-Z0-9]+$/.test(makeUrl.pathname)
      ) {
        console.error("SFP_LEAD_API_ERROR", {
          stage,
          errorReason: "UNEXPECTED_WEBHOOK_URL"
        });

        return json({ error: "Service unavailable" }, 503);
      }

      stage = "make_header_validation";

      const key = env.MAKE_API_KEY.trim();

      if (!/^[\x21-\x7e]{1,512}$/.test(key)) {
        console.error("SFP_LEAD_API_ERROR", {
          stage,
          errorReason: "INVALID_API_KEY_FORMAT"
        });

        return json({ error: "Service unavailable" }, 503);
      }

      const headers = new Headers({
        "Content-Type": "application/json",
        "x-make-apikey": key
      });

      stage = "make_webhook";

      const makeResponse = await fetch(makeUrl.href, {
        method: "POST",
        redirect: "manual",
        headers,
        body: JSON.stringify(payload)
      });

      if (!makeResponse.ok) {
        console.error("SFP_LEAD_API_ERROR", {
          stage,
          upstreamStatus: makeResponse.status
        });

        return json({ error: "Submission failed" }, 502);
      }

      return json({
        success: true,
        message: "Submission accepted"
      }, 202);

    } catch (error) {
      const detail = String(error?.message || "");

      console.error("SFP_LEAD_API_ERROR", {
        stage,
        errorType: error?.name === "TypeError"
          ? "TypeError"
          : "OtherError",
        errorReason: /invalid url|failed to parse url/i.test(detail)
          ? "INVALID_URL"
          : /header/i.test(detail)
          ? "INVALID_HEADER"
          : /redirect/i.test(detail)
          ? "REDIRECT_ERROR"
          : "OTHER_ERROR"
      });

      return json({
        error: "Internal server error"
      }, 500);
    }
  }
};

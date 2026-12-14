export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "ok",
        service: "SmartFlowPartners API",
        version: "6.2"
      });
    }

    return env.ASSETS.fetch(request);
  }
};

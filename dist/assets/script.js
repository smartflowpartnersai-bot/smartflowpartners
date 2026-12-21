const config = JSON.parse(document.getElementById('sfp-config').textContent);
const messages = JSON.parse(document.getElementById('sfp-i18n').textContent);
const t = (key, vars={}) => (messages[key] || key).replace(/\{(\w+)\}/g, (_,k) => vars[k] ?? '');
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav-links");

toggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("menu-open", isOpen);
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

const TURNSTILE_SITE_KEY = "0x4AAAAAAGvqB7gf40UJycoK";

async function sendLead(payload, button, message) {
  if (button.disabled) return;

  button.disabled = true;
  message.textContent = t('lead.verify');
  message.style.color = "var(--primary)";

  const container = document.createElement("div");
  container.style.margin = "12px 0";
  button.before(container);

  let widgetId;
  let timeout;

  try {
    if (!window.turnstile) {
      throw new Error(t('lead.unavailable'));
    }

    const token = await new Promise((resolve, reject) => {
      timeout = setTimeout(() => {
        reject(new Error(t('lead.timeout')));
      }, 120000);

      widgetId = window.turnstile.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        action: "lead_submit",
        theme: "auto",
        size: "flexible",
        callback: resolve,
        "error-callback": () => {
          reject(new Error(t('lead.failed')));
        },
        "expired-callback": () => {
          reject(new Error(t('lead.expired')));
        }
      });
    });

    clearTimeout(timeout);
    message.textContent = t('lead.sending');

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...payload,
        turnstileToken: token
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(t('lead.sendError'));
    }

    message.textContent =
      t('lead.success');
    message.style.color = "#26804a";
    // Record a conversion only after server-confirmed success, with no form fields.
    try { window.SFPAnalytics?.track("generate_lead", payload.source === "Formularz kontaktowy" ? "contact_form" : "solution_wizard"); } catch {}

    return true;

  } catch (error) {
    message.textContent =
      error.message + " " + t("lead.retry");
    message.style.color = "#b34b4b";

    return false;

  } finally {
    clearTimeout(timeout);

    if (widgetId !== undefined) {
      window.turnstile.remove(widgetId);
    }

    container.remove();
    button.disabled = false;
  }
}


const form = document.getElementById("contactForm");

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!form.reportValidity()) return;

  const fd = new FormData(form);

  const payload = {
    name: String(fd.get("name") || "").trim(),
    email: String(fd.get("email") || "").trim(),
    company: String(fd.get("company") || "").trim(),
    companyType: "",
    mainProblem: form.elements.service
      .selectedOptions[0].textContent.trim(),
    frequency: "",
    goal: "",
    problemDetails: String(fd.get("message") || "").trim(),
    recommendation: "",
    consent: form.elements.consent.checked,
    source: "Formularz kontaktowy"
  };

  const success = await sendLead(
    payload,
    form.querySelector('button[type="submit"]'),
    document.getElementById("formNote")
  );

  if (success) form.reset();
});


// =========================
// Asystent Usprawnień
// =========================
const solutionLauncher = document.getElementById("solutionLauncher");
const solutionModal = document.getElementById("solutionModal");
const solutionWizard = document.getElementById("solutionWizard");
const wizardSteps = [...document.querySelectorAll(".wizard-step")];
const wizardNext = document.getElementById("wizardNext");
const wizardBack = document.getElementById("wizardBack");
const wizardControls = document.getElementById("wizardControls");
const wizardProgressBar = document.getElementById("wizardProgressBar");
const wizardStepLabel = document.getElementById("wizardStepLabel");
const wizardTime = document.getElementById("wizardTime");
let currentWizardStep = 1;

function openSolutionModal() {
  solutionModal.classList.add("open");
  solutionModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("menu-open");
  setTimeout(() => {
    const firstInput = solutionModal.querySelector(".wizard-step.active input, .wizard-step.active textarea");
    if (firstInput) firstInput.focus();
  }, 100);
}

function closeSolutionModal() {
  solutionModal.classList.remove("open");
  solutionModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("menu-open");
  solutionLauncher.focus();
}

solutionLauncher.addEventListener("click", openSolutionModal);
document.querySelectorAll("[data-close-modal]").forEach(el => {
  el.addEventListener("click", closeSolutionModal);
});
document.addEventListener("keydown", event => {
  if (event.key === 'Tab' && solutionModal.classList.contains('open')) {
    const focusable=[...solutionModal.querySelectorAll('button:not(:disabled), input, textarea, a[href], select')].filter(el=>el.getClientRects().length);
    if(focusable.length){const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
  }
  if (event.key === "Escape" && solutionModal.classList.contains("open")) {
    closeSolutionModal();
  }
});

function showWizardStep(step) {
  currentWizardStep = step;
  wizardSteps.forEach(item => {
    item.classList.toggle("active", Number(item.dataset.step) === step);
  });

  const isResult = step === 6;
  wizardControls.style.display = isResult ? "none" : "flex";
  wizardBack.disabled = step === 1;
  wizardNext.textContent = step === 5 ? t('js.000') : t('js.001');

  const progress = isResult ? 100 : step * 20;
  wizardProgressBar.style.width = `${progress}%`;
  wizardStepLabel.textContent = isResult ? t('js.extra.236') : t('wizard.step', {step});
  wizardTime.textContent = isResult ? t('js.002') : t('js.003');
}

function validateWizardStep(step) {
  const stepElement = wizardSteps.find(item => Number(item.dataset.step) === step);
  if (!stepElement) return false;

  const requiredInputs = [...stepElement.querySelectorAll("[required]")];
  for (const input of requiredInputs) {
    if (input.type === "radio") {
      const checked = stepElement.querySelector(`input[name="${input.name}"]:checked`);
      if (!checked) {
        const firstOption = stepElement.querySelector(".wizard-option > span");
        if (firstOption) {
          firstOption.animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
            { duration: 260 }
          );
        }
        return false;
      }
    } else if (!input.value.trim()) {
      input.focus();
      return false;
    }
  }
  return true;
}

function getWizardValue(name) {
  const field = solutionWizard.elements[name];
  if (!field) return "";
  if (field instanceof RadioNodeList) return field.value;
  return field.value;
}

function buildRecommendation() {
  const problem = getWizardValue("mainProblem");
  const goal = getWizardValue("goal");
  const frequency = getWizardValue("frequency");

  const recommendations = {
    manual: {
      title: t('js.extra.237'),
      description: t('js.004'),
      plan: [
        t('js.005'),
        t('js.006'),
        t('js.extra.238'),
        t('js.007')
      ]
    },
    process: {
      title: t('js.extra.239'),
      description: t('js.008'),
      plan: [
        t('js.extra.240'),
        t('js.009'),
        t('js.extra.241'),
        t('js.010')
      ]
    },
    data: {
      title: t('js.011'),
      description: t('js.012'),
      plan: [
        t('js.013'),
        t('js.extra.242'),
        t('js.extra.243'),
        t('js.014')
      ]
    },
    ai: {
      title: t('js.015'),
      description: t('js.016'),
      plan: [
        t('js.017'),
        t('js.018'),
        t('js.019'),
        t('js.020')
      ]
    }
  };

  let selected = recommendations[problem] || recommendations.process;

  if (goal === "decisions" && problem !== "data") {
    selected = {
      title: t('js.extra.244'),
      description: t('js.021'),
      plan: [
        t('js.022'),
        t('js.023'),
        t('js.extra.243'),
        t('js.extra.246')
      ]
    };
  }

  if (frequency === "daily") {
    selected.description += t('js.024');
  }

  document.getElementById("resultTitle").textContent = selected.title;
  document.getElementById("resultDescription").textContent = selected.description;
  document.getElementById("resultPlan").replaceChildren(...selected.plan.map((item, index) => {const div=document.createElement('div'); const span=document.createElement('span'); span.textContent=String(index+1).padStart(2,'0'); div.append(span, document.createTextNode(item));return div;}));
}

wizardNext.addEventListener("click", () => {
  if (!validateWizardStep(currentWizardStep)) return;

  if (currentWizardStep === 5) {
    buildRecommendation();
    showWizardStep(6);
  } else {
    showWizardStep(currentWizardStep + 1);
  }
});

wizardBack.addEventListener("click", () => {
  if (currentWizardStep > 1) showWizardStep(currentWizardStep - 1);
});




document.getElementById("resultSubmit")
  .addEventListener("click", async () => {

    const name = getWizardValue("leadName").trim();
    const email = getWizardValue("leadEmail").trim();
    const consent = solutionWizard.elements["leadConsent"].checked;
    const message = document.getElementById("resultMessage");
    const button = document.getElementById("resultSubmit");

    if (!name || !email ||
        !solutionWizard.elements.leadEmail.checkValidity() ||
        !consent) {
      message.textContent = t("js.025");
      message.style.color = "#b34b4b";
      return;
    }

    const label = name =>
      solutionWizard
        .querySelector(`input[name="${name}"]:checked`)
        ?.nextElementSibling
        ?.querySelector("strong")
        ?.textContent || "";

    const payload = {
      name,
      email,
      company: getWizardValue("leadCompany").trim(),
      companyType: label("companyType"),
      mainProblem: label("mainProblem"),
      frequency: label("frequency"),
      goal: label("goal"),
      problemDetails: getWizardValue("problemDetails").trim(),
      recommendation: document.getElementById("resultTitle").textContent,
      consent,
      source: "Asystent Usprawnien"
    };

    const success = await sendLead(
      payload,
      button,
      message
    );

    if (success) {
      button.disabled = true;
    }
  });


solutionWizard.addEventListener("submit",e=>e.preventDefault());
showWizardStep(1);

// Product inquiry: preserve existing message and let the customer edit before submission.
document.querySelectorAll('[data-finance-inquiry]').forEach(link => link.addEventListener('click', () => {
  const field = form.elements.message;
  const inquiry = t('finance.inquiry');
  if (!field.value.includes(inquiry)) field.value = field.value.trim() ? field.value + '\n\n' + inquiry : inquiry;
  form.elements.service.value = 'other';
}));

// V6.5: prepare an inquiry; the visitor reviews and submits it via the existing secured form.
document.querySelectorAll('[data-section-inquiry]').forEach(link => link.addEventListener('click', () => {
  const section = link.dataset.sectionInquiry;
  const inquiry = t(section + '.inquiry');
  const field = form.elements.message;
  if (!field.value.includes(inquiry)) field.value = field.value.trim() ? field.value + '\n\n' + inquiry : inquiry;
  form.elements.service.value = section === 'academy' ? 'academy' : section.startsWith('beauty.') ? 'beauty' : 'other';
}));

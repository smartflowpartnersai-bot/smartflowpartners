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

const form = document.getElementById("contactForm");
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const fd = new FormData(form);
  const lines = [t('mail.name')+': '+fd.get('name'), t('mail.email')+': '+fd.get('email'), t('mail.company')+': '+fd.get('company'), t('mail.service')+': '+form.elements.service.selectedOptions[0].textContent, '', fd.get('message')];
  window.location.href = `mailto:${config.email}?subject=${encodeURIComponent(t('mail.contactSubject'))}&body=${encodeURIComponent(lines.join('\n'))}`;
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



document.getElementById("resultSubmit").addEventListener("click", () => {
  const name = getWizardValue("leadName").trim();
  const email = getWizardValue("leadEmail").trim();
  const consent = solutionWizard.elements["leadConsent"].checked;
  const message = document.getElementById("resultMessage");

  if (!name || !email || !solutionWizard.elements.leadEmail.checkValidity() || !consent) {
    message.textContent = t('js.025');
    message.style.color = "#b34b4b";
    return;
  }

  const subject = encodeURIComponent(t('js.026'));
  const label = name => solutionWizard.querySelector(`input[name="${name}"]:checked`)?.nextElementSibling?.querySelector('strong')?.textContent || '';
  const body = encodeURIComponent([
    t('mail.name')+': '+name, t('mail.email')+': '+email, t('mail.company')+': '+getWizardValue('leadCompany'), '',
    t('mail.industry')+': '+label('companyType'), t('mail.problem')+': '+label('mainProblem'), t('mail.frequency')+': '+label('frequency'), t('mail.goal')+': '+label('goal'), '',
    t('mail.details')+':', getWizardValue('problemDetails'), '', t('mail.recommendation')+':', document.getElementById('resultTitle').textContent
  ].join('\n'));

  message.textContent = t('js.027');
  message.style.color = "var(--primary)";
  window.location.href = `mailto:${config.email}?subject=${subject}&body=${body}`;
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

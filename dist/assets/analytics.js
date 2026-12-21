/* Optional first-party consent gate for GA4. Basic consent mode: no Google tag until consent. */
(() => {
  'use strict';
  const config = JSON.parse(document.getElementById('sfp-config').textContent);
  const messages = JSON.parse(document.getElementById('sfp-i18n').textContent);
  const id = config.analytics?.measurementId || '';
  const days = Number(config.analytics?.consentDays ?? 180);
  const key = 'sfp.analytics-consent.v1';
  const banner = document.getElementById('sfpConsent');
  const settings = document.getElementById('sfpPrivacySettings');
  const status = document.getElementById('sfpConsentStatus');
  // Never send analytics for local previews, staging or unknown IDs.
  const allowedHost = location.protocol === 'https:' && location.hostname === new URL(config.domain).hostname;
  let active = false;
  window.SFPAnalytics = { track() {} };
  if (!allowedHost || !/^G-[A-Z0-9]{6,20}$/.test(id)) return;
  const consentFlags = state => ({
    analytics_storage: state,
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  const cleanLocation = () => location.origin + location.pathname;
  function readChoice() {
    try {
      const c = JSON.parse(localStorage.getItem(key) || 'null');
      if (c && (c.choice === 'granted' || c.choice === 'denied') &&
          c.id === id && Number.isFinite(c.time) && c.time <= Date.now() &&
          (Date.now() - c.time) < days * 86400000) return c.choice;
    } catch {}
    return null;
  }
  function store(choice) {
    try { localStorage.setItem(key, JSON.stringify({ choice, id, time: Date.now() })); } catch {}
  }
  function activate() {
    if (active) return;
    active = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', consentFlags('denied'));
    window.gtag('consent', 'update', consentFlags('granted'));
    window.gtag('js', new Date());
    window.gtag('config', id, {
      send_page_view: false, cookie_expires: days * 86400, cookie_update: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: cleanLocation(), page_referrer: ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
    window.gtag('event', 'page_view', { page_location: cleanLocation(), page_referrer: '' });
  }
  function clearCookies() {
    const domains = ['', location.hostname, '.' + location.hostname];
    // Delete known GA cookies for this site's root path (not unrelated cookies).
    for (const raw of document.cookie.split(';')) {
      const name = raw.split('=')[0].trim();
      if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name) && name !== '_gid' && !name.startsWith('_gat')) continue;
      for (const domain of domains) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
      }
    }
  }
  function choose(choice) {
    store(choice);
    banner.hidden = true;
    status.textContent = messages[choice === 'granted' ? 'analytics.status.accepted' : 'analytics.status.rejected'];
    if (choice === 'granted') { activate(); return; }
    window['ga-disable-' + id] = true;
    clearCookies();
    // If already active, reload immediately with the disabled consent state.
    if (active) { active = false; location.reload(); }
  }
  window.SFPAnalytics.track = (event, source) => {
    if (!active || typeof window.gtag !== 'function') return;
    if (!['generate_lead', 'ebook_checkout_click', 'finance_demo_open'].includes(event)) return;
    const params = { page_location: cleanLocation(), page_referrer: '' };
    if (event === 'generate_lead' && ['contact_form','solution_wizard'].includes(source)) params.lead_source = source;
    window.gtag('event', event, params);
  };
  document.addEventListener('click', event => {
    const link = event.target.closest?.('[data-sfp-event]');
    if (link) window.SFPAnalytics.track(link.dataset.sfpEvent);
  });
  document.getElementById('sfpAcceptAnalytics').addEventListener('click', () => choose('granted'));
  document.getElementById('sfpRejectAnalytics').addEventListener('click', () => choose('denied'));
  settings.hidden = false;
  settings.addEventListener('click', () => { banner.hidden = false; document.getElementById('sfpRejectAnalytics').focus(); });
  const choice = readChoice();
  if (choice === 'granted') activate();
  else {
    window['ga-disable-' + id] = true;
    clearCookies();
    banner.hidden = choice !== null;
  }
})();

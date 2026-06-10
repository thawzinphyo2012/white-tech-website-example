(function () {
  const origin = window.location.origin;
  const API_URL =
    (origin.includes('127.0.0.1') || origin.includes('localhost')) && window.location.port === '8000'
      ? origin + '/api/contact'
      : 'http://127.0.0.1:8000/api/contact';

  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const errEl = document.getElementById('form-error');
    const btn = document.getElementById('contact-submit');
    const t = window.I18n ? I18n.get.bind(I18n) : function (k) {
      return k;
    };
    errEl.classList.add('hidden');
    btn.disabled = true;
    const page = document.body.getAttribute('data-page');
    const submitKey = page === 'get-started' ? 'gs.form.submit' : 'form.submit';
    btn.textContent = t('form.sending');
    const subjectKey = contactForm.subject.value;
    const payload = {
      name: contactForm.name.value,
      email: contactForm.email.value,
      company: contactForm.company.value || null,
      subject: window.I18n ? I18n.subjectLabel(subjectKey) : subjectKey,
      message: contactForm.message.value,
    };
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(function () {
        return {};
      });
      if (!res.ok) throw new Error(data.message || t('form.error'));
      document.getElementById('form-success').classList.remove('hidden');
      contactForm.classList.add('hidden');
      contactForm.reset();
    } catch (err) {
      errEl.textContent = err.message + t('form.errorHint');
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = t(submitKey);
    }
  });
})();

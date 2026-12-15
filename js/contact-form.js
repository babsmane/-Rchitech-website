/* contact-form.js — formulaire de contact (chargé sur contact.html et en/contact.html) ; textes dans la langue de la page */
(function () {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const T = en ? {
    sent: (name) => 'Thank you ' + name + ', your message has been sent. We will get back to you shortly.',
    failed: (mail) => 'Sending failed. Please try again or write to us directly at ' + mail + '.',
    subject: '[@rchitech website] ', name: 'Name', email: 'Email', service: 'Service',
    mailer: (mail) => 'Your email app is opening with your message ready to send. If nothing opens, write to us at ' + mail + '.'
  } : {
    sent: (name) => 'Merci ' + name + ', votre message a bien été envoyé. Nous vous répondons rapidement.',
    failed: (mail) => "L'envoi a échoué. Réessayez ou écrivez-nous directement à " + mail + '.',
    subject: '[Site @rchitech] ', name: 'Nom', email: 'Email', service: 'Service',
    mailer: (mail) => "Votre application de messagerie s'ouvre avec votre message prêt à envoyer. Si rien ne s'ouvre, écrivez-nous à " + mail + '.'
  };
  const form = document.getElementById('contact-form');
  if (!form) return;
  const success = document.getElementById('form-success');
  const status = document.getElementById('form-status');
  const select = form.elements.service;

  // 1. Présélection du service quand on arrive depuis une page de service (?service=cloud-devops)
  const wanted = new URLSearchParams(location.search).get('service');
  if (wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;

  function showSuccess(text) {
    document.getElementById('form-success-text').textContent = text;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  // 2. Envoi : vers un service d'envoi si data-endpoint est renseigné, sinon via le client mail du visiteur
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');
    if (!form.checkValidity()) { form.reportValidity(); return; }

    const d = Object.fromEntries(new FormData(form));
    const service = select.selectedOptions[0].textContent;

    if (form.dataset.endpoint) {
      try {
        const res = await fetch(form.dataset.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...d, service, lang: en ? 'en' : 'fr' })
        });
        if (!res.ok) throw new Error(res.status);
        showSuccess(T.sent(d.name));
      } catch (err) {
        status.textContent = T.failed(form.dataset.mailto);
        status.classList.add('is-error');
      }
      return;
    }

    const subject = T.subject + service + ' — ' + d.name;
    const sep = en ? ': ' : ' : ';
    const bodyText = T.name + sep + d.name + '\n' + T.email + sep + d.email + '\n' + T.service + sep + service + '\n\n' + d.message;
    location.href = 'mailto:' + form.dataset.mailto +
      '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText);
    showSuccess(T.mailer(form.dataset.mailto));
  });

  document.getElementById('form-reset').addEventListener('click', () => {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();

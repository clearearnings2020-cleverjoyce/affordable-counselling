const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const button = document.querySelector('#send');
let widget;
const sitekey = window.SITE_CONFIG?.turnstileSiteKey;
if (!sitekey || sitekey.startsWith('REPLACE_')) {
  status.textContent = 'The enquiry form is not available yet. Please use the email address above.';
} else {
  window.turnstileReady = () => {
    widget = window.turnstile.render('#turnstile', {
      sitekey, action: 'contact',
      callback: () => { button.disabled = false; status.textContent = ''; },
      'expired-callback': () => { button.disabled = true; status.textContent = 'Please complete the security check again.'; window.turnstile.reset(widget); },
      'error-callback': () => { button.disabled = true; status.textContent = 'The security check could not load. Please refresh or email Donna directly.'; }
    });
  };
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=turnstileReady&render=explicit';
  script.async = true;
  script.onerror = () => { status.textContent = 'The security check could not load. Please email Donna directly.'; };
  document.head.append(script);
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity() || button.disabled) return;
  const data = Object.fromEntries(new FormData(form));
  if (data.preference === 'phone' && !data.phone.trim()) { status.textContent = 'Please add a telephone number, or choose an email reply.'; document.querySelector('#phone').focus(); return; }
  data.token = window.turnstile?.getResponse(widget);
  button.disabled = true; form.setAttribute('aria-busy', 'true'); status.textContent = 'Sending your enquiry…';
  let sent = false;
  try {
    const response = await fetch('/api/contact', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data), signal: AbortSignal.timeout(25000) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'We could not send your enquiry. Please try again or email Donna directly.');
    sent = true; form.reset(); window.turnstile.remove(widget);
    status.textContent = 'Thank you. Your enquiry has been submitted for delivery to Donna. She will reply using your preferred contact method. There is no need to submit it again.';
    button.textContent = 'Enquiry submitted';
  } catch (error) {
    status.textContent = error.name === 'TimeoutError' || error.name === 'TypeError' ? 'We could not confirm delivery. Your enquiry may have gone through; please email Donna if you need to check.' : error.message;
  } finally {
    form.removeAttribute('aria-busy');
    if (!sent && window.turnstile && widget !== undefined) window.turnstile.reset(widget);
  }
});

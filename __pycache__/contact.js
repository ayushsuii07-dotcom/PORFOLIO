(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  function setStatus(kind, text) {
    if (!statusEl) return;
    statusEl.className = `show ${kind}`;
    statusEl.textContent = text;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim() || 'Portfolio enquiry';
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      setStatus('err', 'Please fill in your name, email, and message.');
      return;
    }

    submitBtn.disabled = true;
    setStatus('pending', 'Opening your email app…');

    const cleanMessage = message.replace(/\n/g, '%0D%0A');
    const mailtoLink = `mailto:ayushsuii07@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;

    window.location.href = mailtoLink;
    setStatus('ok', 'Your email app is opening with your message ready to send.');
    form.reset();
    submitBtn.disabled = false;
  });
})();

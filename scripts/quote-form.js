(() => {
  for (const form of document.querySelectorAll('[data-quote]')) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const status = form.querySelector('.form-status');
      status.textContent = 'Preview only: your inquiry has not been sent or saved. Please use DAYIN’s live contact form linked above.';
      status.focus();
    });
  }
})();

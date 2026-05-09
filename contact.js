/**
 * contact.js – JB Hi-Fi Prototype
 * Handles: inline field validation, XSS input sanitisation, form submission
 * Revised based on usability testing feedback (Assessment 3)
 * UED100 Assessment 3 | Jean Bosco Habonimana
 */

(function () {
  'use strict';

  // ── Security: strip HTML/script characters from input ───────
  function sanitise(str) {
    return str
      .replace(/[<>'"`;]/g, '')   // remove chars that enable XSS
      .trim();
  }

  // ── Validation rules ─────────────────────────────────────────
  const validators = {
    name: function (val) {
      if (!val) return 'Full name is required.';
      if (val.length < 2) return 'Name must be at least 2 characters.';
      if (!/^[a-zA-Z\s\-']+$/.test(val)) return 'Name may only contain letters, spaces and hyphens.';
      return '';
    },
    email: function (val) {
      if (!val) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address.';
      return '';
    },
    subject: function (val) {
      if (!val) return 'Please select a subject.';
      return '';
    },
    message: function (val) {
      if (!val) return 'Message is required.';
      if (val.length < 10) return 'Message must be at least 10 characters.';
      return '';
    }
  };

  // ── Show/clear inline error ───────────────────────────────────
  function setError(inputEl, errorEl, msg) {
    if (msg) {
      inputEl.classList.add('is-invalid');
      inputEl.classList.remove('is-valid');
      errorEl.textContent = msg;
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.classList.add('is-valid');
      errorEl.textContent = '';
    }
  }

  // ── Validate single field on blur ────────────────────────────
  function validateField(id) {
    const input = document.getElementById(id);
    const errorEl = document.getElementById(id + 'Error');
    if (!input || !errorEl) return true;

    const val = sanitise(input.value);
    const msg = validators[id](val);
    setError(input, errorEl, msg);
    return !msg;
  }

  // ── Attach blur listeners (inline validation on exit) ────────
  ['name', 'email', 'subject', 'message'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', function () { validateField(id); });
    el.addEventListener('input', function () {
      // Clear error as user types (once they've already triggered it)
      if (el.classList.contains('is-invalid')) validateField(id);
    });
  });

  // ── Character counter for message ────────────────────────────
  const messageEl = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  if (messageEl && charCount) {
    messageEl.addEventListener('input', function () {
      charCount.textContent = this.value.length;
    });
  }

  // ── Submit handler ────────────────────────────────────────────
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', function () {
      // Validate all fields
      const valid = ['name', 'email', 'subject', 'message']
        .map(validateField)
        .every(Boolean);

      if (!valid) {
        if (typeof Swal !== 'undefined') {
          Swal.fire({
            title: 'Please check the form',
            text: 'Some required fields need to be completed correctly.',
            icon: 'warning',
            confirmButtonText: 'OK'
          });
        }
        return;  
      }


      // Simulate successful submission
      const form = document.querySelector('.contact-form-box');
      const successEl = document.getElementById('formSuccess');

      submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Sending…';
      submitBtn.disabled = true;

      setTimeout(function () {
        if (successEl) {
          successEl.classList.remove('d-none');
          successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (typeof Swal !== 'undefined') {
          Swal.fire({
            title: 'Message Sent!',
            text: 'Your message has been submitted successfully.',
            icon: 'success',
            confirmButtonText: 'Great!'
          });
        }

        // Reset fields
        ['name', 'email', 'subject', 'message'].forEach(function (id) {
          const el = document.getElementById(id);
          if (el) {
            el.value = '';
            el.classList.remove('is-valid', 'is-invalid');
          }
          const errEl = document.getElementById(id + 'Error');
          if (errEl) errEl.textContent = '';
        });
        if (charCount) charCount.textContent = '0';
        submitBtn.innerHTML = '<i class="bi bi-send-fill me-2"></i>Send Message';
        submitBtn.disabled = false;
      }, 1200);
    });
  }

})();

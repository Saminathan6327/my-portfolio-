import { PERSONAL_INFO } from './data.js';

export function initContact() {
  const form = document.getElementById('contact-form');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const feedbackEl = document.getElementById('form-feedback');

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(field, message) {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function validateField(field) {
    const value = field.value.trim();
    if (field.id === 'name') {
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
    } else if (field.id === 'email') {
      if (!value) return 'Please enter your email address.';
      if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address.';
    } else if (field.id === 'subject') {
      if (!value) return 'Please enter a subject.';
      if (value.length < 3) return 'Subject must be at least 3 characters.';
    } else if (field.id === 'message') {
      if (!value) return 'Please write a brief message.';
      if (value.length < 10) return 'Message must be at least 10 characters.';
    }
    return '';
  }

  function setFormFeedback(type, htmlContent) {
    if (!feedbackEl) return;
    feedbackEl.className = `form-feedback ${type ? `is-${type}` : ''}`;
    feedbackEl.innerHTML = htmlContent;
    feedbackEl.setAttribute('role', type === 'error' ? 'alert' : 'status');
  }

  // Form Submission
  if (form) {
    const fields = ['name', 'email', 'subject', 'message']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    // Clear error live as user fixes input
    fields.forEach(field => {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, validateField(field));
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFormFeedback('', '');

      let firstInvalid = null;
      fields.forEach(field => {
        const errorMsg = validateField(field);
        setFieldError(field, errorMsg);
        if (errorMsg && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        setFormFeedback('error', 'Please fix the highlighted fields above before sending.');
        showToast('Please fix the highlighted form errors.', 'error');
        return;
      }

      const nameVal = document.getElementById('name').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const subjectVal = document.getElementById('subject').value.trim();
      const messageVal = document.getElementById('message').value.trim();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Preparing message...';

      const recipient = PERSONAL_INFO.email || 'saminathan6327@gmail.com';
      const mailBody = `Hi Saminathan,\n\n${messageVal}\n\n—\nFrom: ${nameVal}\nEmail: ${emailVal}`;
      const mailtoHref = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(mailBody)}`;

      try {
        if (PERSONAL_INFO.formEndpoint) {
          submitBtn.textContent = 'Sending message...';
          const res = await fetch(PERSONAL_INFO.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              name: nameVal,
              email: emailVal,
              subject: subjectVal,
              message: messageVal
            })
          });

          if (!res.ok) {
            throw new Error(`Server responded with status ${res.status}`);
          }

          setFormFeedback('success', 'Message sent successfully! Saminathan will reply soon.');
          showToast('Message sent successfully!', 'success');
          form.reset();
        } else {
          // Honest static-site fallback: open pre-filled email client & display link
          window.location.href = mailtoHref;
          setFormFeedback(
            'success',
            `Your message draft is ready in your email app. If it didn't open automatically, <a href="${escapeAttr(mailtoHref)}">click here to email ${escapeHtml(recipient)}</a> directly.`
          );
          showToast('Opening your email app with the pre-filled message.', 'success');
          form.reset();
        }
      } catch (err) {
        setFormFeedback(
          'error',
          `Could not send the message automatically. Please try again or <a href="${escapeAttr(mailtoHref)}">email ${escapeHtml(recipient)} directly</a>.`
        );
        showToast('Failed to send message. Please email directly.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Copy Email Button
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = copyEmailBtn.dataset.email || PERSONAL_INFO.email || 'saminathan6327@gmail.com';
      copyToClipboard(email).then(() => {
        showToast('Email address copied to clipboard!', 'success');
      }).catch(() => {
        showToast(`Could not copy automatically. Email: ${email}`, 'error');
      });
    });
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.left = '-9999px';
        temp.setAttribute('readonly', '');
        document.body.appendChild(temp);
        temp.select();
        const ok = document.execCommand('copy');
        temp.remove();
        if (ok) resolve();
        else reject(new Error('execCommand copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success: '✓', error: '✕', info: 'i' };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `
      <span class="toast-icon" aria-hidden="true">${icons[type] || '✓'}</span>
      <span>${escapeHtml(message)}</span>
      <button type="button" class="toast-close" aria-label="Dismiss notification">×</button>
    `;

    const dismiss = () => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease-out';
      setTimeout(() => toast.remove(), 250);
    };

    toast.querySelector('.toast-close')?.addEventListener('click', dismiss);
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.isConnected) dismiss();
    }, type === 'error' ? 5000 : 3800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }
}

// Progressive enhancement flag so CSS only hides .reveal elements when JS is active
document.documentElement.classList.add('js-ready');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Accessible Mobile Navigation Toggle
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle');
const primaryNav = document.getElementById('primary-nav');
const navLinks = primaryNav.querySelectorAll('.nav-link');

/**
 * Updates mobile navigation open state and aria-expanded attribute.
 * @param {boolean} isOpen
 */
function setNavOpen(isOpen) {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  primaryNav.classList.toggle('is-open', isOpen);
}

navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  setNavOpen(!expanded);
});

// Close mobile menu after selecting an in-page navigation link
navLinks.forEach((link) => {
  link.addEventListener('click', () => setNavOpen(false));
});

// Reset mobile menu state when resizing back to desktop width
window.addEventListener('resize', () => {
  if (window.innerWidth > 768 && navToggle.getAttribute('aria-expanded') === 'true') {
    setNavOpen(false);
  }
});

/* ==========================================================================
   2. Subtle Scroll-Reveal Micro-Animations
   ========================================================================== */
const revealElements = document.querySelectorAll('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -32px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ==========================================================================
   3. Accessible "Apply Now" Modal Dialog with Focus Management & Validation
   ========================================================================== */
const modal = document.getElementById('apply-modal');
const modalDialog = modal.querySelector('.modal-dialog');
const openModalButtons = document.querySelectorAll('.js-open-modal');
const closeModalTriggers = modal.querySelectorAll('[data-close-modal]');

const formView = document.getElementById('apply-form-view');
const successView = document.getElementById('apply-success-view');
const applicationForm = document.getElementById('application-form');

const nameInput = document.getElementById('applicant-name');
const emailInput = document.getElementById('applicant-email');
const portfolioInput = document.getElementById('applicant-portfolio');
const noteInput = document.getElementById('applicant-note');

const errorName = document.getElementById('error-name');
const errorEmail = document.getElementById('error-email');
const errorPortfolio = document.getElementById('error-portfolio');
const errorNote = document.getElementById('error-note');

const successHeading = document.getElementById('success-heading');
const successMessage = document.getElementById('success-message');

// Remember the triggering element so focus returns cleanly on modal close
let lastFocusedElement = null;

/**
 * Sets or clears an inline error message for a form field.
 * @param {HTMLInputElement | HTMLTextAreaElement} field
 * @param {HTMLElement} errorEl
 * @param {string} message
 */
function setFieldError(field, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

/**
 * Clears all form error messages.
 */
function clearAllErrors() {
  setFieldError(nameInput, errorName, '');
  setFieldError(emailInput, errorEmail, '');
  setFieldError(portfolioInput, errorPortfolio, '');
  setFieldError(noteInput, errorNote, '');
}

/**
 * Returns currently visible focusable elements inside the modal dialog.
 * @returns {HTMLElement[]}
 */
function getFocusableElements() {
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ];

  return Array.from(modalDialog.querySelectorAll(selectors.join(','))).filter(
    (el) => el.offsetParent !== null
  );
}

/**
 * Opens the application modal in form mode and focuses the first input.
 * @param {HTMLElement} trigger
 */
function openModal(trigger) {
  setNavOpen(false);
  lastFocusedElement = trigger;

  // Always start on the clean form view
  formView.hidden = false;
  successView.hidden = true;
  applicationForm.reset();
  clearAllErrors();

  modal.hidden = false;
  document.body.classList.add('modal-open');

  // Move focus into the modal dialog
  nameInput.focus();
}

/**
 * Closes the application modal and restores focus to the trigger element.
 */
function closeModal() {
  if (modal.hidden) {
    return;
  }

  modal.hidden = true;
  document.body.classList.remove('modal-open');

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

/**
 * Handles keyboard shortcuts inside the modal (Escape to close, Tab trap).
 * @param {KeyboardEvent} event
 */
function handleGlobalKeydown(event) {
  if (event.key === 'Escape') {
    if (!modal.hidden) {
      closeModal();
    } else if (navToggle.getAttribute('aria-expanded') === 'true') {
      setNavOpen(false);
      navToggle.focus();
    }
    return;
  }

  if (event.key === 'Tab' && !modal.hidden) {
    const focusables = getFocusableElements();
    if (focusables.length === 0) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

/**
 * Validates whether a non-empty string is a valid HTTP/HTTPS URL.
 * @param {string} value
 * @returns {boolean}
 */
function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates the application form client-side and reveals the confirmation view.
 * @param {SubmitEvent} event
 */
function handleFormSubmit(event) {
  event.preventDefault();

  const fullName = nameInput.value.trim();
  const email = emailInput.value.trim();
  const portfolio = portfolioInput.value.trim();
  const note = noteInput.value.trim();

  let firstInvalid = null;

  // Full name check
  if (fullName.length < 2) {
    setFieldError(nameInput, errorName, 'Please enter your full name.');
    firstInvalid = firstInvalid || nameInput;
  } else {
    setFieldError(nameInput, errorName, '');
  }

  // Email format check
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    setFieldError(emailInput, errorEmail, 'Please enter a valid email address.');
    firstInvalid = firstInvalid || emailInput;
  } else {
    setFieldError(emailInput, errorEmail, '');
  }

  // Optional portfolio URL check
  if (portfolio !== '' && !isValidUrl(portfolio)) {
    setFieldError(
      portfolioInput,
      errorPortfolio,
      'Please enter a valid URL starting with https:// or http://.'
    );
    firstInvalid = firstInvalid || portfolioInput;
  } else {
    setFieldError(portfolioInput, errorPortfolio, '');
  }

  // Brief motivation check
  if (note.length < 15) {
    setFieldError(
      noteInput,
      errorNote,
      'Please share at least 15 characters about your interest.'
    );
    firstInvalid = firstInvalid || noteInput;
  } else {
    setFieldError(noteInput, errorNote, '');
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Transition to confirmation view (no backend required)
  successHeading.textContent = `Thank you, ${fullName}!`;
  successMessage.textContent =
    `Your application for the remote Web Developer Internship (20/12/2026 – 20/01/2027) ` +
    `has been recorded. A confirmation note would be sent to ${email}.`;

  formView.hidden = true;
  successView.hidden = false;

  const doneButton = successView.querySelector('[data-close-modal]');
  if (doneButton) {
    doneButton.focus();
  }
}

// Clear individual field error indicators while the user types
[
  [nameInput, errorName],
  [emailInput, errorEmail],
  [portfolioInput, errorPortfolio],
  [noteInput, errorNote],
].forEach(([field, err]) => {
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') {
      setFieldError(field, err, '');
    }
  });
});

// Bind modal open, close, keyboard, and submit listeners
openModalButtons.forEach((btn) => {
  btn.addEventListener('click', () => openModal(btn));
});

closeModalTriggers.forEach((trigger) => {
  trigger.addEventListener('click', closeModal);
});

document.addEventListener('keydown', handleGlobalKeydown);
applicationForm.addEventListener('submit', handleFormSubmit);

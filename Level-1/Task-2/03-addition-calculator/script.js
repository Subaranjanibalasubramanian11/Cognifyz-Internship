// DOM element references
const calculatorForm = document.getElementById('calculator-form');
const firstInput = document.getElementById('first-number');
const secondInput = document.getElementById('second-number');
const errorMessage = document.getElementById('error-message');
const resultPanel = document.getElementById('result-panel');
const resultEquation = document.getElementById('result-equation');
const resultValue = document.getElementById('result-value');

// Formatter for readable numbers while preserving decimal precision
const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 12,
});

/**
 * Counts digits after the decimal point in a raw numeric string.
 * @param {string} raw
 * @returns {number}
 */
function countDecimals(raw) {
  const normalized = raw.trim().toLowerCase();
  if (!normalized || normalized.includes('e')) {
    return 0;
  }
  const parts = normalized.split('.');
  return parts.length === 2 ? parts[1].length : 0;
}

/**
 * Computes the sum while avoiding binary floating-point artifacts (e.g., 0.1 + 0.2).
 * @param {number} a
 * @param {number} b
 * @param {string} rawA
 * @param {string} rawB
 * @returns {number}
 */
function addPrecisely(a, b, rawA, rawB) {
  const rawSum = a + b;
  const maxDecimals = Math.min(
    Math.max(countDecimals(rawA), countDecimals(rawB)),
    12
  );

  // Use operand decimal precision for typical decimals; fallback to toPrecision for scientific notation
  let cleaned;
  if (maxDecimals > 0) {
    cleaned = Number(rawSum.toFixed(maxDecimals));
  } else if (Math.abs(rawSum) < 1e12 && !Number.isInteger(rawSum)) {
    cleaned = Number(rawSum.toPrecision(12));
  } else {
    cleaned = rawSum;
  }

  // Normalize -0 to 0
  return Object.is(cleaned, -0) ? 0 : cleaned;
}

/**
 * Formats a number for display in the equation and result panel.
 * @param {number} value
 * @returns {string}
 */
function formatNumber(value) {
  return numberFormatter.format(value);
}

/**
 * Displays a polite inline validation error and flags invalid fields.
 * @param {string} message
 * @param {boolean} markFirst
 * @param {boolean} markSecond
 */
function showError(message, markFirst, markSecond) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;

  firstInput.setAttribute('aria-invalid', String(markFirst));
  secondInput.setAttribute('aria-invalid', String(markSecond));
}

/**
 * Clears any active validation error and field flags.
 */
function clearError() {
  errorMessage.textContent = '';
  errorMessage.hidden = true;

  firstInput.removeAttribute('aria-invalid');
  secondInput.removeAttribute('aria-invalid');
}

/**
 * Resets the result output panel back to its neutral placeholder state.
 */
function resetResultPanel() {
  resultPanel.classList.remove('has-result');
  resultEquation.textContent = 'Enter two numbers to add';
  resultValue.textContent = '\u2014';
}

/**
 * Validates both inputs, calculates the sum, and renders the equation and result.
 * @param {SubmitEvent} event
 */
function handleCalculate(event) {
  event.preventDefault();

  const rawFirst = firstInput.value.trim();
  const rawSecond = secondInput.value.trim();

  const firstInvalid =
    rawFirst === '' || firstInput.validity.badInput || !Number.isFinite(Number(rawFirst));
  const secondInvalid =
    rawSecond === '' || secondInput.validity.badInput || !Number.isFinite(Number(rawSecond));

  if (firstInvalid || secondInvalid) {
    resetResultPanel();

    if (firstInput.validity.badInput || secondInput.validity.badInput) {
      showError('Please enter valid numeric values in both fields.', firstInvalid, secondInvalid);
    } else if (firstInvalid && secondInvalid) {
      showError('Please enter both a first number and a second number.', true, true);
    } else if (firstInvalid) {
      showError('Please enter a valid first number.', true, false);
    } else {
      showError('Please enter a valid second number.', false, true);
    }

    // Move focus to the first field needing attention
    (firstInvalid ? firstInput : secondInput).focus();
    return;
  }

  clearError();

  const firstNumber = Number(rawFirst);
  const secondNumber = Number(rawSecond);
  const sum = addPrecisely(firstNumber, secondNumber, rawFirst, rawSecond);

  const formattedFirst = formatNumber(firstNumber);
  const formattedSecond = secondNumber < 0
    ? `(${formatNumber(secondNumber)})`
    : formatNumber(secondNumber);

  resultEquation.textContent = `${formattedFirst} + ${formattedSecond} =`;
  resultValue.textContent = formatNumber(sum);
  resultPanel.classList.add('has-result');
}

/**
 * Handles the form reset action to clear errors, results, and refocus input.
 */
function handleClear() {
  clearError();
  resetResultPanel();
  firstInput.focus();
}

// Clear individual field errors as the user corrects their input
firstInput.addEventListener('input', () => {
  if (firstInput.getAttribute('aria-invalid') === 'true') {
    firstInput.removeAttribute('aria-invalid');
  }
});

secondInput.addEventListener('input', () => {
  if (secondInput.getAttribute('aria-invalid') === 'true') {
    secondInput.removeAttribute('aria-invalid');
  }
});

calculatorForm.addEventListener('submit', handleCalculate);
calculatorForm.addEventListener('reset', handleClear);

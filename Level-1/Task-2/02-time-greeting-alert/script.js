// DOM element references
const periodBadge = document.getElementById('period-badge');
const periodLabel = document.getElementById('period-label');
const clockTime = document.getElementById('clock-time');
const clockMeridiem = document.getElementById('clock-meridiem');
const greetingSummary = document.getElementById('greeting-summary');
const greetingButton = document.getElementById('greeting-button');

// Track last rendered period so aria-live only announces actual changes
let activePeriod = '';

/**
 * Maps the current 24-hour clock value to a contextual greeting and badge period.
 * - 05:00 to 11:59 -> Morning
 * - 12:00 to 16:59 -> Afternoon
 * - 17:00 to 20:59 -> Evening
 * - 21:00 to 04:59 -> Night
 * @param {number} hour24
 * @returns {{ period: string, label: string, greeting: string, note: string }}
 */
function getGreetingDetails(hour24) {
  if (hour24 >= 5 && hour24 <= 11) {
    return {
      period: 'morning',
      label: 'Morning',
      greeting: 'Good Morning!',
      note: 'Wishing you a focused and productive start to your day.',
    };
  }

  if (hour24 >= 12 && hour24 <= 16) {
    return {
      period: 'afternoon',
      label: 'Afternoon',
      greeting: 'Good Afternoon!',
      note: 'Hope your day is going smoothly so far.',
    };
  }

  if (hour24 >= 17 && hour24 <= 20) {
    return {
      period: 'evening',
      label: 'Evening',
      greeting: 'Good Evening!',
      note: 'Hope you are winding down after a great day.',
    };
  }

  return {
    period: 'night',
    label: 'Night',
    greeting: 'Good Night!',
    note: 'Make sure to get some well-deserved rest.',
  };
}

/**
 * Formats a Date object into 12-hour clock components with zero-padding.
 * @param {Date} date
 * @returns {{ time: string, meridiem: string, shortTime: string }}
 */
function formatLocalTime(date) {
  const hours24 = date.getHours();
  const meridiem = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;

  const hh = String(hours12).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  return {
    time: `${hh}:${mm}:${ss}`,
    meridiem,
    shortTime: `${hh}:${mm} ${meridiem}`,
  };
}

/**
 * Updates the live clock, time-period badge, and inline greeting summary.
 */
function updateClockAndGreeting() {
  const now = new Date();
  const { time, meridiem } = formatLocalTime(now);
  const details = getGreetingDetails(now.getHours());

  clockTime.textContent = time;
  clockMeridiem.textContent = meridiem;

  if (details.period !== activePeriod) {
    activePeriod = details.period;
    periodBadge.dataset.period = details.period;
    periodLabel.textContent = details.label;
    greetingSummary.textContent = `${details.greeting} ${details.note}`;
  }
}

/**
 * Displays a native JavaScript alert() dialog based on the current local time.
 */
function showGreetingAlert() {
  const now = new Date();
  const { shortTime } = formatLocalTime(now);
  const details = getGreetingDetails(now.getHours());

  alert(`${details.greeting}\nIt is currently ${shortTime}.\n${details.note}`);
}

// Render immediately on load, tick every second, and bind the button click event
updateClockAndGreeting();
setInterval(updateClockAndGreeting, 1000);
greetingButton.addEventListener('click', showGreetingAlert);

// Curated, WCAG-accessible color palette (white text contrast >= 4.5:1)
const colorPalette = [
  { name: 'Cobalt Blue', hex: '#2563EB', hoverHex: '#1D4ED8' },
  { name: 'Deep Teal', hex: '#0F766E', hoverHex: '#115E59' },
  { name: 'Royal Indigo', hex: '#4F46E5', hoverHex: '#4338CA' },
  { name: 'Plum Berry', hex: '#9D174D', hoverHex: '#831843' },
  { name: 'Burnt Sienna', hex: '#C2410C', hoverHex: '#9A3412' },
  { name: 'Forest Pine', hex: '#15803D', hoverHex: '#166534' },
];

// DOM element references
const root = document.documentElement;
const colorButton = document.getElementById('color-button');
const colorStatus = document.getElementById('color-status');
const clickCounter = document.getElementById('click-counter');

// State tracking the active palette index and total clicks
let currentIndex = 0;
let clickCount = 0;

/**
 * Updates CSS custom properties and status text to reflect the active color.
 * @param {{ name: string, hex: string, hoverHex: string }} color
 */
function applyColor(color) {
  root.style.setProperty('--btn-bg', color.hex);
  root.style.setProperty('--btn-hover', color.hoverHex);
  colorStatus.textContent = `${color.name} \u2022 ${color.hex}`;
}

/**
 * Advances to the next color in the palette and updates the click counter.
 */
function handleColorChange() {
  currentIndex = (currentIndex + 1) % colorPalette.length;
  clickCount += 1;

  applyColor(colorPalette[currentIndex]);
  clickCounter.textContent = `${clickCount} ${clickCount === 1 ? 'click' : 'clicks'}`;
}

// Initialize the default state on load and bind the click listener
applyColor(colorPalette[currentIndex]);
colorButton.addEventListener('click', handleColorChange);

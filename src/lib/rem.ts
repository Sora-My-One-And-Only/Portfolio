/** いまの 1rem が何 px か。表版では、大きな画面ほど大きくなる（styles/omote-fit.css） */
export const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

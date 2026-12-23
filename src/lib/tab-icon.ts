import { assetUrl } from './asset-url';

const ICONS = {
  usual: () => assetUrl('tab-icon.svg'),
  /** のぞき込むように近づいている */
  near: () => assetUrl('tab-icon-near.svg'),
  /** だれもいない */
  empty: () => 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
};

/** ブラウザのタブに出ている、うさぎの絵を替える */
export const setTabIcon = (icon: keyof typeof ICONS) =>
  document.querySelector('link[rel="icon"]')?.setAttribute('href', ICONS[icon]());

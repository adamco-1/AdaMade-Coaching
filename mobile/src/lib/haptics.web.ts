import {useApp} from './store';
/* Android phones vibrate from the browser. iPhones do not allow it, except for a light tap
   when a system switch is toggled, so the prototype borrows that. The real app uses expo-haptics. */
let label: HTMLLabelElement | null = null;
function iosTap() {
  if (typeof document === 'undefined') return;
  if (!label) {
    label = document.createElement('label'); label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;left:-99px;top:-99px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; label.appendChild(i); document.body.appendChild(label);
  }
  label.click();
}
const ios = typeof navigator !== 'undefined' && /iPhone|iPad/.test(navigator.userAgent);
const b = (p: number | number[]) => { if (!useApp.getState().hapticsOn) return; try { if (navigator.vibrate) navigator.vibrate(p); else if (ios) iosTap(); } catch {} };
export const hx = {
  tick: () => b(4), tap: () => b(8), soft: () => b(6), firm: () => b(14), thud: () => b(24), win: () => b([12, 40, 18, 40, 28]),
  swell: (u: number) => b(3 + Math.round(u * 12)),
};

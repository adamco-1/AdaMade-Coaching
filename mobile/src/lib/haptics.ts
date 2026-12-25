import * as H from 'expo-haptics';
import {useApp} from './store';
const on = () => useApp.getState().hapticsOn;
const go = (f: () => Promise<unknown>) => { if (on()) f().catch(() => {}); };
/* One small vocabulary, used for the same meaning everywhere. */
export const hx = {
  tick: () => go(() => H.selectionAsync()),
  tap: () => go(() => H.impactAsync(H.ImpactFeedbackStyle.Light)),
  soft: () => go(() => H.impactAsync(H.ImpactFeedbackStyle.Soft)),
  firm: () => go(() => H.impactAsync(H.ImpactFeedbackStyle.Medium)),
  thud: () => go(() => H.impactAsync(H.ImpactFeedbackStyle.Heavy)),
  win: () => go(() => H.notificationAsync(H.NotificationFeedbackType.Success)),
  /* breathing in: the pulses get closer and stronger */
  swell: (u: number) => go(() => H.impactAsync(u < 0.4 ? H.ImpactFeedbackStyle.Soft : u < 0.8 ? H.ImpactFeedbackStyle.Light : H.ImpactFeedbackStyle.Medium)),
};

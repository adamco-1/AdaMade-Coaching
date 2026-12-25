import {CommonActions, StackActions, createNavigationContainerRef} from '@react-navigation/native';
export type Routes = {Tabs: undefined; Welcome: undefined; Workout: undefined; Finish: undefined; Breathe: {from?: string} | undefined; Story: {i: number}; Bubble: undefined; Me: undefined};
export const navRef = createNavigationContainerRef<Routes>();
export const go = <K extends keyof Routes>(k: K, p?: Routes[K]) => { if (navRef.isReady()) navRef.dispatch(StackActions.push(k as string, p as object)); };
export const swap = <K extends keyof Routes>(k: K, p?: Routes[K]) => { if (navRef.isReady()) navRef.dispatch(StackActions.replace(k as string, p as object)); };
export const back = () => { if (navRef.isReady()) { if (navRef.canGoBack()) navRef.goBack(); else home(); } };
export const home = () => { if (navRef.isReady()) navRef.dispatch(CommonActions.reset({index: 0, routes: [{name: 'Tabs'}]})); };
export const welcome = () => { if (navRef.isReady()) navRef.dispatch(CommonActions.reset({index: 0, routes: [{name: 'Welcome'}]})); };

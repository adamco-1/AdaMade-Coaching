import {activateKeepAwakeAsync, deactivateKeepAwake} from 'expo-keep-awake';
import {useEffect} from 'react';
/* keeps the screen on while you train or breathe; browsers that refuse are ignored */
export function useAwake() {
  useEffect(() => { let on = false, gone = false; activateKeepAwakeAsync('adamade').then(() => { on = true; if (gone) deactivateKeepAwake('adamade').catch(() => {}); }).catch(() => {}); return () => { gone = true; if (on) deactivateKeepAwake('adamade').catch(() => {}); }; }, []);
}

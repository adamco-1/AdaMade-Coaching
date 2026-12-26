declare module 'react-dom' {
  export function flushSync<T>(f: () => T): T;
}

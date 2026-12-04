/** Shared motion environment checks. */
export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
export const finePointer = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;

/** Expo-out, the single easing curve used across the UI (matches --ease-out-expo). */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

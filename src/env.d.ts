/// <reference types="astro/client" />

interface Window {
  /** Таймер от BaseLayout: показва съдържанието, ако motion.ts не се зареди. */
  motionFallback?: number;
}

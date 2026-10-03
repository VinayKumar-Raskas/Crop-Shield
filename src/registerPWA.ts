export function registerPWA() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('CropShield PWA ServiceWorker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('CropShield PWA ServiceWorker registration failed:', err);
        });
    });
  }
}

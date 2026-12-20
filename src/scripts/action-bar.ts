/** Долната лента на телефон се прибира, докато на екрана се виждат същите бутони от самата страница. */
const bar = document.querySelector('.mobile-actions');
const twins = document.querySelectorAll('.home-hero__actions, .closing-cta__actions');
const onScreen = new Set<Element>();

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => (entry.intersectionRatio >= 0.4 ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
    bar?.classList.toggle('is-away', onScreen.size > 0);
  },
  { threshold: [0, 0.4] },
);
twins.forEach((twin) => observer.observe(twin));

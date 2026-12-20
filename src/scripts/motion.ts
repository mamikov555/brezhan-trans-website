/**
 * Движение за целия сайт: GSAP + ScrollTrigger + SplitText.
 *
 * Класът `motion` на <html> се слага от малък скрипт в <head> (BaseLayout) само когато
 * посетителят не е поискал намалено движение. Само тогава CSS скрива елементите преди
 * появата им. Ако този файл не се зареди, класът се маха и всичко остава видимо.
 *
 * В разметката:
 *   class="reveal"                         блокът се появява наведнъж
 *   class="reveal" data-reveal="text"      заглавието излиза ред по ред, останалото след него
 *   class="reveal" data-reveal="items"     всяко дете се появява само, когато стигне до екрана
 *   data-hero / data-hero-media            начална анимация и паралакс на главната снимка
 *   data-steps                             линия между стъпките, която се запълва при скрол
 *   data-expand                            снимка, която се отваря до цял размер при скрол
 *   data-story                             снимките на обектите се сменят с текста до тях
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const EASE = 'power4.out'; // същата крива като --ease в global.css
const revealed = new WeakSet<Element>();

/** Редовете излизат отдолу зад маска. Накрая разметката се връща както е била. */
function headingLines(heading: HTMLElement) {
  const split = SplitText.create(heading, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
  return gsap.from(split.lines, {
    yPercent: 120,
    duration: 0.95,
    ease: EASE,
    stagger: 0.09,
    onComplete: () => split.revert(),
  });
}

function textSequence(parts: HTMLElement[], delay = 0) {
  const timeline = gsap.timeline({ delay });
  parts.forEach((part, index) => {
    const at = index * 0.1;
    if (part.matches('h1, h2')) {
      timeline.set(part, { opacity: 1 }, at).add(headingLines(part), at);
      return;
    }
    // .btn има собствен CSS transition върху transform, затова само избледнява.
    const y = part.matches('.btn') ? 0 : 20;
    timeline.fromTo(part, { opacity: 0, y }, { opacity: 1, y: 0, duration: 0.8, ease: EASE, clearProps: 'transform' }, at);
  });
  return timeline;
}

function reveal(element: HTMLElement, delay: number) {
  if (revealed.has(element)) return;
  revealed.add(element);
  if (element.dataset.reveal === 'text') {
    gsap.set(element, { opacity: 1 });
    textSequence([...element.children].filter((child) => !child.matches('.reveal')) as HTMLElement[], delay);
    return;
  }
  gsap.fromTo(element, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.85, delay, ease: EASE, clearProps: 'transform' });
}

function reveals() {
  ScrollTrigger.batch('.reveal:not([data-reveal="items"]), .reveal[data-reveal="items"] > *', {
    start: 'top 88%',
    once: true,
    onEnter: (elements) => elements.forEach((element, index) => reveal(element as HTMLElement, Math.min(index * 0.08, 0.4))),
  });
}

function hero() {
  const content = document.querySelector<HTMLElement>('[data-hero]');
  const media = document.querySelector<HTMLElement>('[data-hero-media]');
  if (media) {
    gsap.to(media.querySelector('img'), { scale: 1, duration: 1.9, ease: 'power3.out' });
    gsap.to(media, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: { trigger: media.parentElement, start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  if (content) {
    // Редовете се режат според шрифта, затова изчакваме Montserrat, но не повече от половин секунда.
    const wait = new Promise((resolve) => window.setTimeout(resolve, 500));
    Promise.race([document.fonts.ready, wait]).then(() => textSequence([...content.children] as HTMLElement[], 0.1));
  }
}

function steps() {
  gsap.utils.toArray<HTMLElement>('[data-steps]').forEach((list) => {
    const items = [...list.children] as HTMLElement[];
    if (items.length < 2) return;
    const isRow = () => items[0].offsetTop === items[1].offsetTop;
    const timeline = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: list,
        start: 'top 78%',
        end: () => (isRow() ? 'top 34%' : 'bottom 62%'),
        scrub: 0.5,
      },
      onUpdate: () => {
        const time = timeline.time();
        items.forEach((item, index) => item.classList.toggle('is-on', time > 0 && time >= index - 0.02));
      },
    });
    items.slice(0, -1).forEach((item, index) => timeline.fromTo(item, { '--fill': 0 }, { '--fill': 1 }, index));
  });
}

function expandingImages() {
  gsap.utils.toArray<HTMLElement>('[data-expand]').forEach((frame) => {
    gsap.fromTo(
      frame,
      { clipPath: 'inset(16% 14% 16% 14%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top 92%', end: 'top 28%', scrub: 0.4 },
      },
    );
  });
}

/** Проектите на началната страница: до текста стоят снимките на обекта, който се чете. */
function projectStory() {
  const story = document.querySelector<HTMLElement>('[data-story]');
  const stage = story?.querySelector<HTMLElement>('.story-stage');
  if (!story || !stage) return;
  const items = gsap.utils.toArray<HTMLElement>('.story-step', story);
  const photos = [...stage.children];
  const show = (active: number) => {
    items.forEach((item, index) => item.classList.toggle('is-active', index === active));
    photos.forEach((photo, index) => photo.classList.toggle('is-shown', index <= active));
  };
  items.forEach((item, index) => {
    ScrollTrigger.create({ trigger: item, start: index ? 'top 55%' : 'top 88%', onEnter: () => show(index), onLeaveBack: () => show(Math.max(0, index - 1)) });
  });
  // На телефон всяка снимка е под своя текст и се открива, щом стигне до екрана.
  gsap.utils.toArray<HTMLElement>('.story-link img', story).forEach((image) => {
    gsap.from(image, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1, ease: EASE, clearProps: 'clipPath', scrollTrigger: { trigger: image, start: 'top 82%', once: true } });
  });
  // Докато са скрити, браузърът не ги брои за видими и би ги заредил чак при показването.
  const load = () => {
    story.querySelectorAll('img').forEach((image) => image.offsetParent && (image.loading = 'eager'));
  };
  ScrollTrigger.create({ trigger: story, start: 'top 250%', onEnter: load, onRefresh: ({ isActive }) => isActive && load() });
}

/** Филтрите на /proekti сами скриват обектите; тук само се появяват плавно останалите. */
function projectFilters() {
  const filters = document.querySelector('.project-filters');
  const animate = (event: Event) => {
    if (!(event.target as Element).closest('[data-filter]')) return;
    const cards = gsap.utils.toArray<HTMLElement>('.project-item').filter((card) => !card.hidden);
    cards.forEach((card) => revealed.add(card));
    gsap.fromTo(cards, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: EASE, stagger: 0.06, overwrite: true, clearProps: 'transform' });
  };
  filters?.addEventListener('click', animate);
  return () => filters?.removeEventListener('click', animate);
}

/** Отворен въпрос, филтър или закъсняла снимка местят всичко под тях. */
function refreshOnLayoutChange() {
  let height = document.body.offsetHeight;
  let timer = 0;
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(true), 200);
  });
  observer.observe(document.body);
  return () => observer.disconnect();
}

window.clearTimeout(window.motionFallback);

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Класът липсва, ако скриптът е закъснял и съдържанието вече е показано.
  if (!root.classList.contains('motion')) return;
  try {
    hero();
    reveals();
    steps();
    expandingImages();
    projectStory();
    const stopFilters = projectFilters();
    const stopRefresh = refreshOnLayoutChange();
    return () => {
      stopFilters();
      stopRefresh();
      root.classList.remove('motion');
    };
  } catch (error) {
    root.classList.remove('motion');
    throw error;
  }
});

import { animate, hover, inView, press, scopeMotion, scroll } from 'motion';

// Between blog listing pages only the cards should animate, so the page
// doesn't look like it reloads when switching categories.
const LISTING_PATH = /^\/blog(\/category\/[^/]+)?(\/page\/\d+)?\/?$/;
// TypeScript's DOM lib has NavigationActivation but not window.navigation yet.
const activation = (
  window as { navigation?: { activation?: NavigationActivation | null } }
).navigation?.activation;
const fromListing =
  activation?.navigationType !== 'reload' &&
  !!activation?.from?.url &&
  LISTING_PATH.test(new URL(activation.from.url).pathname) &&
  LISTING_PATH.test(location.pathname);

function startMotion() {
  // HTML stays visible until JS starts an animation, including offscreen content.
  const main = document.querySelector<HTMLElement>('main');
  if (!fromListing) {
    if (main) animate(main, { opacity: [0, 1] }, { duration: 0.3 });
    document
      .querySelectorAll<HTMLElement>('section[data-reveal]')
      .forEach((element) => {
        inView(element, () => {
          animate(element, { opacity: [0, 1] }, { duration: 0.2, delay: 0.1 });
        });
      });
  }
  const hero = document.querySelector<HTMLElement>('.hero');
  if (hero) {
    animate(
      hero,
      { x: [400, 0], y: [200, 0], scale: [0, 1] },
      {
        type: 'spring',
        duration: 0.48,
        delay: 0.6,
        bounce: 0.3,
      },
    );
  }
  const portrait = document.querySelector<HTMLElement>('.profile img');
  if (portrait) {
    animate(
      portrait,
      { scale: [0, 1] },
      {
        type: 'spring',
        stiffness: 260,
        damping: 20,
        delay: 0.3,
      },
    );
  }
  document
    .querySelectorAll<HTMLElement>('.blog-grid > li, .works > li')
    .forEach((element) => {
      const index = Array.from(element.parentElement!.children).indexOf(
        element,
      );
      inView(
        element,
        () => {
          animate(
            element,
            { x: [48, 0], y: [48, 0], scale: [0, 1] },
            {
              type: 'spring',
              duration: 0.4,
              delay: 0.1 * index,
              bounce: 0.3,
            },
          );
        },
        { margin: '120px' },
      );
    });
  // Diary rows span the full card width, so they use smaller, bounce-free motion.
  document
    .querySelectorAll<HTMLElement>('.diary-list > li')
    .forEach((element, index) => {
      inView(
        element,
        () => {
          animate(
            element,
            { y: [16, 0], opacity: [0, 1] },
            // Cap the stagger so rows far down the /diary list don't wait.
            {
              duration: 0.3,
              delay: 0.05 * Math.min(index, 4),
              ease: 'easeOut',
            },
          );
        },
        { margin: '120px' },
      );
    });
  document
    .querySelectorAll<HTMLElement>('.history > div')
    .forEach((element, index) => {
      inView(
        element,
        () => {
          animate(
            element,
            { x: [index % 2 ? '-100%' : '100%', '0%'], opacity: [0, 1] },
            {
              duration: 0.4 - index * 0.1,
              delay: 0.1,
            },
          );
        },
        { margin: '80px' },
      );
    });

  document
    .querySelectorAll<HTMLElement>(
      '.blog-card, .diary-card, .work-card, .social a, .share-link',
    )
    .forEach((element) => {
      const social = element.matches('.social a');
      const diary = element.matches('.diary-card');
      const hoverScale = social
        ? 1.2
        : element.matches('.share-link')
          ? 1.1
          : diary
            ? 1.01
            : 1.05;
      const pressScale = social ? 0.8 : diary ? 0.98 : 0.9;
      let hovered = false;
      let pressed = false;
      const update = () =>
        animate(
          element,
          {
            scale: pressed ? pressScale : hovered ? hoverScale : 1,
            rotate: social && hovered ? 360 : 0,
          },
          { type: 'spring', stiffness: 400, damping: diary ? 40 : 11 },
        );
      hover(element, () => {
        hovered = true;
        update();
        return () => {
          hovered = false;
          update();
        };
      });
      // Bind presses to the actual link so noninteractive work cards don't gain a tab stop.
      press(
        element.matches('a') ? element : element.querySelector('a')!,
        () => {
          pressed = true;
          update();
          return () => {
            pressed = false;
            update();
          };
        },
      );
    });

  const progress = document.querySelector<HTMLElement>('.scroll-progress');
  if (progress) {
    progress.hidden = false;
    scroll(animate(progress, { scaleX: [0, 1] }, { ease: 'linear' }));
    return () => {
      progress.hidden = true;
    };
  }
}

// The scope collects every animation, listener, and gesture startMotion creates.
// When reduced motion turns on, it stops them all and restores inline styles.
scopeMotion(startMotion, { matchMedia: 'motion' });

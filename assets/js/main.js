import {
  ScrollTrigger,
  createSiteIcon,
  gsap,
} from './libraries.js';
import { initialiseGallery } from './gallery.js';
import { initialiseWaves } from './waves.js';

(() => {
  const root = document.documentElement;
  const body = document.body;
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const scrim = document.getElementById('navScrim');
  const year = document.getElementById('year');
  const mobileQuery = window.matchMedia('(max-width: 1060px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionLibrariesReady = Boolean(gsap && ScrollTrigger);

  root.classList.add('navigation-ready');
  if (year) year.textContent = new Date().getFullYear();

  const focusableSelector = 'a[href], button:not([disabled])';

  function syncNavigationAccessibility() {
    if (!nav) return;
    const isMobile = mobileQuery.matches;
    const isOpen = body.classList.contains('nav-open');
    nav.inert = isMobile && !isOpen;
    nav.setAttribute('aria-hidden', isMobile && !isOpen ? 'true' : 'false');
  }

  function setMenu(open, restoreFocus = false) {
    if (!menuToggle || !nav || !scrim) return;
    const shouldOpen = Boolean(open && mobileQuery.matches);
    body.classList.toggle('nav-open', shouldOpen);
    menuToggle.setAttribute('aria-expanded', String(shouldOpen));
    menuToggle.setAttribute('aria-label', shouldOpen ? 'Menü schliessen' : 'Menü öffnen');
    scrim.hidden = !shouldOpen;
    scrim.setAttribute('aria-hidden', String(!shouldOpen));
    syncNavigationAccessibility();

    if (shouldOpen) {
      const firstLink = nav.querySelector('a');
      window.setTimeout(() => {
        if (body.classList.contains('nav-open')) firstLink?.focus();
      }, 240);
    } else if (restoreFocus && mobileQuery.matches) {
      menuToggle.focus();
    }
  }

  menuToggle?.addEventListener('click', () => {
    setMenu(!body.classList.contains('nav-open'), true);
  });

  scrim?.addEventListener('click', () => setMenu(false, true));

  nav?.addEventListener('click', (event) => {
    if (event.target.closest('a') && mobileQuery.matches) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!body.classList.contains('nav-open') || !nav) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = Array.from(nav.querySelectorAll(focusableSelector));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  mobileQuery.addEventListener('change', () => {
    body.classList.remove('nav-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Menü öffnen');
    if (scrim) {
      scrim.hidden = true;
      scrim.setAttribute('aria-hidden', 'true');
    }
    syncNavigationAccessibility();
  });

  syncNavigationAccessibility();

  let scrollTicking = false;
  function updateHeader() {
    header?.classList.toggle('is-compact', window.scrollY > 28);
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    window.requestAnimationFrame(updateHeader);
    scrollTicking = true;
  }, { passive: true });
  updateHeader();

  function revealAll() {
    root.classList.remove('motion-ready');
    document.querySelectorAll('.reveal').forEach((element) => {
      element.classList.remove('is-reveal-pending');
      element.classList.add('is-visible');
      if (motionLibrariesReady) gsap.set(element, { clearProps: 'all' });
    });
  }

  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  if (!motionLibrariesReady || reducedMotion || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    try {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          gsap.to(entry.target, {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            ease: 'power2.out',
            overwrite: true,
            onComplete: () => {
              entry.target.classList.remove('is-reveal-pending');
              entry.target.classList.add('is-visible');
              gsap.set(entry.target, { clearProps: 'opacity,visibility,transform' });
            },
          });
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

      const pendingElements = revealElements.filter((element) => {
        const bounds = element.getBoundingClientRect();
        if (bounds.top <= window.innerHeight + 24) {
          element.classList.add('is-visible');
          return false;
        }

        element.classList.add('is-reveal-pending');
        revealObserver.observe(element);
        return true;
      });

      if (pendingElements.length) root.classList.add('motion-ready');
      window.setTimeout(() => {
        if (document.querySelector('.is-reveal-pending')) revealAll();
      }, 10000);
    } catch {
      revealAll();
    }
  }

  function mountIcons() {
    const iconTargets = [
      ...document.querySelectorAll('[data-icon]'),
      ...document.querySelectorAll('[data-gallery-icon]'),
    ];

    iconTargets.forEach((container) => {
      const iconName = container.dataset.icon ?? container.dataset.galleryIcon;
      try {
        const icon = createSiteIcon(iconName, {
          'aria-hidden': 'true',
          focusable: 'false',
        });
        container.replaceChildren(icon);
        container.dataset.iconStatus = 'ready';
      } catch {
        container.dataset.iconStatus = 'failed';
      }
    });
  }

  mountIcons();

  try {
    initialiseWaves({ reducedMotion });
  } catch {
    document.querySelectorAll('.ambient-wave').forEach((wave) => {
      wave.dataset.waveState = 'static';
    });
  }

  if (motionLibrariesReady && !reducedMotion) {
    document.querySelectorAll('.technical-path').forEach((lineGroup) => {
      gsap.fromTo(lineGroup, {
        '--line-scale': 0,
      }, {
        '--line-scale': 1,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: lineGroup,
          start: 'top 82%',
          once: true,
        },
      });
    });

    const journey = document.querySelector('.market-journey');
    if (journey) {
      ScrollTrigger.create({
        trigger: journey,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          const journeyTimeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
          journeyTimeline
            .fromTo(journey, {
              '--journey-line-scale': 0,
            }, {
              '--journey-line-scale': 1,
              duration: 1.15,
            })
            .fromTo(journey.querySelectorAll('li'), {
              autoAlpha: 0.25,
              y: 9,
            }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.46,
              stagger: 0.085,
              clearProps: 'opacity,visibility,transform',
            }, 0.08);
        },
      });
    }

    const contribution = document.querySelector('.contribution-section');
    if (contribution) {
      ScrollTrigger.create({
        trigger: contribution,
        start: 'top 78%',
        once: true,
        onEnter: () => {
          const contributionTimeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
          contributionTimeline
            .fromTo(contribution.querySelectorAll('[data-contribution-intro]'), {
              autoAlpha: 0,
              y: 10,
            }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.48,
              stagger: 0.09,
              clearProps: 'opacity,visibility,transform',
            })
            .fromTo(contribution.querySelectorAll('.contribution-field'), {
              autoAlpha: 0,
              y: 14,
            }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.56,
              stagger: 0.11,
              clearProps: 'opacity,visibility,transform',
            }, '-=0.12')
            .fromTo(contribution.querySelector('.contribution-matrix'), {
              '--impact-line-scale': 0,
            }, {
              '--impact-line-scale': 1,
              duration: 0.7,
            }, '-=0.2')
            .fromTo(contribution.querySelector('.contribution-result'), {
              autoAlpha: 0,
              y: 8,
            }, {
              autoAlpha: 1,
              y: 0,
              duration: 0.52,
              clearProps: 'opacity,visibility,transform',
            }, '-=0.42');
        },
      });
    }

    document.querySelectorAll('.personal-label').forEach((label) => {
      ScrollTrigger.create({
        trigger: label,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.fromTo(label, {
            '--marker-scale': 0,
          }, {
            '--marker-scale': 1,
            duration: 0.72,
            ease: 'power2.out',
          });
        },
      });
    });

    const motto = document.querySelector('.personal-motto');
    const mottoLine = motto?.querySelector('.motto-underline');
    if (motto && mottoLine) {
      mottoLine.style.transform = 'scaleX(0)';
      const drawMottoLine = () => {
        mottoLine.animate([
          { transform: 'scaleX(0)' },
          { transform: 'scaleX(1)' },
        ], {
          duration: 1050,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        });
      };

      if ('IntersectionObserver' in window) {
        const mottoObserver = new IntersectionObserver((entries, observer) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          drawMottoLine();
          observer.disconnect();
        }, { threshold: 0.2 });
        mottoObserver.observe(motto);
      } else {
        drawMottoLine();
      }
    }

    document.querySelectorAll('.competency-rail, .values-line').forEach((iconGroup) => {
      const icons = iconGroup.querySelectorAll('.competency-icon, .value-icon');
      if (!icons.length) return;

      ScrollTrigger.create({
        trigger: iconGroup,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          gsap.fromTo(icons, {
            autoAlpha: 0.35,
            y: 8,
          }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
          });
        },
      });
    });
  }

  initialiseGallery({ reducedMotion });

  const navLinks = Array.from(nav?.querySelectorAll('a[href^="#"]') ?? []);
  const sectionLinks = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter(({ section }) => section);

  function setActiveLink(activeLink) {
    navLinks.forEach((link) => {
      if (link === activeLink) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  let navigationTicking = false;
  function updateActiveNavigation() {
    const marker = window.scrollY + Math.max(150, window.innerHeight * 0.34);
    const active = sectionLinks.reduce((current, item) => {
      return item.section.offsetTop <= marker ? item : current;
    }, null);

    if (active) setActiveLink(active.link);
    else navLinks.forEach((link) => link.removeAttribute('aria-current'));
    navigationTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (navigationTicking) return;
    window.requestAnimationFrame(updateActiveNavigation);
    navigationTicking = true;
  }, { passive: true });
  updateActiveNavigation();
})();

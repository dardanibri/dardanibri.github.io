import { createSiteSwiper } from './libraries.js';
import { galleryItems, getGalleryAssetUrl } from './gallery-data.js';

const EXPECTED_SLIDE_COUNT = 8;
const MANUAL_RESUME_DELAY = 6000;

function validateGalleryItems() {
  const uniqueIds = new Set(galleryItems.map(({ id }) => id));
  const uniqueSources = new Set(galleryItems.map(({ src }) => src));
  const completeItems = galleryItems.every((item) => (
    item.id
    && item.src
    && item.alt
    && item.caption
    && item.baseName
    && item.widths?.length >= 2
  ));

  return galleryItems.length === EXPECTED_SLIDE_COUNT
    && uniqueIds.size === EXPECTED_SLIDE_COUNT
    && uniqueSources.size === EXPECTED_SLIDE_COUNT
    && completeItems;
}

function buildPicture(item, index) {
  const picture = document.createElement('picture');
  const source = document.createElement('source');
  const image = document.createElement('img');
  const sizes = '(max-width: 720px) 92vw, (max-width: 1100px) 92vw, 82vw';

  source.type = 'image/webp';
  source.srcset = item.widths
    .map((width) => `${getGalleryAssetUrl(item.baseName, width, 'webp')} ${width}w`)
    .join(', ');
  source.sizes = sizes;

  image.className = 'gallery-image';
  image.src = item.src;
  image.srcset = item.widths
    .map((width) => `${getGalleryAssetUrl(item.baseName, width, 'jpg')} ${width}w`)
    .join(', ');
  image.sizes = sizes;
  image.width = item.width;
  image.height = item.height;
  image.alt = item.alt;
  image.loading = index === 0 ? 'eager' : 'lazy';
  image.decoding = 'async';

  picture.append(source, image);
  return picture;
}

function buildSlide(item, index) {
  const slide = document.createElement('div');
  const figure = document.createElement('figure');
  const stage = document.createElement('div');
  const caption = document.createElement('figcaption');

  slide.className = 'swiper-slide';
  slide.dataset.galleryId = item.id;
  figure.className = 'gallery-card';
  stage.className = 'gallery-stage';
  caption.textContent = item.caption;
  stage.append(buildPicture(item, index));
  figure.append(stage, caption);
  slide.append(figure);
  return slide;
}

export function initialiseGallery({ reducedMotion = false } = {}) {
  const shell = document.getElementById('insightsGallery');
  const swiperElement = shell?.querySelector('.gallery-swiper');
  const wrapper = shell?.querySelector('.swiper-wrapper');
  const previousButton = shell?.querySelector('.gallery-prev');
  const nextButton = shell?.querySelector('.gallery-next');
  const autoplayButton = shell?.querySelector('.gallery-autoplay');
  const pauseIcon = autoplayButton?.querySelector('.gallery-autoplay-pause');
  const playIcon = autoplayButton?.querySelector('.gallery-autoplay-play');
  const pagination = shell?.querySelector('.gallery-pagination');

  if (!shell || !swiperElement || !wrapper || !previousButton || !nextButton || !autoplayButton || !pauseIcon || !playIcon || !pagination) return null;
  if (!validateGalleryItems()) {
    shell.dataset.galleryStatus = 'invalid-data';
    return null;
  }

  const fragment = document.createDocumentFragment();
  galleryItems.forEach((item, index) => fragment.append(buildSlide(item, index)));
  wrapper.replaceChildren(fragment);

  if (wrapper.children.length !== EXPECTED_SLIDE_COUNT) {
    wrapper.replaceChildren();
    shell.dataset.galleryStatus = 'incomplete';
    return null;
  }

  try {
    swiperElement.style.display = 'block';
    swiperElement.style.visibility = 'hidden';
    const swiper = createSiteSwiper(swiperElement, {
      slidesPerView: 1,
      centeredSlides: true,
      spaceBetween: 0,
      speed: 900,
      loop: false,
      rewind: true,
      watchOverflow: true,
      grabCursor: true,
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      },
      navigation: {
        prevEl: previousButton,
        nextEl: nextButton,
      },
      pagination: {
        el: pagination,
        clickable: true,
      },
      autoplay: reducedMotion ? false : {
        delay: 4000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
        waitForTransition: true,
      },
      a11y: {
        enabled: true,
        prevSlideMessage: 'Vorheriges Bild',
        nextSlideMessage: 'Nächstes Bild',
        firstSlideMessage: 'Dies ist das erste Bild',
        lastSlideMessage: 'Dies ist das letzte Bild',
        paginationBulletMessage: 'Zu Bild {{index}} wechseln',
      },
    });

    const bulletCount = pagination.querySelectorAll('.swiper-pagination-bullet').length;
    if (bulletCount !== EXPECTED_SLIDE_COUNT) throw new Error('Unvollständige Galerie-Pagination.');

    shell.classList.add('gallery-enhanced');
    swiperElement.style.removeProperty('display');
    swiperElement.style.removeProperty('visibility');
    swiper.update();
    shell.dataset.galleryStatus = 'ready';
    shell.dataset.gallerySlideCount = String(EXPECTED_SLIDE_COUNT);

    let resumeTimer;
    let manualResumeAt = 0;
    let userPaused = reducedMotion;
    let autoplayPointerInput = false;

    const syncAutoplayControl = () => {
      autoplayButton.setAttribute('aria-pressed', String(userPaused));
      pauseIcon.hidden = userPaused;
      playIcon.hidden = !userPaused;

      if (reducedMotion) {
        autoplayButton.disabled = true;
        autoplayButton.setAttribute('aria-label', 'Automatische Wiedergabe bei reduzierter Bewegung deaktiviert');
        return;
      }

      autoplayButton.setAttribute('aria-label', userPaused ? 'Galerie abspielen' : 'Galerie pausieren');
    };

    const stopAutoplay = () => {
      window.clearTimeout(resumeTimer);
      swiper.autoplay?.stop();
    };
    const scheduleAutoplay = (delay = 0) => {
      if (reducedMotion || userPaused) return;
      window.clearTimeout(resumeTimer);
      const remainingManualPause = Math.max(0, manualResumeAt - Date.now());
      const resumeDelay = Math.max(delay, remainingManualPause);
      resumeTimer = window.setTimeout(() => {
        if (document.hidden) return;
        if (shell.matches(':hover') || shell.matches(':focus-within')) return;
        swiper.autoplay?.start();
      }, resumeDelay);
    };
    const pauseAfterManualInput = () => {
      manualResumeAt = Date.now() + MANUAL_RESUME_DELAY;
      stopAutoplay();
      scheduleAutoplay(MANUAL_RESUME_DELAY);
    };

    autoplayButton.addEventListener('pointerdown', () => {
      autoplayPointerInput = true;
    });
    autoplayButton.addEventListener('click', () => {
      userPaused = !userPaused;
      manualResumeAt = 0;

      if (userPaused) {
        stopAutoplay();
      } else if (autoplayPointerInput) {
        window.requestAnimationFrame(() => autoplayButton.blur());
      } else {
        scheduleAutoplay();
      }

      autoplayPointerInput = false;
      syncAutoplayControl();
    });

    shell.addEventListener('mouseenter', stopAutoplay);
    shell.addEventListener('mouseleave', () => scheduleAutoplay());
    shell.addEventListener('focusin', stopAutoplay);
    shell.addEventListener('focusout', (event) => {
      if (shell.contains(event.relatedTarget)) return;
      scheduleAutoplay();
    });
    previousButton.addEventListener('click', pauseAfterManualInput);
    nextButton.addEventListener('click', pauseAfterManualInput);
    pagination.addEventListener('click', pauseAfterManualInput);
    swiper.on('touchEnd', pauseAfterManualInput);
    swiper.on('keyPress', pauseAfterManualInput);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay();
      else scheduleAutoplay();
    });

    syncAutoplayControl();

    return swiper;
  } catch {
    swiperElement.style.removeProperty('display');
    swiperElement.style.removeProperty('visibility');
    wrapper.replaceChildren();
    shell.classList.remove('gallery-enhanced');
    shell.dataset.galleryStatus = 'fallback';
    return null;
  }
}

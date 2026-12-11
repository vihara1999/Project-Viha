document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------
     1. Journey rail — active-section tracking + fill
  --------------------------------------------------- */
  const railDots = document.querySelectorAll('.rail-dot');
  const railFill = document.querySelector('.rail-fill');
  const sections = Array.from(railDots)
    .map(dot => document.getElementById(dot.dataset.rail))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      railDots.forEach(dot => {
        dot.classList.toggle('active', dot.dataset.rail === id);
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

    sections.forEach(sec => observer.observe(sec));
  }

  // fill the rail line as the page is scrolled
  const updateRailFill = () => {
    if (!railFill) return;
    const doc = document.documentElement;
    const scrolled = doc.scrollTop / (doc.scrollHeight - doc.clientHeight);
    railFill.style.height = `${Math.min(Math.max(scrolled, 0), 1) * 100}%`;
  };
  window.addEventListener('scroll', updateRailFill, { passive: true });
  updateRailFill();

  /* ---------------------------------------------------
     2. Smooth scroll for in-page links
  --------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------------------------------------------------
     3. Divider — one-time reveal when scrolled into view
  --------------------------------------------------- */
  const dividerLine = document.querySelector('.divider-line');
  const dividerText = document.querySelector('.divider-text');
  if (dividerLine && 'IntersectionObserver' in window) {
    const dObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          dividerLine.classList.add('in-view');
          dividerText.classList.add('in-view');
          obs.disconnect();
        }
      });
    }, { threshold: 0.4 });
    dObserver.observe(dividerLine);
  } else if (dividerLine) {
    dividerLine.classList.add('in-view');
    dividerText.classList.add('in-view');
  }

  /* ---------------------------------------------------
     4. Lightbox for all photos
  --------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxBackdrop = document.querySelector('.lightbox-backdrop');

  const openLightbox = (src, alt, captionText) => {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightboxCaption.textContent = captionText || alt || '';
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.zoomable').forEach(img => {
    img.addEventListener('click', () => {
      const figure = img.closest('figure');
      const captionEl = figure ? figure.querySelector('figcaption') : null;
      openLightbox(img.src, img.alt, captionEl ? captionEl.textContent : '');
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
  });

});
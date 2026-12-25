export function initNavigation() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const navBrand = document.querySelector('.nav-brand');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const ICON_OPEN = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/></svg>`;
  const ICON_CLOSE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

  function setDrawerOpen(isOpen) {
    if (!mobileToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('active', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
    mobileToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileToggle.innerHTML = isOpen ? ICON_CLOSE : ICON_OPEN;
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  // Clickable brand logo scrolls smoothly to top and closes drawer
  if (navBrand) {
    navBrand.addEventListener('click', (e) => {
      e.preventDefault();
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash !== '#home') {
        history.replaceState(null, '', '#home');
      }
    });
  }

  // Intersection Observer for Active Nav Link
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // Mobile Drawer Toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const shouldOpen = !mobileDrawer.classList.contains('active');
      setDrawerOpen(shouldOpen);
    });

    // Close Mobile Drawer on Link/Button Click
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
        setDrawerOpen(false);
        mobileToggle.focus();
      }
    });

    // Reset state when crossing desktop breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && mobileDrawer.classList.contains('active')) {
        setDrawerOpen(false);
      }
    });
  }
}

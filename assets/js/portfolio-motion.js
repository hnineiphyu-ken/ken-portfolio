// Content is visible by default; animation is progressive enhancement only.
(function () {
    'use strict';
    var preference = window.matchMedia('(prefers-reduced-motion: reduce)');

    var hero = document.querySelector('header#home');
    if (hero && !preference.matches && window.matchMedia('(pointer: fine)').matches) {
        var heroFramePending = false;
        var heroPointerX = 0;
        var heroPointerY = 0;
        var heroTitleX = 0;
        var heroTitleY = 0;
        hero.addEventListener('pointermove', function (event) {
            var bounds = hero.getBoundingClientRect();
            var normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
            var normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5;
            heroPointerX = normalizedX * 28;
            heroPointerY = normalizedY * 28;
            heroTitleX = normalizedY * -6;
            heroTitleY = normalizedX * 9;
            if (heroFramePending) return;
            heroFramePending = true;
            window.requestAnimationFrame(function () {
                hero.style.setProperty('--hero-x', heroPointerX.toFixed(1) + 'px');
                hero.style.setProperty('--hero-y', heroPointerY.toFixed(1) + 'px');
                hero.style.setProperty('--hero-title-x', heroTitleX.toFixed(2) + 'deg');
                hero.style.setProperty('--hero-title-y', heroTitleY.toFixed(2) + 'deg');
                heroFramePending = false;
            });
        }, { passive: true });
        hero.addEventListener('pointerleave', function () {
            hero.style.removeProperty('--hero-x');
            hero.style.removeProperty('--hero-y');
            hero.style.removeProperty('--hero-title-x');
            hero.style.removeProperty('--hero-title-y');
        });
    }

    var scrollTopButton = document.getElementById('scroll-to-top');
    if (scrollTopButton) {
        var scrollUpdatePending = false;
        function updateScrollTopButton() {
            var visible = window.scrollY > 450;
            scrollTopButton.classList.toggle('is-visible', visible);
            scrollTopButton.setAttribute('aria-hidden', String(!visible));
            scrollTopButton.tabIndex = visible ? 0 : -1;
            scrollUpdatePending = false;
        }
        window.addEventListener('scroll', function () {
            if (scrollUpdatePending) return;
            scrollUpdatePending = true;
            window.requestAnimationFrame(updateScrollTopButton);
        }, { passive: true });
        scrollTopButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: preference.matches ? 'instant' : 'smooth' });
        });
        updateScrollTopButton();
    }

    // The theme's .navbar .nav-link selector does not match our custom menu.
    document.querySelectorAll('.custom-navbar a[href^="#"], .hero-actions a[href^="#"], .hero-scroll-cue, .footer-nav a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            var hash = link.getAttribute('href');
            var target = document.getElementById(hash.slice(1) || 'home');
            if (!target) return;
            event.preventDefault();

            var navbar = document.querySelector('.custom-navbar');
            var menu = document.querySelector('.custom-navbar .nav');
            var toggle = document.getElementById('nav-toggle');
            if (menu) menu.classList.remove('show');
            if (navbar) navbar.classList.remove('is-menu-open');
            if (toggle) {
                toggle.classList.remove('is-active');
                toggle.setAttribute('aria-expanded', 'false');
            }

            // Keep the URL bookmarkable without triggering a second jump.
            if (window.location.hash !== hash) history.pushState(null, '', hash);
            target.scrollIntoView({
                behavior: preference.matches ? 'instant' : 'smooth',
                block: 'start'
            });
            // Move keyboard navigation to the destination without interrupting scrolling.
            var hadTabindex = target.hasAttribute('tabindex');
            if (!hadTabindex) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            if (!hadTabindex) target.addEventListener('blur', function () {
                target.removeAttribute('tabindex');
            }, { once: true });
        });
    });

    // Scrollspy navigation: native CSS scroll-target-group when supported, IntersectionObserver fallback otherwise.
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.custom-navbar .nav a[href^="#"]'));
    if (navLinks.length) {
        if (window.CSS && CSS.supports && CSS.supports('scroll-target-group: auto')) {
            var syncAriaCurrent = function () {
                var currentLink = document.querySelector('.custom-navbar .nav a:target-current');
                navLinks.forEach(function (link) {
                    link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
                });
            };
            syncAriaCurrent();
            document.addEventListener('scrollend', syncAriaCurrent, { passive: true });
        } else if ('IntersectionObserver' in window) {
            var trackedIds = navLinks.map(function (link) { return link.getAttribute('href').slice(1); });
            var spySections = trackedIds
                .map(function (id) { return document.getElementById(id); })
                .filter(Boolean);
            var setActiveSpy = function (id) {
                navLinks.forEach(function (link) {
                    var isActive = link.getAttribute('href') === '#' + id;
                    link.classList.toggle('target-current', isActive);
                    link.setAttribute('aria-current', isActive ? 'true' : 'false');
                });
            };
            var spyObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        setActiveSpy(entry.target.id);
                    }
                });
            }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
            spySections.forEach(function (sec) { spyObserver.observe(sec); });
        }
    }

    if (preference.matches || !('IntersectionObserver' in window)) return;
    var items = document.querySelectorAll('.about-identity, .bento-card, section:not(#about) .section-title, #experience article, #projects article, .portfolio-card, #skills .skill-group-card, #soft_skills .soft-skills-list, #education .edu-card, .tool-card');
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.04, rootMargin: '0px 0px -24px 0px' });
    items.forEach(function (item) {
        // Never hide elements already clearly in view or scrolled above the viewport.
        if (item.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        item.classList.add('reveal-ready');
        observer.observe(item);
    });
    preference.addEventListener('change', function () {
        if (!preference.matches) return;
        observer.disconnect();
        items.forEach(function (item) { item.classList.add('is-visible'); });
    });
})();

/*!
=========================================================
* Meyawo Landing page
=========================================================

* Copyright: 2019 DevCRUD (https://devcrud.com)
* Licensed: (https://devcrud.com/licenses)
* Coded by www.devcrud.com

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// smooth scroll
$(document).ready(function(){
    $(".navbar .nav-link").on('click', function(event) {

        if (this.hash !== "") {

            event.preventDefault();

            var hash = this.hash;

            $('html, body').animate({
                scrollTop: $(hash).offset().top
            }, 700, function(){
                window.location.hash = hash;
            });
        } 
    });
});

// navbar toggle
$('#nav-toggle').click(function(){
    $(this).toggleClass('is-active')
    $('ul.nav').toggleClass('show');
});

// Hover-only 60fps light & depth parallax inside the About Identity Card; portrait stays poised at idle.
(function () {
    var reducedQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');
    var finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    document.querySelectorAll('.profile-portrait').forEach(function (portrait) {
        var bounds = null;
        var isHovered = false;
        var rafId = 0;
        var lastTs = 0;
        var curX = 0, curY = 0;
        var targetX = 0, targetY = 0;

        function stopLoop() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
            lastTs = 0;
        }

        function clearVars() {
            curX = 0;
            curY = 0;
            targetX = 0;
            targetY = 0;
            portrait.style.removeProperty('--hx');
            portrait.style.removeProperty('--hy');
        }

        function tick(ts) {
            rafId = 0;
            if (!reducedQuery.matches || document.hidden) return;

            var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
            lastTs = ts;
            var ease = 1 - Math.exp(-dt * (isHovered ? 14 : 8));
            curX += (targetX - curX) * ease;
            curY += (targetY - curY) * ease;

            portrait.style.setProperty('--hx', curX.toFixed(4));
            portrait.style.setProperty('--hy', curY.toFixed(4));

            if (isHovered || Math.abs(curX) > 0.002 || Math.abs(curY) > 0.002) {
                rafId = requestAnimationFrame(tick);
            } else {
                clearVars();
            }
        }

        function ensureRunning() {
            if (!rafId && reducedQuery.matches && !document.hidden) {
                rafId = requestAnimationFrame(tick);
            }
        }

        function resetHover() {
            isHovered = false;
            bounds = null;
            targetX = 0;
            targetY = 0;
            if (!reducedQuery.matches) {
                stopLoop();
                clearVars();
            } else if (Math.abs(curX) > 0.002 || Math.abs(curY) > 0.002) {
                ensureRunning();
            }
        }

        portrait.addEventListener('pointerenter', function (event) {
            if (!reducedQuery.matches || !finePointerQuery.matches || event.pointerType === 'touch') return;
            isHovered = true;
            bounds = portrait.getBoundingClientRect();
            ensureRunning();
        });

        portrait.addEventListener('pointermove', function (event) {
            if (!reducedQuery.matches || !finePointerQuery.matches || event.pointerType === 'touch') return;
            isHovered = true;
            if (!bounds) bounds = portrait.getBoundingClientRect();
            targetX = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
            targetY = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
            ensureRunning();
        });

        portrait.addEventListener('pointerleave', resetHover);
        portrait.addEventListener('pointercancel', resetHover);
        window.addEventListener('blur', resetHover);
        window.addEventListener('resize', function () { bounds = null; });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stopLoop();
            else if (isHovered) ensureRunning();
        });
        reducedQuery.addEventListener('change', function () {
            if (!reducedQuery.matches) {
                isHovered = false;
                stopLoop();
                clearVars();
            }
        });
    });
})();

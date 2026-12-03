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

// Accessible mobile navbar toggle with Escape, resize & backdrop-contrast state
(function () {
    var navbar = document.querySelector('.custom-navbar');
    var toggle = document.getElementById('nav-toggle');
    var menu = document.querySelector('.custom-navbar .nav');
    if (!navbar || !toggle || !menu) return;

    function setOpen(open) {
        toggle.classList.toggle('is-active', open);
        menu.classList.toggle('show', open);
        navbar.classList.toggle('is-menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', function () {
        setOpen(!menu.classList.contains('show'));
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.classList.contains('show')) {
            setOpen(false);
            toggle.focus();
        }
    });

    document.addEventListener('click', function (event) {
        if (menu.classList.contains('show') && !navbar.contains(event.target)) {
            setOpen(false);
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth >= 992 && menu.classList.contains('show')) {
            setOpen(false);
        }
    });
})();

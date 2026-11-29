/* Each place is an independent album; photos keep their original proportions. */
(function() {
    'use strict';
    var viewer = document.getElementById('photo-viewer');
    var photo = document.getElementById('album-photo');
    var title = document.getElementById('album-title');
    var position = document.getElementById('photo-position');
    var previous = viewer.querySelector('.viewer-previous');
    var next = viewer.querySelector('.viewer-next');
    var photos = [], index = 0, opener, oldOverflow, touchStart;

    function show(step) {
        index = (index + step + photos.length) % photos.length;
        photo.alt = photos[index].dataset.description;
        photo.src = photos[index].href;
        position.textContent = (index + 1) + ' / ' + photos.length;
        previous.disabled = next.disabled = photos.length < 2;
    }

    document.querySelectorAll('.photo-album').forEach(function(album) {
        var cover = album.querySelector('.album-cover');
        cover.addEventListener('click', function(event) {
            // Preserve the original image link if dialogs are unavailable.
            if (typeof viewer.showModal !== 'function') return;
            event.preventDefault();
            photos = Array.from(album.querySelectorAll('[data-photo]'));
            title.textContent = album.dataset.title;
            index = 0;
            opener = cover;
            oldOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            show(0);
            viewer.showModal();
        });
    });

    previous.addEventListener('click', function() { show(-1); });
    next.addEventListener('click', function() { show(1); });
    viewer.querySelector('.viewer-close').addEventListener('click', function() { viewer.close(); });
    viewer.addEventListener('keydown', function(event) {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            show(event.key === 'ArrowLeft' ? -1 : 1);
        }
    });
    viewer.addEventListener('close', function() {
        document.body.style.overflow = oldOverflow;
        photo.removeAttribute('src');
        if (opener) opener.focus({ preventScroll: true });
    });
    viewer.addEventListener('click', function(event) {
        if (event.target === viewer) viewer.close();
    });
    photo.addEventListener('error', function() {
        position.textContent = (index + 1) + ' / ' + photos.length + ' — Unable to load photo';
    });
    var stage = viewer.querySelector('.viewer-stage');
    stage.addEventListener('touchstart', function(event) {
        touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    stage.addEventListener('touchend', function(event) {
        if (!touchStart || !event.changedTouches.length) return;
        var dx = event.changedTouches[0].clientX - touchStart.clientX;
        var dy = event.changedTouches[0].clientY - touchStart.clientY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? 1 : -1);
        touchStart = null;
    }, { passive: true });
    stage.addEventListener('touchcancel', function() { touchStart = null; });
})();

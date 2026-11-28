(() => {
  const label = ['Pause recording', 'Play recording'];
  document.querySelectorAll('[data-rec]').forEach(box => {
    const video = box.querySelector('video');
    const button = box.querySelector('.rec__btn');
    if (!video || !button) return;
    const source = video.querySelector('source');
    const auto = video.autoplay && !!source && matchMedia(source.media || 'all').matches;
    const show = paused => {
      box.classList.toggle('is-paused', paused);
      button.setAttribute('aria-label', label[paused ? 1 : 0]);
    };
    show(!auto);
    button.hidden = false;
    video.addEventListener('play', () => show(false));
    video.addEventListener('pause', () => show(true));
    button.addEventListener('click', () => {
      if (!video.currentSrc && source) video.src = source.getAttribute('src');
      if (video.paused) {
        const started = video.play();
        if (started) started.catch(() => show(true));
      } else {
        video.pause();
      }
    });
  });
})();

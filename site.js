(() => {
  const curr = document.currentScript;
  const base = new URL('.', curr.src);
  const locale = document.documentElement.lang;
  const media = window.SLEEP_MEDIA || {};
  document.querySelectorAll('[data-capture]').forEach(figure => {
    const key = `${locale}/${figure.dataset.capture}`;
    const url = media[key];
    if (!url) return;
    const real = new Image();
    real.alt = figure.dataset.alt || '';
    real.decoding = 'async';
    real.className = 'app-capture';
    real.onload = () => {
      figure.querySelector('.picture').replaceChildren(real);
      figure.classList.add('has-capture');
      figure.querySelector('figcaption').textContent = figure.dataset.realCaption;
    };
    real.src = new URL(url, base);
  });
  const dialog = document.querySelector('#film-dialog');
  const player = dialog?.querySelector('video');
  if (!player || !media.film) return;
  if (media.poster) player.poster = new URL(media.poster, base);
  const trigger = document.querySelector('[data-film]');
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    if (!player.getAttribute('src')) player.src = new URL(media.film, base);
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    player.pause();
    trigger.focus();
  });
})();


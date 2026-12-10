const video = document.querySelector('#italus-commercial');
const expand = document.querySelector('#italus-commercial-expand');
const toggle = document.querySelector('#italus-commercial-toggle');

const play = () => video.play().catch(() => { /* Browser may block autoplay. */ });
const syncToggle = () => toggle.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
const hideControls = () => { video.controls = false; };

toggle.hidden = false;
toggle.addEventListener('click', () => video.paused ? play() : video.pause());
video.addEventListener('play', syncToggle);
video.addEventListener('pause', syncToggle);
syncToggle();

if (video.requestFullscreen || video.webkitEnterFullscreen) {
  expand.hidden = false;
  expand.addEventListener('click', async () => {
    video.controls = true;
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch {
      if (video.webkitEnterFullscreen) {
        try { video.webkitEnterFullscreen(); } catch { hideControls(); }
      } else hideControls();
    }
  });
}
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement !== video) hideControls();
});
video.addEventListener('webkitendfullscreen', hideControls);

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();

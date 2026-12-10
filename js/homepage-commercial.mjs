const video = document.querySelector('#italus-commercial');
const expand = document.querySelector('#italus-commercial-expand');
const toggle = document.querySelector('#italus-commercial-toggle');

const play = () => video.play().catch(() => { /* Browser may block autoplay. */ });
const syncToggle = () => toggle.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
const returnInline = () => {
  video.muted = true;
  video.controls = false;
};
const enterFullscreen = () => {
  video.controls = true;
  video.muted = false;
  video.currentTime = 0;
  play();
};

toggle.hidden = false;
toggle.addEventListener('click', () => video.paused ? play() : video.pause());
video.addEventListener('play', syncToggle);
video.addEventListener('pause', syncToggle);
syncToggle();

if (video.requestFullscreen || video.webkitEnterFullscreen) {
  expand.hidden = false;
  expand.addEventListener('click', async () => {
    try {
      if (video.requestFullscreen) {
        const request = video.requestFullscreen();
        enterFullscreen();
        await request;
      } else {
        enterFullscreen();
        video.webkitEnterFullscreen();
      }
    } catch {
      if (video.webkitEnterFullscreen) {
        try { enterFullscreen(); video.webkitEnterFullscreen(); } catch { returnInline(); }
      } else returnInline();
    }
  });
}
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement !== video) returnInline();
});
video.addEventListener('webkitendfullscreen', returnInline);

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();

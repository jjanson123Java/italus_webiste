const video = document.querySelector('#italus-commercial');
const restart = document.querySelector('#italus-commercial-restart');

restart.hidden = false;
restart.addEventListener('click', () => {
  video.currentTime = 0;
  video.play().catch(() => { /* Native controls remain available. */ });
});

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  video.muted = true;
  video.play().catch(() => { /* Autoplay is subject to browser policy. */ });
}

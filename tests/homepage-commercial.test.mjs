import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../index.html');
const css = read('../styles.css');
const script = read('../js/homepage-commercial.mjs');

test('compact centered player follows the last feature and starts without controls', () => {
  assert.match(html, /Token budgets<\/span><\/div>\s*<figure class="hero-commercial">\s*<video[^>]*muted loop playsinline/);
  assert.doesNotMatch(html.match(/<video\b[^>]*>/)[0], /\bcontrols\b/);
  assert.match(css, /\.hero-commercial \{[^}]*width: min\(100%, 360px\); margin: 1\.25rem auto 0/);
  assert.match(css, /\.hero-content > \.button-row, \.hero-content > \.trust-row \{ justify-content: center; \}/);
});

for (const reducedMotion of [false, true]) {
  test(`fullscreen and inline playback with reduced motion = ${reducedMotion}`, async () => {
    const handlers = {};
    const button = key => ({ hidden: true, setAttribute() {}, addEventListener: (_, fn) => { handlers[key] = fn; } });
    const video = {
      controls: false, muted: true, paused: true, plays: 0, currentTime: 48,
      play() { this.plays++; this.paused = false; return Promise.resolve(); },
      pause() { this.paused = true; },
      requestFullscreen() { document.fullscreenElement = this; return Promise.resolve(); },
      addEventListener() {},
    };
    const expand = button('expand');
    const toggle = button('toggle');
    const document = {
      fullscreenElement: null,
      querySelector: id => ({ '#italus-commercial': video, '#italus-commercial-expand': expand, '#italus-commercial-toggle': toggle })[id],
      addEventListener: (_, fn) => { handlers.fullscreen = fn; },
    };
    runInNewContext(script, { document, window: { matchMedia: () => ({ matches: reducedMotion }) } });
    assert.equal(video.plays, reducedMotion ? 0 : 1);
    assert.equal(expand.hidden, false);
    assert.equal(video.controls, false);
    await handlers.expand();
    assert.equal(document.fullscreenElement, video);
    assert.equal(video.controls, true);
    assert.equal(video.muted, false);
    assert.equal(video.currentTime, 0);
    video.currentTime = 12;
    document.fullscreenElement = null;
    handlers.fullscreen();
    assert.equal(video.controls, false);
    assert.equal(video.muted, true);
    assert.equal(video.currentTime, 12);
    handlers.toggle();
    assert.equal(video.paused, true);
  });
}

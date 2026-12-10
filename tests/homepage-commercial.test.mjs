import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../js/homepage-commercial.mjs', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('video follows the feature list and provides controls, muted looping and inline playback', () => {
  assert.match(html, /Token budgets<\/span><\/div>\s*<figure class="hero-commercial">\s*<video[^>]*controls muted loop playsinline/);
  assert.match(html, /src="assets\/why-choose-italus\.mp4"/);
});

for (const reducedMotion of [false, true]) {
  test(`restart and autoplay with reduced motion = ${reducedMotion}`, () => {
    let plays = 0;
    let click;
    const video = { currentTime: 43, play: () => { plays++; return Promise.resolve(); } };
    const restart = { hidden: true, addEventListener: (event, fn) => { assert.equal(event, 'click'); click = fn; } };
    runInNewContext(script, {
      document: { querySelector: id => id === '#italus-commercial' ? video : restart },
      window: { matchMedia: query => { assert.match(query, /prefers-reduced-motion/); return { matches: reducedMotion }; } },
    });
    assert.equal(plays, reducedMotion ? 0 : 1);
    assert.equal(restart.hidden, false);
    video.muted = false;
    click();
    assert.equal(video.currentTime, 0);
    assert.equal(video.muted, false);
    assert.equal(plays, reducedMotion ? 1 : 2);
  });
}

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('shared navigation has an accessible name and updates it with state', async () => {
  const [home, property, nav] = await Promise.all([
    source('index.html'),
    source('property-meridian-house.html'),
    source('src/js/nav.js'),
  ]);
  for (const html of [home, property]) {
    assert.match(html, /id="menu-toggle"[^>]*aria-label="Open navigation"/);
  }
  assert.match(nav, /open \? 'Close navigation' : 'Open navigation'/);
});

test('gallery thumbnail image is decorative while its button keeps the photo name', async () => {
  const gallery = await source('src/js/gallery-full.js');
  assert.match(gallery, /aria-label="Open photo: \$\{p\.label\}"/);
  assert.match(gallery, /<img src="\$\{p\.src\}" alt="" aria-hidden="true"/);
  assert.match(gallery, /gallery-item__label">\$\{p\.label\}/);
});

test('known low-contrast labels use opaque accessible colors', async () => {
  const [pages, sections] = await Promise.all([
    source('src/css/pages.css'),
    source('src/css/sections.css'),
  ]);
  assert.match(pages, /\.prop-hero__loc[^}]*rgb\(24 61 69\)/s);
  assert.match(pages, /\.factstrip__note[^}]*rgb\(24 61 69\)/s);
  assert.match(pages, /\.site-footer__muted[^}]*rgb\(214 231 233\)/s);
  assert.match(pages, /\.site-footer__fine[^}]*rgb\(214 231 233\)/s);
  assert.match(sections, /\.location-note a[^}]*rgb\(24 61 69\)/s);
});

#!/usr/bin/env node
// Generates index.html from data/demos.json so the showcase renders immediately with zero JS
// and any agent can add demos by editing data/demos.json and running `node scripts/build.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'demos.json'), 'utf8'));

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const categories = ['All', ...Array.from(new Set(data.demos.map((d) => d.category)))];
const hasImage = (rel) => rel && fs.existsSync(path.join(ROOT, rel));

const heroDemo = data.demos[0];
const spotlightDemo = data.demos.find((d) => d.id === 'aftershock') || data.demos[1];

const demoCardsHtml = data.demos.map((d) => {
  const canEmbed = d.embeddable !== false;
  const searchBlob = [d.title, d.category, d.model, d.summary, d.promptNote, d.buildTime].join(' ');
  const imgBlock = hasImage(d.image)
    ? `        <figure class="demo-item__shot" data-slot="demo-${esc(d.id)}" data-kind="product" data-alt="${esc(d.imageAlt || d.title)}">
          <img src="${esc(d.image)}" width="1280" height="800" loading="lazy" alt="${esc(d.imageAlt || d.title)}">
        </figure>\n`
    : '';
  const extraLink = d.extraUrl
    ? `          <a class="demo-item__extra" href="${esc(d.extraUrl)}" target="_blank" rel="noopener noreferrer">${esc(d.extraLabel || 'More info')}</a>\n`
    : '';
  const playAttrs = canEmbed
    ? ` data-play-id="${esc(d.id)}" data-play-url="${esc(d.url)}" data-play-title="${esc(d.title)}"`
    : '';
  const copyTarget = canEmbed ? `PLAY:${d.id}` : d.url;
  return `      <article class="demo-item" data-demo-card data-demo-id="${esc(d.id)}" data-category="${esc(d.category)}" data-phone="${d.phoneFriendly ? 'true' : 'false'}" data-search="${esc(searchBlob)}">
${imgBlock}        <div class="demo-item__body">
          <h3 class="demo-item__title"><a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer"${playAttrs}>${esc(d.title)}</a></h3>
          <p class="demo-item__summary">${esc(d.summary)}</p>
          <dl class="demo-meta">
            <div class="demo-meta__pair"><dt>Model</dt><dd>${esc(d.model)}</dd></div>
            <div class="demo-meta__pair"><dt>Build</dt><dd>${esc(d.buildTime)}</dd></div>
          </dl>
        </div>
        <div class="demo-item__actions">
          <a class="btn btn--compact" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer"${playAttrs}>${canEmbed ? 'Play here' : 'Play on Spawn'}</a>
          <button class="btn btn--compact" type="button" data-copy-url="${esc(copyTarget)}" data-share-title="${esc(d.title)}">Copy link</button>
${extraLink}        </div>
      </article>`;
}).join('\n');

const filterButtonsHtml = categories.map((cat, idx) =>
  `          <button class="seg__btn" type="button" data-filter-category="${esc(cat)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${esc(cat)}</button>`
).join('\n');

const sourcesHtml = data.sources.map((s) => `        <article class="source-video">
          <h3>${esc(s.title)}</h3>
          <p class="source-video__meta">${esc(s.creator)}, ${esc(s.published)}, ${esc(s.duration)}</p>
          <p>${esc(s.styleSummary)}</p>
          <a class="rows-list__link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.shortLabel || 'Watch review')}</a>
        </article>`).join('\n');

const patternsHtml = data.stylePatterns.map((p) => `          <li class="rows-list__item">
            <h3 class="rows-list__title">${esc(p.name)}</h3>
            <p class="rows-list__detail">${esc(p.detail)}</p>
          </li>`).join('\n');

const videoOnlyHtml = data.videoOnly.map((v) => `          <li class="rows-list__item">
            <div>
              <h3 class="rows-list__title">${esc(v.title)}</h3>
              <p class="rows-list__sub">${esc(v.creator)}</p>
            </div>
            <div>
              <p class="rows-list__detail">${esc(v.note)}</p>
              <a class="rows-list__link" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">Watch source video</a>
            </div>
          </li>`).join('\n');

const ideasHtml = data.videoIdeas.map((idea) => `          <li class="ideas-list__item">
            <div>
              <h3 class="rows-list__title">${esc(idea.title)}</h3>
              <p class="rows-list__sub">${esc(idea.format)}</p>
            </div>
            <p class="rows-list__detail">${esc(idea.angle)}</p>
          </li>`).join('\n');

const directoriesHtml = data.directories.map((dir) => `        <li class="dir-row">
          <h3>${esc(dir.title)}</h3>
          <p>${esc(dir.note)}</p>
          <a class="btn btn--compact" href="${esc(dir.url)}" target="_blank" rel="noopener noreferrer">${esc(dir.actionLabel || 'Open directory')}</a>
        </li>`).join('\n');

const heroImgSrc = hasImage(heroDemo.image) ? heroDemo.image : '';
const spotlightImgSrc = hasImage(spotlightDemo.image) ? spotlightDemo.image : '';

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AI Demo Vault, playable browser builds and creator notes</title>
  <meta name="description" content="Curated playable AI browser demos, 3D worlds, and video production notes ready to open or share from any phone.">
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@100,400;100,500;125,300&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/showcase.css">
  <noscript><style>[role="tabpanel"][hidden]{display:block!important;}</style></noscript>
</head>
<body>
  <header class="site-nav">
    <div class="container site-nav__inner">
      <a class="wordmark" href="#top" aria-label="AI Demo Vault home">AI Demo Vault</a>
      <nav aria-label="Primary">
        <ul class="site-nav__links">
          <li><a href="#demos">Playable demos</a></li>
          <li><a href="#playbook">Video notes</a></li>
          <li><a href="#directories">Directories</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="top">
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero__grid">
        <div class="hero__copy">
          <h1 id="hero-title">Playable AI builds, one tap away.</h1>
          <p class="lead hero__lead">Verified browser games, 3D worlds, and build notes ready on any phone.</p>
          <div class="hero__actions">
            <a class="btn btn--primary" href="#demos">Browse live demos</a>
            <button class="btn" type="button" data-copy-url="SELF" data-share-native="true" data-share-title="AI Demo Vault">Share showcase</button>
          </div>
        </div>
        <figure class="hero__media">
          <div class="hero__frame" data-slot="hero" data-kind="product" data-alt="${esc(heroDemo.imageAlt)}">
            ${heroImgSrc ? `<img src="${esc(heroImgSrc)}" width="1280" height="800" fetchpriority="high" alt="${esc(heroDemo.imageAlt)}">` : ''}
          </div>
          <figcaption class="frame-caption">${esc(heroDemo.title)}, built in ${esc(heroDemo.buildTime)} with ${esc(heroDemo.model)}.</figcaption>
        </figure>
      </div>
    </section>

    <section class="section section--tight" id="demos" aria-labelledby="demos-heading">
      <div class="container">
        <div class="section-head">
          <h2 id="demos-heading">Twelve live browser demos</h2>
          <p class="section-head__lead">Eleven play right here; Aftershock opens on Spawn.</p>
        </div>

        <div class="catalog-controls" role="region" aria-label="Filter demos">
          <fieldset class="seg">
            <legend class="visually-hidden">Filter by category</legend>
${filterButtonsHtml}
            <button class="seg__btn" id="filter-phone" type="button" aria-pressed="false">Phone ready</button>
          </fieldset>
          <div class="search-wrap">
            <label class="visually-hidden" for="demo-search">Search demos</label>
            <input class="search-input" id="demo-search" name="search" type="search" placeholder="Search title, genre, or model" autocomplete="off">
          </div>
        </div>

        <p class="catalog-status" id="catalog-status" role="status" aria-live="polite">${data.demos.length} demos listed</p>

        <div class="demo-grid" id="demo-grid">
${demoCardsHtml}
        </div>

        <div class="empty-state" id="catalog-empty" hidden>
          <p>No demos match that filter.</p>
          <button class="btn btn--compact" id="catalog-reset" type="button">Clear filters</button>
        </div>
      </div>
    </section>

    <section class="section--band" aria-labelledby="spotlight-heading">
      <div class="container spotlight-grid">
        <figure class="spotlight__media">
          <div class="spotlight__frame" data-slot="spotlight" data-kind="product" data-alt="${esc(spotlightDemo.imageAlt)}">
            ${spotlightImgSrc ? `<img src="${esc(spotlightImgSrc)}" width="1280" height="800" loading="lazy" alt="${esc(spotlightDemo.imageAlt)}">` : ''}
          </div>
          <figcaption class="frame-caption">${esc(spotlightDemo.title)} on Spawn, playable on desktop and mobile browsers.</figcaption>
        </figure>
        <div class="spotlight__copy">
          <h2 id="spotlight-heading">Best phone demo to hand someone</h2>
          <p>${esc(spotlightDemo.summary)}</p>
          <dl class="spotlight__facts">
            <div class="spotlight__row"><dt>Devices</dt><dd>Phone and desktop browsers</dd></div>
            <div class="spotlight__row"><dt>Model</dt><dd>${esc(spotlightDemo.model)}</dd></div>
            <div class="spotlight__row"><dt>Build</dt><dd>${esc(spotlightDemo.buildTime)}</dd></div>
          </dl>
          <div class="hero__actions">
            <a class="btn" href="${esc(spotlightDemo.url)}" target="_blank" rel="noopener noreferrer">Play Aftershock</a>
            <a class="btn" href="${esc(spotlightDemo.timestampUrl || spotlightDemo.extraUrl)}" target="_blank" rel="noopener noreferrer">Watch clip at 5:33</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="playbook" aria-labelledby="playbook-heading">
      <div class="container">
        <div class="section-head">
          <h2 id="playbook-heading">Style notes and video ideas</h2>
          <p class="section-head__lead">Patterns, source reviews, clips, and next shoots distilled from both videos.</p>
        </div>

        <div data-switch>
          <div class="seg switcher__bar" role="tablist" aria-label="Video playbook views">
            <button class="seg__btn" role="tab" id="tab-patterns" aria-selected="true" aria-controls="panel-patterns" type="button">Creator patterns</button>
            <button class="seg__btn" role="tab" id="tab-sources" aria-selected="false" aria-controls="panel-sources" tabindex="-1" type="button">Source reviews</button>
            <button class="seg__btn" role="tab" id="tab-clips" aria-selected="false" aria-controls="panel-clips" tabindex="-1" type="button">Video-only clips</button>
            <button class="seg__btn" role="tab" id="tab-ideas" aria-selected="false" aria-controls="panel-ideas" tabindex="-1" type="button">Next five ideas</button>
          </div>

          <section role="tabpanel" id="panel-patterns" aria-labelledby="tab-patterns">
            <ul class="rows-list">
${patternsHtml}
            </ul>
          </section>

          <section role="tabpanel" id="panel-sources" aria-labelledby="tab-sources" hidden>
            <div class="source-videos">
${sourcesHtml}
            </div>
          </section>

          <section role="tabpanel" id="panel-clips" aria-labelledby="tab-clips" hidden>
            <ul class="rows-list">
${videoOnlyHtml}
            </ul>
          </section>

          <section role="tabpanel" id="panel-ideas" aria-labelledby="tab-ideas" hidden>
            <ol class="ideas-list">
${ideasHtml}
            </ol>
          </section>
        </div>
      </div>
    </section>

    <section class="section" id="directories" aria-labelledby="directories-heading">
      <div class="container">
        <div class="section-head">
          <h2 id="directories-heading">Tools and live indexes</h2>
          <p class="section-head__lead">Open-source builds and companion game catalogs.</p>
        </div>
        <ul class="rows-list">
${directoriesHtml}
        </ul>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p class="site-footer__mast">AI Demo Vault</p>
      <div class="site-footer__bar">
        <ul class="site-footer__links">
          <li><a href="#demos">Playable demos</a></li>
          <li><a href="#playbook">Video notes and credits</a></li>
          <li><a href="https://github.com/stone84949/ai-demo-showcase" target="_blank" rel="noopener noreferrer">GitHub source</a></li>
        </ul>
        <p class="site-footer__note">Updated ${esc(data.updatedAt)} from data/demos.json.</p>
      </div>
    </div>
  </footer>

  <dialog class="viewer" id="demo-viewer" aria-labelledby="viewer-title">
    <div class="viewer__bar">
      <h2 class="viewer__title" id="viewer-title">Demo</h2>
      <div class="viewer__actions">
        <button class="btn btn--compact" id="viewer-share" type="button">Copy share link</button>
        <a class="btn btn--compact" id="viewer-external" href="#demos" target="_blank" rel="noopener noreferrer">Open in tab</a>
        <button class="btn btn--compact" id="viewer-close" type="button">Close</button>
      </div>
    </div>
    <iframe class="viewer__frame" id="viewer-frame" title="Playable AI demo" src="about:blank" allow="fullscreen; pointer-lock; autoplay; gamepad; xr-spatial-tracking" allowfullscreen></iframe>
  </dialog>

  <script src="assets/app.js" defer></script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '', 'utf8');
console.log(`Built index.html (${data.demos.length} demos, ${data.videoOnly.length} clips, ${data.videoIdeas.length} video ideas)`);

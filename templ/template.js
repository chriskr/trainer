import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';

// Content hash appended as ?v=… so browsers fetch new CSS/JS after a change
// instead of serving the cached copy.
const version = (files, ext, fileName) => {
  const file = (files[ext] || []).find((f) => f.fileName === fileName);
  const content = file ? file.source ?? file.code : String(Date.now());
  return createHash('sha256').update(content).digest('hex').slice(0, 8);
};

// TEMPORARY: build time and commit, shown at the top left, to check which
// version a phone has loaded.
const buildInfo = () => {
  const time = new Date().toLocaleString('de-CH', {
    timeZone: 'Europe/Zurich',
    dateStyle: 'short',
    timeStyle: 'short',
  });
  let commit = '';
  try {
    commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch (e) {}
  return `${time} ${commit}`;
};

export const template = ({ files }) => `<!DOCTYPE html>
<meta charset="utf-8">
<title>trainer</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#1a80e6">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png">
<link rel="apple-touch-icon" href="./icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300&display=swap" 
      rel="stylesheet">
<link rel="stylesheet" href="./bundle.css?v=${version(files, 'css', 'bundle.css')}">
<div id="build-info" style="position:fixed;top:calc(env(safe-area-inset-top, 0px) + 4px);left:8px;z-index:100;font:11px/1 system-ui,sans-serif;color:#fff;opacity:.7;pointer-events:none">${buildInfo()}</div>
<div id="info-container"></div>
<svg viewBox="0 0 600 240" class=digits id=digits-minutes>
  <defs>
    <path id=h d="M 0 0 L 10 10 76 10 86 0 76 -10 10 -10 Z" />
  </defs>
  <g id="digits-minutes">
    <g class="d-1" transform="translate(145, 30) skewX(-3)">
      <use class=digit-line href=#h transform="translate(1.5, 0) rotate(0)" />
      <use class=digit-line href=#h transform="translate(89, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(89, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 178) rotate(0)" />
      <use class=digit-line href=#h transform="translate(0, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(0, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 89) rotate(0)" />
    </g>
    <g class="d-10"  transform="translate(25, 30) skewX(-3)">
      <use class=digit-line href=#h transform="translate(1.5, 0) rotate(0)" />
      <use class=digit-line href=#h transform="translate(89, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(89, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 178) rotate(0)" />
      <use class=digit-line href=#h transform="translate(0, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(0, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 89) rotate(0)" />
    </g>
  </g>
  <g transform="translate(300, 30) skewX(-3)">
    <circle cx="0" r="10" cy="44" />
    <circle cx="0" r="10" cy="132" />
  </g>
  <g id="digits-seconds" transform="translate(340)">
    <g class="d-1" transform="translate(145, 30) skewX(-3)">
      <use class=digit-line href=#h transform="translate(1.5, 0) rotate(0)" />
      <use class=digit-line href=#h transform="translate(89, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(89, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 178) rotate(0)" />
      <use class=digit-line href=#h transform="translate(0, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(0, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 89) rotate(0)" />
    </g>
    <g class="d-10"  transform="translate(25, 30) skewX(-3)">
      <use class=digit-line href=#h transform="translate(1.5, 0) rotate(0)" />
      <use class=digit-line href=#h transform="translate(89, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(89, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 178) rotate(0)" />
      <use class=digit-line href=#h transform="translate(0, 90.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(0, 1.5) rotate(90)" />
      <use class=digit-line href=#h transform="translate(1.5, 89) rotate(0)" />
    </g>
  </g>
</svg>
<div id="controls-container"></div>
<script src="./script.js?v=${version(files, 'js', 'script.js')}" module="true"></script>
`;

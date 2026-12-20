'use strict';

const root = document.documentElement;
const byId = id => document.getElementById(id);
const theme = byId('theme-toggle');
const preferred = matchMedia('(prefers-color-scheme: light)');

function applyTheme(value) {
  root.dataset.theme = value;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  theme.title = value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', theme.title);
}
applyTheme(root.dataset.theme);
theme.hidden = false;
theme.onclick = () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('adm-theme', root.dataset.theme); } catch {}
};
preferred.addEventListener?.('change', () => {
  try {
    if (!localStorage.getItem('adm-theme')) applyTheme(preferred.matches ? 'light' : 'dark');
  } catch {}
});

// Keep the anchors usable when scripts are disabled.
const menu = byId('menu');
const nav = byId('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.hidden = false;
root.classList.add('enhanced');
menu.onclick = () => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) setMenu(false);
});

function highlightSection() {
  const bottom = window.scrollY + innerHeight >= root.scrollHeight - 2;
  const section = bottom || byId('about').getBoundingClientRect().top < innerHeight * .4
    ? '#about' : byId('products').getBoundingClientRect().top < innerHeight * .35 ? '#products' : '#home';
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === section) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', highlightSection);
highlightSection();

const categories = document.querySelectorAll('[data-show]');
const platform = byId('platform');
const cards = document.querySelectorAll('[data-filter]');
function filter(choice = document.querySelector('[data-show][aria-pressed=true]').dataset.show) {
  for (const button of categories) {
    button.setAttribute('aria-pressed', String(button.dataset.show === choice));
  }
  let total = 0;
  for (const card of cards) {
    const tags = card.dataset.filter.split(' ');
    card.hidden = ![choice,platform.value].every(key => key === 'all' || tags.includes(key));
    if (!card.hidden) total++;
  }
  byId('empty').hidden = total > 0;
  byId('filter-status').textContent = total + (total === 1 ? ' project shown.' : ' projects shown.');
  highlightSection();
}
categories.forEach(button => button.onclick = () => filter(button.dataset.show));
platform.onchange = () => filter();
byId('reset').onclick = () => {
  platform.value = 'all';
  filter('all');
  categories[0].focus();
};
byId('filters').hidden = false;
window.addEventListener('pageshow', () => filter());

const dialog = byId('cam');
if (dialog.showModal) {
  byId('choose').setAttribute('aria-haspopup','dialog');
  byId('choose').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
  };
  dialog.onclick = event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  };
}

// Original music with a steady background hum. Use the Recorder web preview's
// four 50 Hz harmonic notches. The sample and all processing stay on this page.
let audio = byId('audio');
const play = byId('play');
const seek = byId('seek');
const clean = byId('clean');
// File URLs can silently yield an all-zero Web Audio source. Use the prefiltered copy there too.
const AudioEngine = location.protocol !== 'file:' && (window.AudioContext || window.webkitAudioContext);
if (!AudioEngine) audio = byId('clean-copy');
let context, original, filtered;
function mix() {
  if (!original) return;
  const on = clean.getAttribute('aria-checked') === 'true';
  original.gain.setTargetAtTime(on ? 0 : 1,context.currentTime,.012);
  filtered.gain.setTargetAtTime(on ? 1 : 0,context.currentTime,.012);
}
function connectSample() {
  context = new AudioEngine();
  const source = context.createMediaElementSource(audio);
  original = context.createGain();
  filtered = context.createGain();
  source.connect(original).connect(context.destination);
  let node = source;
  for (const frequency of [50,100,150,200]) {
    const notch = context.createBiquadFilter();
    notch.type = 'notch';
    notch.frequency.value = frequency;
    notch.Q.value = 22;
    node = node.connect(notch);
  }
  node.connect(filtered).connect(context.destination);
  mix();
}
clean.onclick = () => {
  clean.setAttribute('aria-checked', String(clean.getAttribute('aria-checked') !== 'true'));
  if (AudioEngine) mix();
  else {
    const position = audio.ended ? 0 : audio.currentTime;
    const resume = !audio.paused;
    audio.pause();
    audio = clean.getAttribute('aria-checked') === 'true' ? byId('clean-copy') : byId('audio');
    audio.currentTime = position;
    if (resume) playSample();
  }
};

// Peak levels of successive slices of the bundled recording.
const levels = [
  14,56,77,76,45,43,53,38,30,53,40,45,45,26,21,16,11,9,
  65,76,74,54,52,54,44,25,47,39,59,44,31,26,18,14,11,74,
  91,70,57,57,58,37,23,48,35,55,52,31,19,13,11,23,65,82,
  74,52,61,64,40,33,53,41,53,44,25,21,16,15,8,4,3,2
];
const bars = levels.map(level => {
  const bar = document.createElement('i');
  bar.style.height = Math.max(6,level) + '%';
  byId('bars').append(bar);
  return bar;
});
function paint(seconds) {
  const remaining = Math.max(0,Math.ceil(10 - seconds));
  byId('time').textContent = '0:' + String(remaining).padStart(2,'0');
  seek.value = seconds;
  seek.setAttribute('aria-valuetext', Number(seek.value).toFixed(1) + ' of 10 seconds');
  bars.forEach((bar,i) => bar.classList.toggle('played',i < seconds * bars.length / 10));
}
function updatePlay() {
  play.classList.toggle('playing', !audio.paused);
  play.title = audio.paused ? 'Play audio sample' : 'Pause audio sample';
  play.setAttribute('aria-label',play.title);
}
function playbackError() {
  audio.pause();
  updatePlay();
  byId('error').textContent = 'The sample couldn’t play. Try again or open NTK Recorder above.';
  byId('error').hidden = false;
}
play.onclick = () => audio.paused ? playSample() : audio.pause();
async function playSample() {
  byId('error').hidden = true;
  try {
    if (audio.error) audio.load();
    if (!context && AudioEngine) connectSample();
    if (context?.state === 'suspended') await context.resume();
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') playbackError();
  }
}
seek.oninput = () => {
  audio.currentTime = Number(seek.value);
  paint(audio.currentTime);
};
for (const track of document.querySelectorAll('#recorder audio')) {
  track.onplay = track.onpause = updatePlay;
  track.ontimeupdate = () => {
    if (audio === track) paint(track.ended ? 0 : track.currentTime);
  };
  track.onended = () => { if (audio === track) paint(0); };
  track.onerror = () => { if (audio === track) playbackError(); };
}
window.addEventListener('pagehide', () => audio.pause());
paint(0);
updatePlay();
byId('demo').hidden = false;

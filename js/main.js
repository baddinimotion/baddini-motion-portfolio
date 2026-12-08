import { localize, translate } from './language.js?v=vmb12';
import './hero.js?v=vmb12';
import './music.js?v=autoplay';
import { loadProjects, assetPath } from './projects.js?v=vmb12-cards';

const menu = document.getElementById('site-menu');
const reel = document.getElementById('showreel');
const video = document.getElementById('reel-video');

document.querySelectorAll('[data-year]').forEach((year) => {
  year.textContent = new Date().getFullYear();
});

document.querySelectorAll('[data-open]').forEach((button) => {
  const dialog = document.getElementById(button.dataset.open);
  if (!dialog) return;
  button.addEventListener('click', () => {
    dialog.showModal();
    if (dialog === reel) playReel();
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog || dialog === menu) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu.close();
  const anchor = link.getAttribute('href');
  if (anchor.startsWith('#')) {
    const section = document.querySelector(anchor);
    section?.setAttribute('tabindex', '-1');
    section?.focus({ preventScroll: true });
  }
}));

document.addEventListener('keydown', (event) => {
  if (!menu || event.key.toLowerCase() !== 'm' || event.repeat || event.altKey ||
      event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (reel?.open) return;
  if (menu.open) menu.close();
  else menu.showModal();
});

async function playReel() {
  try {
    await video.play();
  } catch {
    if (video.error) {
      const message = document.getElementById('reel-status');
      message.hidden = false;
      message.textContent = 'Não foi possível carregar o showreel.';
    }
  }
}

if (reel && video) {
  const play = document.getElementById('reel-toggle');
  const progress = document.getElementById('reel-progress');
  const time = document.getElementById('reel-time');
  const fullscreen = document.getElementById('reel-fullscreen');
  const formatTime = (value) => {
    const seconds = Math.floor(value);
    return [Math.floor(seconds / 60), seconds % 60].map((unit) => String(unit).padStart(2, '0')).join(':');
  };
  const updateControls = () => {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    progress.disabled = !duration;
    progress.max = duration || 1;
    progress.value = video.currentTime;
    time.value = formatTime(video.currentTime) + ' / ' + (duration ? formatTime(duration) : '––:––');
    const label = translate(video.paused ? 'Reproduzir' : 'Pausar');
    if (play.textContent !== label) play.textContent = label;
  };
  document.addEventListener('baddini:language', updateControls);
  video.controls = false;
  reel.querySelector('.reel-controls').hidden = false;
  fullscreen.hidden = !video.requestFullscreen && !video.webkitEnterFullscreen;
  fullscreen.addEventListener('click', () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  });
  reel.addEventListener('close', () => video.pause());
  play.addEventListener('click', () => video.paused ? playReel() : video.pause());
  progress.addEventListener('input', () => { video.currentTime = Number(progress.value); });
  ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended'].forEach((name) => {
    video.addEventListener(name, updateControls);
  });
}

const list = document.getElementById('projects');
function makeText(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}

async function renderWork() {
  const filters = document.getElementById('filters');
  const status = document.getElementById('projects-status');
  try {
    const projects = await loadProjects();
    if (!projects.length) throw new Error('Lista vazia');
    const rows = projects.map((project) => {
      const item = document.createElement('li');
      item.dataset.category = project.category || 'Geral';
      const card = document.createElement('a');
      card.className = 'project-card';
      card.href = './case-study.html?id=' + encodeURIComponent(project.id);
      const image = document.createElement('img');
      image.src = assetPath(project.cover || 'images/brand/Baddini_Avatar_1080x1080.png');
      image.alt = '';
      image.loading = 'lazy';
      image.width = 640;
      image.height = 360;
      const overlay = document.createElement('div');
      overlay.className = 'project-card-overlay';
      const arrow = makeText('span', 'project-card-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      overlay.append(makeText('h3', '', project.title), arrow);
      card.append(image, overlay);
      item.append(card);
      return item;
    });
    list.replaceChildren(...rows);
    const categories = ['Motion Design', 'Designer Gráfico'];
    const buttons = categories.map((category, index) => {
      const button = makeText('button', '', category);
      button.type = 'button';
      button.id = 'work-tab-' + index;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'projects');
      button.addEventListener('click', () => selectCategory(index));
      return button;
    });
    function selectCategory(index) {
      buttons.forEach((button, buttonIndex) => {
        button.setAttribute('aria-selected', String(buttonIndex === index));
        button.tabIndex = buttonIndex === index ? 0 : -1;
      });
      rows.forEach((row) => { row.hidden = row.dataset.category !== categories[index]; });
      list.setAttribute('aria-labelledby', buttons[index].id);
    }
    filters.addEventListener('keydown', (event) => {
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      const targets = { ArrowRight: (index + 1) % buttons.length, ArrowLeft: (index + buttons.length - 1) % buttons.length, Home: 0, End: buttons.length - 1 };
      if (!(event.key in targets)) return;
      event.preventDefault();
      const next = targets[event.key];
      selectCategory(next);
      buttons[next].focus();
    });
    filters.replaceChildren(...buttons);
    selectCategory(new URLSearchParams(location.search).get('work') === 'graphic' ? 1 : 0);
  } catch {
    const fallback = makeText('a', '', 'Ver trabalhos no Behance ↗');
    fallback.href = 'https://www.behance.net/brunobaddini';
    status.replaceChildren('Não foi possível carregar os projetos. ', fallback);
  } finally {
    localize();
    list.setAttribute('aria-busy', 'false');
  }
}

if (list) renderWork();

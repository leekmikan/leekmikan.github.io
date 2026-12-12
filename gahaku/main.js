'use strict';

/* ===== 設定 ===== */
const IMAGE_PATH = 'img/Q';          // 画像は img/Q{問題番号(0始まり)}.jpg
const BGM_SRC = 'snd/TENRANKAI.mp3';
const BGM_START_TIME = 89.7;         // 開始時のみ、曲の途中から再生
const GOAL_RATE = 0.4;               // 目標正解率
const STARS_SONGS = 3;               // Songsジャンルの正解で得る星
const STARS_DEFAULT = 1;
const KEY_CLEARED = 'gahaku_cmp';
const KEY_STARS = 'player_star';

const $ = (id) => document.getElementById(id);

/* ===== 状態 ===== */
let current = 0;
let bgmOn = false;
const cleared = new Set(loadCleared());
const thumbs = [];

/* ===== BGM ===== */
const bgm = new Audio(BGM_SRC);
bgm.preload = 'auto';
bgm.load();
bgm.addEventListener('ended', () => {
  bgm.currentTime = 0;
  bgm.play();
});

function toggleBgm() {
  bgmOn = !bgmOn;
  if (bgmOn) {
    bgm.currentTime = 0;
    bgm.play().catch(() => {});
  } else {
    bgm.pause();
    bgm.currentTime = 0;
  }
  $('mb').textContent = bgmOn ? 'BGM: ON' : 'BGM: OFF';
}

/* ===== 保存データ ===== */
function loadCleared() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY_CLEARED)) || [];
    return list.filter((i) => Number.isInteger(i) && i >= 0 && i < qs.length);
  } catch (e) {
    return [];
  }
}

function saveCleared() {
  try {
    localStorage.setItem(KEY_CLEARED, JSON.stringify([...cleared]));
  } catch (e) { /* 保存できない環境では何もしない */ }
}

function addStars(n) {
  try {
    const total = Number(JSON.parse(localStorage.getItem(KEY_STARS))) || 0;
    localStorage.setItem(KEY_STARS, JSON.stringify(total + n));
  } catch (e) { /* 同上 */ }
}

/* ===== 表示 ===== */
function updateProgress() {
  const rate = Math.round(cleared.size / qs.length * 1000) / 10;
  $('cmp').textContent = `${cleared.size}/${qs.length}　(${rate}%)`;
}

function markCleared(i) {
  thumbs[i].classList.add('cleared');
}

function showQuestion(i) {
  if (thumbs[current]) thumbs[current].removeAttribute('aria-current');
  current = i;
  thumbs[i].setAttribute('aria-current', 'true');

  $('ans').value = '';
  $('no').textContent = `No.${i + 1}`;
  $('genre').textContent = qs[i].genre;

  const pic = $('pic');
  pic.src = `${IMAGE_PATH}${i}.jpg`;
  pic.alt = `No.${i + 1}`;
  pic.classList.remove('fade');
  void pic.offsetWidth;              // アニメーションを再始動
  pic.classList.add('fade');
}

function randomIndex() {
  return Math.floor(Math.random() * qs.length);
}

function buildGallery() {
  const gallery = $('gallery');
  qs.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'work';
    btn.title = `画伯の展覧会No.${i + 1}`;

    const img = document.createElement('img');
    img.src = `${IMAGE_PATH}${i}.jpg`;
    img.alt = btn.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    btn.appendChild(img);

    btn.addEventListener('click', () => {
      showQuestion(i);
      $('exhibit').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    gallery.appendChild(btn);
    thumbs.push(btn);
    if (cleared.has(i)) markCleared(i);
  });
}

/* ===== 回答判定 ===== */
function checkAnswer() {
  const q = qs[current];
  if ($('ans').value !== q.ans) return;

  addStars(q.genre === 'Songs' ? STARS_SONGS : STARS_DEFAULT);

  if (!cleared.has(current)) {
    cleared.add(current);
    saveCleared();
    markCleared(current);
    updateProgress();
  }

  alert('正解!');
  showQuestion(randomIndex());
}

/* ===== 開始 ===== */
function startGame() {
  $('start').style.display = 'none';
  $('main').style.display = 'block';
  toggleBgm();
  bgm.currentTime = BGM_START_TIME;
}

/* ===== 初期化 ===== */
$('ques_val').textContent = qs.length;
$('nol').textContent = Math.round(qs.length * GOAL_RATE);

buildGallery();
updateProgress();
showQuestion(randomIndex());

$('start').addEventListener('click', startGame);
$('mb').addEventListener('click', toggleBgm);
$('skip').addEventListener('click', () => showQuestion(randomIndex()));
$('ans').addEventListener('click', checkAnswer);

if (/(iPhone|iPod|Android.*Mobile)/i.test(navigator.userAgent)) {
  $('start').textContent = 'Tap to start';
}

window.addEventListener('load', () => {
  $('loading').style.display = 'none';
  $('start').style.display = 'grid';
});

'use strict';
document.addEventListener('DOMContentLoaded', () => {
 const $ = id => document.getElementById(id);
 const toast = message => {
  const node = $('toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('show'), 2600);
 };
 document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.addEventListener('click', () => {
  document.body.dataset.theme = btn.dataset.themeChoice;
  document.querySelectorAll('[data-theme-choice]').forEach(x => x.classList.toggle('active', x === btn));
  $('status').textContent = 'ТЕМА ИЗМЕНЕНА';
 }));
 const petMarkup = '<div class="char-ear left"></div><div class="char-ear right"></div><div class="char-head"></div><div class="char-brow left"></div><div class="char-brow right"></div><div class="char-eyes"><i class="char-eye"></i><i class="char-eye"></i></div><div class="char-cheek left"></div><div class="char-cheek right"></div><div class="char-whiskers left"></div><div class="char-whiskers right"></div><div class="char-muzzle"></div><div class="char-nose"></div><div class="char-mouth"></div><div class="char-body"></div><div class="char-heart">♥</div>';
 function setPet(pet) {
  const cat = pet === 'cat';
  const mascot = $('mascot');
  mascot.className = 'character ' + (cat ? 'cat3d' : 'dog3d');
  mascot.innerHTML = petMarkup;
  $('speech').textContent = cat ? 'Мяу. Кот-пилот готов к дуо.' : 'Гав! Пёс-компаньон готов к игре.';
  $('catBtn').classList.toggle('active', cat);
  $('dogBtn').classList.toggle('active', !cat);
 }
 $('catBtn').addEventListener('click', () => setPet('cat'));
 $('dogBtn').addEventListener('click', () => setPet('dog'));
 $('acceptBtn').addEventListener('click', () => {
  $('status').textContent = 'ТЫ В КОМАНДЕ 💗';
  $('speech').textContent = 'Отлично! Выбирай режим — я готов.';
  $('mascot').classList.add('celebrate');
  toast('ЛОББИ СОБРАНО. ПОЕХАЛИ?');
 });
 $('noBtn').addEventListener('click', () => {
  const b = $('noBtn');
  b.textContent = 'МОЖЕТ, ПОЗЖЕ ↺';
  b.style.transform = 'translate(' + ((Math.random()-.5)*80) + 'px,' + ((Math.random()-.5)*35) + 'px)';
  $('speech').textContent = 'Никакого давления. Буду рад, если передумаешь.';
  toast('Решение за тобой 🙂');
 });
 function solve() {
  const v = $('answer').value.toLowerCase();
  const ok = ['тиммейт','шут','смех','команд','друз','поддерж'].some(x => v.includes(x));
  $('feedback').textContent = ok ? 'Угадал(а)! Секрет открыт 💌' : 'Подсказка: хороший союзник, пара шуток или поддержка после сложного раунда.';
  if (ok) $('secret').hidden = false;
 }
 $('solveBtn').addEventListener('click', solve);
 $('answer').addEventListener('keydown', e => { if (e.key === 'Enter') solve(); });
 const compliments = ['Твой выбор персонажа сегодня подозрительно хорош. +5 к стилю.','С тобой даже лузстрик выглядит как сюжетный поворот.','Ты умеешь делать обычный вечер менее обычным.','Хороший дуо-партнёр — редкий дроп. Похоже, повезло.','Твой вайб: редкий предмет, который не хочется отдавать.'];
 $('complimentBtn').addEventListener('click', () => $('compliment').textContent = compliments[Math.floor(Math.random()*compliments.length)]);
 let selectedMode = 'DUO QUEUE';
 const modeDetails = {
  duo:['DUO QUEUE','Вечер на двоих: выбираем игру и собираем состав.'],
  chill:['VOICE LOUNGE','Без спешки: голосовой чат и свободная тема для разговора.'],
  challenge:['CHALLENGE','Три раунда, три задания. Проигравший выбирает следующий режим.'],
  mystery:['RANDOM NIGHT','Случайный выбор решит, с чего начнём.']
 };
 document.querySelectorAll('[data-mode]').forEach(card => {
  const choose = () => {
   document.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('selected', x === card));
   const detail = modeDetails[card.dataset.mode];
   selectedMode = detail[0];
   $('modeNote').textContent = 'Выбран режим: ' + detail[0] + '. ' + detail[1];
   if (card.dataset.mode === 'chill') $('playMood').value = 'Нежное виртуальное свидание 💗';
   if (card.dataset.mode === 'challenge') $('playMood').value = 'Весёлый игровой вечер 🎉';
   if (card.dataset.mode === 'mystery') {
    const games = ['PUBG','Minecraft','Roblox','Пока просто поболтаем'];
    $('playGame').value = games[Math.floor(Math.random()*games.length)];
   }
   $('speech').textContent = 'Режим выбран: ' + detail[0] + '.';
  };
  card.addEventListener('click', choose);
  const button = card.querySelector('button');
  if (button) button.addEventListener('click', e => { e.stopPropagation(); choose(); });
 });
 // Синтезируемые мелодии: никаких внешних файлов или загрузок.
 let audio = null, musicNodes = [], musicTimer = null, musicStep = 0, musicPlaying = false;
 const tunes = {
  lofi:[220,261.63,329.63,293.66,196,246.94,293.66,261.63],
  game:[261.63,329.63,392,523.25,392,329.63,440,392],
  soft:[293.66,349.23,440,392,329.63,392,493.88,440]
 };
 function stopMusic() {
  musicPlaying = false;
  clearInterval(musicTimer);
  musicNodes.forEach(n => { try { n.stop(); } catch(e) {} });
  musicNodes = [];
  $('musicBtn').textContent = '♫';
  $('musicStatus').textContent = 'Музыка остановлена. Можно выбрать другой трек.';
 }
 function playTone(freq, duration, type, volume, delay) {
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audio.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + delay + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delay + duration);
  osc.connect(gain); gain.connect(audio.destination);
  osc.start(audio.currentTime + delay); osc.stop(audio.currentTime + delay + duration + .03);
  musicNodes.push(osc);
  osc.onended = () => { musicNodes = musicNodes.filter(x => x !== osc); };
 }
 function startMusic(kind) {
  stopMusic();
  if (kind === 'off') { $('musicStatus').textContent = 'Музыка выключена.'; return; }
  try {
   const Ctx = window.AudioContext || window.webkitAudioContext;
   if (!Ctx) throw new Error('Audio unavailable');
   if (!audio) audio = new Ctx();
   if (audio.state === 'suspended') audio.resume();
   musicPlaying = true; musicStep = 0;
   const seq = tunes[kind] || tunes.lofi;
   const tick = () => {
    if (!musicPlaying) return;
    const f = seq[musicStep % seq.length];
    playTone(f, .48, 'sine', .035, 0);
    if (kind === 'game' && musicStep % 2 === 0) playTone(f/2, .38, 'triangle', .018, 0);
    if (kind === 'lofi' && musicStep % 2 === 0) playTone(f*1.5, .28, 'sine', .009, .04);
    musicStep++;
   };
   tick(); musicTimer = setInterval(tick, 520);
   $('musicBtn').textContent = 'Ⅱ';
   $('musicStatus').textContent = 'Играет: ' + $('musicTrack').selectedOptions[0].textContent + '. Нажми кнопку ♫, чтобы остановить.';
  } catch(e) {
   $('musicStatus').textContent = 'Браузер не разрешил воспроизведение. Нажми выбор музыки ещё раз.';
  }
 }
 $('musicBtn').addEventListener('click', () => {
  const panel = $('musicPanel');
  const opening = panel.hidden;
  panel.hidden = !opening;
  $('musicBtn').setAttribute('aria-expanded', String(opening));
  if (!opening && musicPlaying) stopMusic();
 });
 $('musicTrack').addEventListener('change', () => startMusic($('musicTrack').value));
 // Совместный игровой план и Telegram.
 const planText = () => {
  const when = $('playWhen').value;
  if (!when) return null;
  const date = new Date(when);
  const whenText = new Intl.DateTimeFormat('ru-RU',{dateStyle:'full',timeStyle:'short'}).format(date);
  const note = $('playNote').value.trim();
  return 'Есть предложение на вечер.\\n\\n📅 Время: ' + whenText + '\\n🎮 Игра: ' + $('playGame').value + '\\n🕹️ Режим: ' + selectedMode + '\\n🌙 Формат: ' + $('playMood').value + (note ? '\\n💬 Заметка: ' + note : '') + '\\n\\nЕсли тебе подходит — залетай.';
 };
 $('makePlanBtn').addEventListener('click', () => {
  const text = planText();
  if (!text) { $('planFeedback').textContent = 'Выбери дату и время, и я составлю приглашение 💗'; $('playWhen').focus(); return; }
  $('planPreview').textContent = text;
  $('planFeedback').textContent = 'План готов! Можешь отправить его в Telegram ✨';
  toast('ПРИГЛАШЕНИЕ СОБРАНО');
 });
 $('telegramBtn').addEventListener('click', () => {
  const text = planText();
  if (!text) { $('planFeedback').textContent = 'Сначала выбери дату и время 💗'; $('playWhen').focus(); return; }
  $('planPreview').textContent = text;
  window.open('https://t.me/share/url?url=&text=' + encodeURIComponent(text), '_blank');
  $('planFeedback').textContent = 'Telegram открылся — выбери чат и отправь сообщение ✈️';
 });
 $('openChatBtn').addEventListener('click', async () => {
  const username = $('telegramUser').value.trim().replace(/^@/,'');
  if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) {
   $('planFeedback').textContent = 'Впиши корректный Telegram username: 5–32 латинских символа, цифры или подчёркивания.';
   $('telegramUser').focus(); return;
  }
  const text = planText();
  if (text) {
   $('planPreview').textContent = text;
   try { await navigator.clipboard.writeText(text); $('planFeedback').textContent = 'Текст скопирован — вставь его в открывшийся чат.'; }
   catch(e) { $('planFeedback').textContent = 'Чат откроется. Если нужно, скопируй текст из блока приглашения.'; }
  }
  window.open('https://t.me/' + username, '_blank');
 });
});
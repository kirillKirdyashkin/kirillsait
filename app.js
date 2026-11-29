'use strict';
document.addEventListener('DOMContentLoaded', () => {
 const $ = id => document.getElementById(id);
 document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.addEventListener('click', () => {
  document.body.dataset.theme = btn.dataset.themeChoice;
  document.querySelectorAll('[data-theme-choice]').forEach(x => x.classList.toggle('active', x === btn));
 }));
 function setPet(pet) {
  const cat = pet === 'cat';
  const mascot = $('mascot');
  mascot.className = 'character ' + (cat ? 'cat3d' : 'dog3d');
  mascot.innerHTML = '<div class="char-ear left"></div><div class="char-ear right"></div><div class="char-head"></div><div class="char-face">•　•</div><div class="char-muzzle"></div><div class="char-nose"></div><div class="char-body"></div><div class="char-heart">♥</div>';
  $('speech').textContent = cat ? 'Кот-пилот на месте. Лобби ждёт.' : 'Пёс-компаньон готов. Выбирай режим.';
  $('catBtn').classList.toggle('active', cat); $('dogBtn').classList.toggle('active', !cat);
 }
 $('catBtn').addEventListener('click', () => setPet('cat'));
 $('dogBtn').addEventListener('click', () => setPet('dog'));
 $('acceptBtn').addEventListener('click', () => {
  $('status').textContent = 'САМОЕ СЧАСТЛИВОЕ ДА 💗'; $('toast').classList.add('show');
  $('speech').textContent = 'Принято. Добавляю тебя в состав.'; $('mascot').classList.add('celebrate');
  setTimeout(() => $('toast').classList.remove('show'), 3000);
 });
 function dodge() {
  const b = $('noBtn'); b.style.transform = 'translate(' + ((Math.random()-.5)*140) + 'px,' + ((Math.random()-.5)*70) + 'px)';
  b.textContent = ['Оставим слот открытым?','Решение за тобой.','Вернуться к выбору ↺'][Math.floor(Math.random()*3)];
 }
 $('noBtn').addEventListener('click', dodge); $('noBtn').addEventListener('pointerenter', dodge);
 function solve() {
  const v = $('answer').value.toLowerCase(); const ok = ['тиммейт','шут','смех','команд','друз','поддерж'].some(x => v.includes(x));
  $('feedback').textContent = ok ? 'Угадал(а)! Секрет открыт 💌' : 'Подсказка: хороший союзник, пара шуток или поддержка после сложного раунда.';
  if (ok) $('secret').hidden = false;
 }
 $('solveBtn').addEventListener('click', solve);
 $('answer').addEventListener('keydown', e => { if (e.key === 'Enter') solve(); });
 const compliments = ['Твой выбор персонажа сегодня подозрительно хорош. +5 к стилю.','С тобой даже лузстрик выглядит как сюжетный поворот.','Ты умеешь делать обычный вечер менее обычным.','Хороший дуо-партнёр — редкий дроп. Похоже, повезло.','Твой вайб: редкий предмет, который не хочется отдавать.'];
 $('complimentBtn').addEventListener('click', () => $('compliment').textContent = compliments[Math.floor(Math.random()*compliments.length)]);

 let selectedMode = 'DUO QUEUE';
 const modeDetails = {
  duo: ['DUO QUEUE', 'Вечер на двоих: выбираем игру и собираем состав.'],
  chill: ['VOICE LOUNGE', 'Без спешки: голосовой чат и свободная тема для разговора.'],
  challenge: ['CHALLENGE', 'Три раунда, три задания. Проигравший выбирает следующий режим.'],
  mystery: ['RANDOM NIGHT', 'Случайный выбор решит, с чего начнём.']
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
  };
  card.addEventListener('click', choose);
  const button = card.querySelector('button');
  if (button) button.addEventListener('click', e => { e.stopPropagation(); choose(); });
 });
 let audio = null, osc = [];
 $('musicBtn').addEventListener('click', () => {
  try {
   if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
   if (osc.length) { osc.forEach(o => { try { o.stop(); } catch(e) {} }); osc=[]; $('musicBtn').textContent='♫'; return; }
   [261.63,329.63,392].forEach((freq,i) => { const o=audio.createOscillator(), g=audio.createGain(); o.type='sine'; o.frequency.value=freq; g.gain.value=[.035,.018,.012][i]; o.connect(g); g.connect(audio.destination); o.start(); osc.push(o); });
   $('musicBtn').textContent='Ⅱ';
  } catch(e) { $('speech').textContent='Музыка недоступна в этом браузере, но я всё равно рад(а) тебе! 💗'; }
 });
 // Совместный игровой план и отправка приглашения в Telegram
 const planText = () => {
  const when = $('playWhen').value;
  if (!when) return null;
  const date = new Date(when);
  const whenText = new Intl.DateTimeFormat('ru-RU', {dateStyle:'full', timeStyle:'short'}).format(date);
  const game = $('playGame').value;
  const mood = $('playMood').value;
  const note = $('playNote').value.trim();
  return 'Есть предложение на вечер.\n\n📅 Время: ' + whenText + '\n🎮 Игра: ' + game + '\n🕹️ Режим: ' + selectedMode + '\n🌙 Формат: ' + mood + (note ? '\n💬 Заметка: ' + note : '') + '\n\nЕсли тебе подходит — залетай.';
 };
 $('makePlanBtn').addEventListener('click', () => {
  const text = planText();
  if (!text) { $('planFeedback').textContent = 'Выбери дату и время, и я составлю приглашение 💗'; $('playWhen').focus(); return; }
  $('planPreview').textContent = text;
  $('planFeedback').textContent = 'План готов! Можешь отправить его в Telegram ✨';
 });
 $('telegramBtn').addEventListener('click', () => {
  const text = planText();
  if (!text) { $('planFeedback').textContent = 'Сначала выбери дату и время 💗'; $('playWhen').focus(); return; }
  $('planPreview').textContent = text;
  const shareUrl = 'https://t.me/share/url?url=&text=' + encodeURIComponent(text);
  window.open(shareUrl, '_blank', 'noopener,noreferrer');
  $('planFeedback').textContent = 'Telegram открылся — выбери нужный чат и отправь сообщение ✈️';
 });
 $('openChatBtn').addEventListener('click', async () => {
  const username = $('telegramUser').value.trim().replace(/^@/, '');
  const text = planText();
  if (!username) {
   $('planFeedback').textContent = 'Впиши Telegram username с @, чтобы открыть нужный чат 💗';
   $('telegramUser').focus();
   return;
  }
  if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) {
   $('planFeedback').textContent = 'Проверь username: обычно это 5–32 латинских символа, цифры или подчёркивания.';
   $('telegramUser').focus();
   return;
  }
  if (text) {
   try { await navigator.clipboard.writeText(text); $('planFeedback').textContent = 'Текст плана скопирован 💌 Вставь его в открывшийся чат.'; }
   catch (e) { $('planFeedback').textContent = 'Чат откроется — при необходимости скопируй текст плана вручную.'; }
   $('planPreview').textContent = text;
  }
  window.open('https://t.me/' + username, '_blank', 'noopener,noreferrer');
 });

});
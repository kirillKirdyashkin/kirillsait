'use strict';
document.addEventListener('DOMContentLoaded', () => {
 const $ = id => document.getElementById(id);
 document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.addEventListener('click', () => {
  document.body.dataset.theme = btn.dataset.themeChoice;
  document.querySelectorAll('[data-theme-choice]').forEach(x => x.classList.toggle('active', x === btn));
 }));
 function setPet(pet) {
  const cat = pet === 'cat';
  $('mascot').textContent = cat ? '🐱' : '🐶';
  $('speech').textContent = cat ? 'Мяу! Пойдём проведём время вместе?' : 'Гав! Я приготовил для тебя самое доброе приглашение!';
  $('catBtn').classList.toggle('active', cat); $('dogBtn').classList.toggle('active', !cat);
 }
 $('catBtn').addEventListener('click', () => setPet('cat'));
 $('dogBtn').addEventListener('click', () => setPet('dog'));
 $('acceptBtn').addEventListener('click', () => {
  $('status').textContent = 'САМОЕ СЧАСТЛИВОЕ ДА 💗'; $('toast').classList.add('show');
  $('speech').textContent = 'Урааа! Я так и знал(а)! Обнимаю!'; $('mascot').textContent = '🥰';
  setTimeout(() => $('toast').classList.remove('show'), 3000);
 });
 function dodge() {
  const b = $('noBtn'); b.style.transform = 'translate(' + ((Math.random()-.5)*140) + 'px,' + ((Math.random()-.5)*70) + 'px)';
  b.textContent = ['Может, всё-таки да? 🥺','Ой, не поймать! 🙈','Подумай ещё 💗'][Math.floor(Math.random()*3)];
 }
 $('noBtn').addEventListener('click', dodge); $('noBtn').addEventListener('pointerenter', dodge);
 function solve() {
  const v = $('answer').value.toLowerCase(); const ok = ['любов','тепл','добр','забот','счаст'].some(x => v.includes(x));
  $('feedback').textContent = ok ? 'Угадал(а)! Секрет открыт 💌' : 'Подсказка: это то, чем хочется делиться с близкими.';
  if (ok) $('secret').hidden = false;
 }
 $('solveBtn').addEventListener('click', solve);
 $('answer').addEventListener('keydown', e => { if (e.key === 'Enter') solve(); });
 const compliments = ['Твоя улыбка способна сделать мой день лучше. 💗','С тобой даже обычный вечер становится особенным.','Ты — мой любимый повод отвлечься от всех дел. 🌷','Надеюсь, сегодня с тобой случится что-нибудь чудесное.','Если бы можно было подарить объятие через экран — ты бы уже получил(а) тысячу! 🧸'];
 $('complimentBtn').addEventListener('click', () => $('compliment').textContent = compliments[Math.floor(Math.random()*compliments.length)]);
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
  return 'Привет! 💗 Давай устроим наш маленький вечер!\\n\\n📅 Когда: ' + whenText + '\\n🎮 Что делаем: ' + game + '\\n🌷 Настроение: ' + mood + (note ? '\\n💌 От меня: ' + note : '') + '\\n\\nБуду очень ждать! 🥰';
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
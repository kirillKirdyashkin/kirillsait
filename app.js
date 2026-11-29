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
});
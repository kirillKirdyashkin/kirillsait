'use strict';
(() => {
  const init = () => {
    const $ = id => document.getElementById(id);
    const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
    const toast = message => {
      const el = $('toast');
      if (!el) return;
      el.textContent = message;
      el.classList.add('show');
      clearTimeout(toast.timer);
      toast.timer = setTimeout(() => el.classList.remove('show'), 3200);
    };
    const announce = (message, target = 'status') => {
      setText(target, message);
      toast(message);
    };

    let selectedMode = 'DUO QUEUE';
    let rangeShots = 5, rangeScore = 0, rangeActive = false;
    let reactionWaiting = false, reactionReady = false, reactionStartedAt = 0, reactionTimer = null;
    let dartsScore = 0, dartsLeft = 3;
    const dartOrder = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
    const modeInfo = {
      duo: ['DUO QUEUE', 'Вечер на двоих: выбираем игру и собираем состав.'],
      chill: ['VOICE LOUNGE', 'Без спешки: голосовой чат и свободная тема для разговора.'],
      challenge: ['CHALLENGE', 'Три раунда, три задания. Проигравший выбирает следующий режим.'],
      mystery: ['RANDOM NIGHT', 'Случайный выбор решит, с чего начнём.']
    };
    const petMarkup = '<div class="char-ear left"></div><div class="char-ear right"></div><div class="char-head"></div><div class="char-brow left"></div><div class="char-brow right"></div><div class="char-eyes"><i class="char-eye"></i><i class="char-eye"></i></div><div class="char-cheek left"></div><div class="char-cheek right"></div><div class="char-whiskers left"></div><div class="char-whiskers right"></div><div class="char-muzzle"></div><div class="char-nose"></div><div class="char-mouth"></div><div class="char-body"></div><div class="char-heart">♥</div>';

    const throwDart = (event) => {
      if (dartsLeft <= 0) return;
      const board = $('dartBoard');
      const rect = board.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      const radius = Math.sqrt(x*x + y*y);
      let points = 0, label = 'Мимо — 0';
      if (radius <= 0.045) { points = 50; label = 'Яблочко — 50'; }
      else if (radius <= 0.105) { points = 25; label = 'Внешний центр — 25'; }
      else if (radius <= 0.95) {
        let angle = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
        const index = Math.floor((angle + Math.PI / 20) / (Math.PI / 10)) % 20;
        const base = dartOrder[index];
        if (radius >= 0.89) { points = base * 2; label = 'Double ' + base + ' — ' + points; }
        else if (radius >= 0.57 && radius <= 0.64) { points = base * 3; label = 'Triple ' + base + ' — ' + points; }
        else { points = base; label = 'Сектор ' + base + ' — ' + points; }
      }
      dartsScore += points; dartsLeft--;
      setText('dartsScore', String(dartsScore)); setText('dartsLeft', String(dartsLeft));
      const prev = $('dartsLog');
      if (prev) prev.textContent = (prev.textContent === 'Попадания появятся здесь.' ? '' : prev.textContent + ' · ') + label;
      setText('dartsFeedback', dartsLeft ? 'Есть! Осталось дротиков: ' + dartsLeft + '.' : 'Раунд завершён! Итог: ' + dartsScore + ' очков из 180.');
      if (!dartsLeft) toast('Дартс: ' + dartsScore + ' очков!');
    };

    const selectMode = card => {
      const key = card.dataset.mode;
      const info = modeInfo[key];
      if (!info) return;
      document.querySelectorAll('[data-mode]').forEach(item => item.classList.toggle('selected', item === card));
      selectedMode = info[0];
      setText('modeNote', 'Выбран режим: ' + info[0] + '. ' + info[1]);
      if (key === 'chill' && $('playMood')) $('playMood').value = 'Спокойно поиграть и поболтать 🧸';
      if (key === 'challenge' && $('playMood')) $('playMood').value = 'Весёлый игровой вечер 🎉';
      if (key === 'mystery' && $('playGame')) {
        const games = ['PUBG', 'Minecraft', 'Roblox', 'Пока просто поболтаем'];
        $('playGame').value = games[Math.floor(Math.random() * games.length)];
      }
      setText('speech', 'Режим выбран: ' + info[0] + '.');
      toast('Выбран режим: ' + info[0]);
    };

    const selectPet = pet => {
      const cat = pet === 'cat';
      const mascot = $('mascot');
      if (mascot) {
        mascot.className = 'character ' + (cat ? 'cat3d' : 'dog3d');
        mascot.innerHTML = petMarkup;
      }
      setText('speech', cat ? 'Мяу. Кот-пилот готов к дуо.' : 'Гав! Пёс-компаньон готов к игре.');
      if ($('catBtn')) $('catBtn').classList.toggle('active', cat);
      if ($('dogBtn')) $('dogBtn').classList.toggle('active', !cat);
      toast(cat ? 'Котик выбран 🐱' : 'Собачка выбрана 🐶');
    };

    const compliments = [
      'Твой выбор персонажа сегодня подозрительно хорош. +5 к стилю.',
      'С тобой даже лузстрик выглядит как сюжетный поворот.',
      'Ты умеешь делать обычный вечер менее обычным.',
      'Хороший дуо-партнёр — редкий дроп. Похоже, повезло.',
      'Твой вайб: редкий предмет, который не хочется отдавать.'
    ];

    const makePlan = () => {
      const when = $('playWhen')?.value;
      let whenLine = '🕒 Время: договоримся отдельно';
      if (when) {
        const date = new Date(when);
        if (Number.isNaN(date.getTime())) {
          setText('planFeedback', 'Проверь дату и время.');
          return null;
        }
        whenLine = '📅 Время: ' + new Intl.DateTimeFormat('ru-RU', { dateStyle: 'full', timeStyle: 'short' }).format(date);
      }
      const note = $('playNote')?.value.trim() || '';
      return [
        'Есть идея для дружеского вечера! Без намёков — просто поиграть и классно провести время.',
        '',
        whenLine,
        '🎮 Игра: ' + ($('playGame')?.value || 'PUBG'),
        ...(($('playGame')?.value || 'PUBG') === 'PUBG' ? ['🗺️ Карта: ' + ($('playMap')?.value || 'Эрангель')] : []),
        '🕹️ Режим: ' + selectedMode,
        '🌟 Вайб: ' + ($('playMood')?.value || 'Спокойно поиграть и поболтать 🧸'),
        ...(note ? ['💬 Заметка: ' + note] : []),
        '',
        'Если тебе подходит — залетай! Будет весело 🙂'
      ].join('\n');
    };

    let audio = null, musicNodes = [], musicTimer = null, musicStep = 0, musicPlaying = false;
    const tunes = {
      lofi: [220, 261.63, 329.63, 293.66, 196, 246.94, 293.66, 261.63],
      game: [261.63, 329.63, 392, 523.25, 392, 329.63, 440, 392],
      soft: [293.66, 349.23, 440, 392, 329.63, 392, 493.88, 440]
    };
    const stopMusic = () => {
      musicPlaying = false;
      clearInterval(musicTimer);
      musicNodes.forEach(node => { try { node.stop(); } catch (_) {} });
      musicNodes = [];
      setText('musicBtn', '♫');
      setText('musicStatus', 'Музыка остановлена. Можно выбрать другой трек.');
    };
    const tone = (frequency, duration, type, volume, delay) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + delay + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delay + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(audio.currentTime + delay);
      oscillator.stop(audio.currentTime + delay + duration + 0.03);
      musicNodes.push(oscillator);
      oscillator.onended = () => { musicNodes = musicNodes.filter(node => node !== oscillator); };
    };
    const startMusic = async kind => {
      stopMusic();
      if (kind === 'off') {
        setText('musicStatus', 'Музыка выключена.');
        return;
      }
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error('AudioContext unavailable');
        if (!audio) audio = new AudioContextClass();
        if (audio.state === 'suspended') await audio.resume();
        musicPlaying = true;
        musicStep = 0;
        const sequence = tunes[kind] || tunes.lofi;
        const tick = () => {
          if (!musicPlaying) return;
          const frequency = sequence[musicStep % sequence.length];
          tone(frequency, 0.48, 'sine', 0.035, 0);
          if (kind === 'game' && musicStep % 2 === 0) tone(frequency / 2, 0.38, 'triangle', 0.018, 0);
          if (kind === 'lofi' && musicStep % 2 === 0) tone(frequency * 1.5, 0.28, 'sine', 0.009, 0.04);
          musicStep++;
        };
        tick();
        musicTimer = setInterval(tick, 520);
        setText('musicBtn', 'Ⅱ');
        setText('musicStatus', 'Играет: ' + $('musicTrack').selectedOptions[0].textContent + '. Нажми ♫, чтобы остановить.');
      } catch (_) {
        setText('musicStatus', 'Не удалось запустить звук. Проверь разрешение звука в браузере.');
      }
    };

    const copyText = async text => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (_) {}
      field.remove();
      return copied;
    };

    // One delegated click handler keeps all controls working consistently on mobile and desktop.
    document.addEventListener('click', event => {
      const clickTarget = event.target instanceof Element ? event.target : event.target?.parentElement;
      if (!clickTarget) return;
      const themeButton = clickTarget.closest('[data-theme-choice]');
      if (themeButton) {
        document.body.dataset.theme = themeButton.dataset.themeChoice;
        document.querySelectorAll('[data-theme-choice]').forEach(button => button.classList.toggle('active', button === themeButton));
        setText('status', 'ТЕМА ИЗМЕНЕНА');
        toast('Тема изменена');
        return;
      }

      const modeButton = clickTarget.closest('[data-mode]');
      if (modeButton) {
        selectMode(modeButton);
        return;
      }

      const button = clickTarget.closest('button');
      if (!button) return;
      switch (button.id) {
        case 'catBtn': selectPet('cat'); break;
        case 'dogBtn': selectPet('dog'); break;
        case 'acceptBtn':
          setText('status', 'ТЫ В КОМАНДЕ 💗');
          setText('speech', 'Отлично! Выбирай режим — будет весело!');
          $('mascot')?.classList.add('celebrate');
          $('miniModes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          toast('КЛАСС! ДРУЖЕСКИЙ ВЕЧЕР НАЧИНАЕТСЯ 🌟');
          break;
        case 'noBtn':
          button.textContent = 'МОЖЕТ, ПОЗЖЕ ↺';
          button.style.transform = 'translate(0,0)';
          setText('speech', 'Без проблем! Будем рады сыграть в другой раз.');
          toast('Решение за тобой 🙂');
          break;
        case 'solveBtn': {
          const answer = ($('answer')?.value || '').toLowerCase();
          const correct = ['тиммейт', 'шут', 'смех', 'команд', 'друз', 'поддерж'].some(word => answer.includes(word));
          setText('feedback', correct ? 'Угадал(а)! Секрет открыт 💌' : 'Подсказка: хороший союзник, пара шуток или поддержка после сложного раунда.');
          if (correct && $('secret')) $('secret').hidden = false;
          break;
        }
        case 'randomModeBtn': {
          const cards = Array.from(document.querySelectorAll('[data-mode]'));
          if (cards.length) selectMode(cards[Math.floor(Math.random() * cards.length)]);
          break;
        }
        case 'copyPlanBtn': {
          const plan = makePlan();
          if (plan) {
            setText('planPreview', plan);
            copyText(plan).then(ok => {
              setText('planFeedback', ok ? 'Текст приглашения скопирован! Можно отправить его куда угодно ✨' : 'Не получилось скопировать автоматически. Выдели текст приглашения и скопируй вручную.');
              toast(ok ? 'Приглашение скопировано 📋' : 'Выдели и скопируй текст вручную');
            });
          }
          break;
        }

        case 'reactionStartBtn': {
          clearTimeout(reactionTimer);
          reactionWaiting = true; reactionReady = false;
          const pad = $('reactionPad');
          if (pad) { pad.className = 'reaction-pad waiting'; pad.textContent = 'ЖДИ ЗЕЛЁНЫЙ…'; }
          if ($('reactionHitBtn')) $('reactionHitBtn').disabled = false;
          setText('reactionFeedback', 'Не нажимай раньше сигнала — дождись зелёного поля.');
          reactionTimer = setTimeout(() => {
            if (!reactionWaiting) return;
            reactionReady = true; reactionStartedAt = performance.now();
            if (pad) { pad.className = 'reaction-pad go'; pad.textContent = 'ЖМИ СЕЙЧАС!'; }
            setText('reactionFeedback', 'СИГНАЛ! Жми на кнопку как можно быстрее!');
          }, 1400 + Math.random() * 2600);
          break;
        }
        case 'reactionHitBtn': {
          const pad = $('reactionPad');
          if (reactionWaiting && !reactionReady) {
            clearTimeout(reactionTimer); reactionWaiting = false;
            if (pad) { pad.className = 'reaction-pad'; pad.textContent = 'ФАЛЬСТАРТ'; }
            setText('reactionFeedback', 'Слишком рано! Нажми «Старт» и попробуй ещё раз.');
            button.disabled = true;
          } else if (reactionWaiting && reactionReady) {
            const ms = Math.round(performance.now() - reactionStartedAt);
            reactionWaiting = false; reactionReady = false;
            if (pad) { pad.className = 'reaction-pad'; pad.textContent = ms + ' мс'; }
            setText('reactionFeedback', ms < 220 ? 'Молниеносно! Реакция киберспортсмена ⚡' : ms < 320 ? 'Отличная реакция! Быстрее большинства.' : ms < 450 ? 'Неплохо! Ещё немного тренировки.' : 'Есть куда ускоряться — сыграй ещё раз!');
            button.disabled = true;
          }
          break;
        }
        case 'rangeStartBtn':
        case 'rangeResetBtn': {
          rangeShots = 5; rangeScore = 0; rangeActive = button.id === 'rangeStartBtn';
          setText('rangeScore', '0'); setText('rangeShots', '5');
          setText('rangeFeedback', rangeActive ? 'Тир открыт! Выбирай кольцо мишени.' : 'Тир сброшен. Нажми «Начать», чтобы сыграть.');
          document.querySelectorAll('[data-hit]').forEach(hit => { hit.disabled = !rangeActive; });
          if (button.id === 'rangeStartBtn') toast('Тир начался! У тебя пять попыток 🎯');
          break;
        }
        case 'complimentBtn':
          setText('compliment', compliments[Math.floor(Math.random() * compliments.length)]);
          toast('Бонус обновлён ✨');
          break;
        case 'musicBtn': {
          const panel = $('musicPanel');
          if (!panel) break;
          panel.hidden = !panel.hidden;
          button.setAttribute('aria-expanded', String(!panel.hidden));
          if (panel.hidden && musicPlaying) stopMusic();
          else if (!panel.hidden) setText('musicStatus', 'Выбери трек в списке ниже.');
          break;
        }
        case 'makePlanBtn': {
          const plan = makePlan();
          if (plan) {
            setText('planPreview', plan);
            setText('planFeedback', 'План готов! Теперь можно поделиться им в Telegram ✨');
            toast('Приглашение собрано');
          }
          break;
        }
        case 'telegramBtn': {
          const plan = makePlan();
          if (plan) {
            setText('planPreview', plan);
            setText('planFeedback', 'Открываем Telegram — выбери чат и отправь сообщение ✈️');
            window.location.href = 'https://t.me/share/url?url=&text=' + encodeURIComponent(plan);
          }
          break;
        }
        case 'openChatBtn': {
          const username = ($('telegramUser')?.value || '').trim().replace(/^@/, '');
          if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) {
            setText('planFeedback', 'Введи корректный Telegram username: 5–32 латинских символа, цифры или подчёркивания.');
            $('telegramUser')?.focus();
            break;
          }
          const plan = makePlan();
          if (plan) {
            setText('planPreview', plan);
            if (navigator.clipboard?.writeText) navigator.clipboard.writeText(plan).catch(() => {});
          }
          window.location.href = 'https://t.me/' + username;
          setText('planFeedback', plan ? 'Чат открыт. Приглашение скопировано, если браузер разрешил копирование.' : 'Открываем Telegram.');
          break;
        }
      }
    });


    document.querySelectorAll('[data-hit]').forEach(hit => {
      hit.addEventListener('click', () => {
        if (!rangeActive || rangeShots <= 0) return;
        const points = Number(hit.dataset.hit);
        rangeScore += points; rangeShots--;
        setText('rangeScore', String(rangeScore)); setText('rangeShots', String(rangeShots));
        if (rangeShots === 0) {
          rangeActive = false;
          setText('rangeFeedback', 'Серия завершена! Результат: ' + rangeScore + ' очков из 250. ' + (rangeScore >= 175 ? 'Меткость профи!' : 'Ещё одна тренировка — и будет топ!'));
          document.querySelectorAll('[data-hit]').forEach(item => { item.disabled = true; });
          toast('Тир завершён: ' + rangeScore + ' очков!');
        } else {
          setText('rangeFeedback', '+' + points + ' очков! Осталось попыток: ' + rangeShots + '.');
        }
      });
    });
    document.querySelectorAll('[data-hit]').forEach(hit => { hit.disabled = true; });

    $('dartBoard')?.addEventListener('click', throwDart);
    $('dartBoard')?.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); const rect = $('dartBoard').getBoundingClientRect(); throwDart({clientX: rect.left + rect.width/2, clientY: rect.top + rect.height/2}); } });
    $('dartsResetBtn')?.addEventListener('click', () => { dartsScore = 0; dartsLeft = 3; setText('dartsScore','0'); setText('dartsLeft','3'); setText('dartsFeedback','Новый раунд! Бросай три дротика.'); setText('dartsLog','Попадания появятся здесь.'); });
    $('musicTrack')?.addEventListener('change', event => startMusic(event.target.value));
    $('answer')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') $('solveBtn')?.click();
    });
    setText('modeNote', 'Выбран режим: DUO QUEUE. Можно поменять его в любой момент.');
    setText('speech', 'Лобби открыто. Жду твоего решения.');
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
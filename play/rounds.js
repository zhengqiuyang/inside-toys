/* Short, optional games driven only by actual input. No scores leave the tab. */
(function (scope) {
  'use strict';
  const buttons = new Set([
    'mokugyo',
    'smash',
    'drum',
    'switch',
    'bell',
    'stamp',
    'punch',
    'camera',
    'rocket',
    'duck',
    'pen',
    'lucky',
    'toaster',
    'jack',
    'seesaw',
    'popcorn',
    'doorstop',
    'whack',
    'typewriter',
    'stapler',
    'chatter',
    'pump',
    'ufo',
    'bunny',
    'maraca',
    'triangle',
    'castanet',
    'bolang',
    'kalimba',
    'hihat',
    'gong',
    'flexatone',
    'shooter',
    'skate',
    'pinball',
    'soda',
    'frog',
    'dino',
    'magnet',
    'piano',
    'pencil',
    'seal',
    'turtle',
    'woodpecker',
    'monkey',
    'stress',
    'ruler',
    'clicker',
    'domino',
    'kendama',
    'flytrap',
    'cherry',
    'egg',
    'bottle',
    'ringtoss',
    'tablefootball',
    'cupstack',
    'quoit',
    'windchime',
  ]);
  scope.InsideRounds = function ({ $, t, icon, stopLoop }) {
    let panel, timer, game, state, start, taps;
    const names = () => [
      t('等绿灯', 'React'),
      t('心算三秒', 'Guess 3 s'),
      t('五秒连敲', '5 s sprint'),
    ];
    const focus = () => $('#model').focus({ preventScroll: true });
    function clear() {
      clearTimeout(timer);
      game = null;
      state = '';
      panel.dataset.state = '';
    }
    function close() {
      clear();
      panel.innerHTML =
        '<button id="roundOpen"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="14" r="8"/><path d="M9 2h6M12 2v4m5 2 3-3m-8 5v5l3 1"/></svg>' +
        t('玩一局', 'Play a round') +
        '</button>';
      $('#roundOpen').onclick = menu;
    }
    function exitButton() {
      const exit = document.createElement('button');
      exit.id = 'roundExit';
      exit.setAttribute('aria-label', t('结束小游戏', 'End round'));
      exit.innerHTML = icon('close', 17);
      exit.onclick = () => {
        close();
        focus();
      };
      panel.append(exit);
    }
    function menu() {
      clear();
      stopLoop();
      state = panel.dataset.state = 'menu';
      panel.replaceChildren();
      names().forEach((name, i) => {
        const b = document.createElement('button');
        b.textContent = name;
        b.dataset.game = i;
        b.onclick = () => startRound(i);
        panel.append(b);
      });
      exitButton();
      panel.firstElementChild.focus({ preventScroll: true });
    }
    function say(phase, message) {
      state = panel.dataset.state = phase;
      $('#score').textContent = message;
    }
    function startRound(kind) {
      clear();
      game = kind;
      taps = 0;
      panel.innerHTML =
        '<button id="changeRound"></button><strong id="score" role="status"></strong>';
      $('#changeRound').textContent = names()[game];
      $('#changeRound').onclick = menu;
      exitButton();
      focus();
      if (game === 0) {
        say('wait', t('先别按…', 'Wait…'));
        timer = setTimeout(
          () => {
            say('go', t('现在按！', 'Tap now!'));
            start = performance.now();
          },
          1200 + Math.random() * 2350
        );
      } else say('ready', t('敲一下开始', 'Tap to start'));
    }
    function end(result) {
      clearTimeout(timer);
      say('end', result);
      const again = document.createElement('button');
      again.id = 'roundAgain';
      again.textContent = t('再来', 'Retry');
      again.onclick = () => startRound(game);
      $('#roundExit').before(again);
    }
    function finishSprint() {
      end(t(taps + ' 下', taps + ' taps'));
    }
    function hit() {
      const now = performance.now();
      if (state === 'wait') return end(t('抢跑了', 'Too soon'));
      if (state === 'go') return end(Math.round(now - start) + ' ms');
      if (state === 'ready') {
        start = now;
        if (game === 1) {
          say('count', t('三秒后再敲', 'Tap after 3 s'));
          timer = setTimeout(() => end(t('超时了', 'Time’s up')), 15000);
          return;
        }
        timer = setTimeout(finishSprint, 5000);
      } else if (state !== 'count') return;
      if (game === 1) {
        const d = now - start;
        const error = Math.round(Math.abs(d - 3000));
        end(
          error === 0
            ? t('正好三秒', 'Exactly 3 s')
            : t(d < 3000 ? '早了 ' : '晚了 ', '') +
                error +
                ' ms' +
                t('', d < 3000 ? ' early' : ' late')
        );
      } else if (now - start >= 5000) finishSprint();
      else {
        taps++;
        say('count', t(taps + ' 下', taps + ' taps'));
      }
    }
    function bind() {
      panel = document.createElement('div');
      panel.id = 'rounds';
      panel.hidden = true;
      $('.stage').append(panel);
      close();
    }
    function sync(item, play, offline) {
      close();
      panel.hidden = !play || offline || !buttons.has(item.id);
    }
    function cancel() {
      if (state) close();
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancel();
    });
    return {
      bind,
      sync,
      hit,
      cancel,
      escape(e) {
        if (e.key !== 'Escape' || !state) return false;
        close();
        focus();
        return true;
      },
    };
  };
  scope.InsideRounds.supports = (id) => buttons.has(id);
})(window);

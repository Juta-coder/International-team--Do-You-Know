/* =====================================================================
   THAI WAH GLOBAL — THIS OR THAT!   game engine
   Content lives in questions.js; this file never needs editing to
   change questions.
   ===================================================================== */
(function () {
  'use strict';

  const QUESTIONS = window.THIS_OR_THAT_QUESTIONS || [];
  const CONFIG = Object.assign({ gameId: 'twg-this-or-that', locale: 'en', orLabel: 'OR' }, window.THIS_OR_THAT_CONFIG || {});
  const TOTAL = QUESTIONS.length;
  const STORE_KEY = 'twg-this-or-that:' + CONFIG.gameId;
  const Art = window.TWArt, FX = window.FX, Sound = window.TWSound;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** Text may be a string or { en: '...', th: '...' } for future languages. */
  const tx = v => {
    if (v == null) return '';
    if (typeof v === 'object') return v[CONFIG.locale] ?? v.en ?? Object.values(v)[0] ?? '';
    return String(v);
  };
  /** All configured languages of a text, in display order (for bilingual questions). */
  const LANGS = CONFIG.languages || [CONFIG.locale];
  const lines = v => (v && typeof v === 'object')
    ? LANGS.map(l => ({ l, t: v[l] })).filter(x => x.t)
    : (v ? [{ l: CONFIG.locale, t: String(v) }] : []);
  const plain = v => lines(v).map(x => x.t).join(' / ');
  const linesHTML = (v, cls, altCls) => lines(v).map((x, i) =>
    `<span class="${i ? altCls : cls}" lang="${esc(x.l)}">${esc(x.t)}</span>`).join('');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches;
  const CHECK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 17l6 6L25 10"/></svg>';
  const CROSS = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 10l12 12M22 10L10 22"/></svg>';
  /* Choices: `choices: [...]` (2–4, lettered A–D) — or the older choiceA / choiceB. */
  const LETTERS = ['A', 'B', 'C', 'D'];
  const choicesOf = q => {
    if (!q._choices) {
      const list = Array.isArray(q.choices) ? q.choices : [q.choiceA, q.choiceB].filter(Boolean);
      q._choices = list.slice(0, LETTERS.length).map((c, i) => Object.assign({}, c, { letter: LETTERS[i] }));
    }
    return q._choices;
  };
  const choiceOf = (q, L) => choicesOf(q).find(c => c.letter === L) || null;
  /** Correct letters: `answer` may be one letter or a list (several choices are right). */
  const answersOf = q => (Array.isArray(q.answer) ? q.answer : (q.answer ? [q.answer] : [])).filter(L => choiceOf(q, L));
  /** A question with an answer is a quiz question: picks lock and the answer is revealed. */
  const isQuiz = q => answersOf(q).length > 0;
  /** Several correct answers = "pick N" question: the player must pick all of them, and only them. */
  const needOf = q => Math.max(1, answersOf(q).length);
  const isMulti = q => needOf(q) > 1;
  /** The player's picks for a question, always as a list (a pick-N answer is stored as ['A', 'B']). */
  const picksOf = q => { const a = state.answers[q.id]; return Array.isArray(a) ? a : (a ? [a] : []); };
  const isRight = q => {
    if (!isQuiz(q)) return false;
    const p = picksOf(q), r = answersOf(q);
    return isMulti(q) ? (p.length === r.length && r.every(L => p.includes(L))) : r.includes(p[0]);
  };
  const answerText = q => answersOf(q).map(L => `${L}: ${tx(choiceOf(q, L).text)}`).join(' and ');
  const REACTIONS = {
    A: ['Team A vibes: ON! ✨', 'Great pick! 🎉', 'Love that energy! 💚', 'Nice one! 🙌'],
    B: ['Team B vibes: ON! ✨', 'Bold move! 🔥', 'Good call! ❤️', 'Nice one! 🙌']
  };

  if (new URLSearchParams(location.search).has('reset')) {
    try { sessionStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  }

  /* ---------------- State ---------------- */
  const state = loadState();
  let current = 0;          // index of the question on screen
  let reviewReturn = false; // editing one answer from the summary
  let busy = false;         // slide transition running
  let pending = { id: null, picks: [] };   // picks so far on a pick-N question (saved once complete)
  const pendingOf = q => (pending.id === q.id ? pending.picks : []);
  let submitting = false;

  function loadState() {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE_KEY));
      if (s && s.answers && typeof s.answers === 'object') return s;
    } catch (e) { /* ignore */ }
    return {
      answers: {}, submitted: false, submittedAt: null, mode: null,
      sessionToken: (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2))
    };
  }
  function save() { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  const answerOf = i => state.answers[QUESTIONS[i].id] || null;
  const answeredCount = () => QUESTIONS.filter(q => state.answers[q.id]).length;
  const firstUnanswered = () => QUESTIONS.findIndex(q => !state.answers[q.id]);

  /* ---------------- Elements ---------------- */
  const el = {
    screens: { welcome: $('#screen-welcome'), game: $('#screen-game'), summary: $('#screen-summary'), thanks: $('#screen-thanks') },
    stage: $('#stage'), qNum: $('#qNum'), qTotal: $('#qTotal'), reaction: $('#reaction'),
    bar: $('#progressBar'), fill: $('#progressFill'), pct: $('#progressPct'), steps: $('#steps'),
    back: $('#backBtn'), next: $('#nextBtn'), hint: $('#navHint'), sound: $('#soundBtn'), home: $('#homeBtn'),
    mix: $('#mix'), miniGrid: $('#miniGrid'), miniSub: $('#miniSub'), doneBadge: $('#doneBadge'),
    review: $('#reviewBtn'), submit: $('#submitBtn'), submitMsg: $('#submitMsg'),
    protoNote: $('#protoNote'), live: $('#live'), play: $('#playBtn')
  };

  function announce(msg) { el.live.textContent = ''; setTimeout(() => { el.live.textContent = msg; }, 30); }

  function showScreen(name, focusSel) {
    Object.entries(el.screens).forEach(([key, node]) => {
      const on = key === name;
      node.hidden = !on;
      node.classList.toggle('is-active', on);
    });
    document.body.dataset.screen = name;
    window.scrollTo(0, 0);
    if (focusSel) {
      const f = $(focusSel);
      if (f) requestAnimationFrame(() => f.focus({ preventScroll: true }));
    }
  }

  /* ---------------- Static art & stage ---------------- */
  function skyline() {
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const layer = (fill, minH, maxH, winOpacity) => {
      let x = 0, s = '';
      while (x < 1440) {
        const w = 50 + Math.round(rnd() * 70), h = minH + Math.round(rnd() * (maxH - minH));
        s += `<rect x="${x}" y="${240 - h}" width="${w - 6}" height="${h}" fill="${fill}"/>`;
        for (let wy = 240 - h + 14; wy < 226; wy += 22) {
          for (let wx = x + 10; wx < x + w - 18; wx += 16) {
            if (rnd() > 0.72) s += `<rect x="${wx}" y="${wy}" width="7" height="9" rx="1" fill="#FFE29A" opacity="${winOpacity}"/>`;
          }
        }
        x += w;
      }
      return s;
    };
    return `<svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice">${layer('#2E1782', 90, 220, 0.25)}${layer('#221066', 40, 140, 0.4)}</svg>`;
  }

  /** Link for the scan-to-play QR. 'auto' = this page's own address — but only on a
      real website (e.g. GitHub Pages), not inside a sandboxed preview or a local file. */
  function playLink() {
    const v = String(CONFIG.playUrl || '').trim();
    if (!v) return '';
    if (v !== 'auto') return v;
    const { protocol, hostname } = window.location;
    if (!/^https?:$/.test(protocol)) return '';
    if (/claude|anthropic|usercontent/i.test(hostname)) return '';
    return window.location.origin + window.location.pathname.replace(/index\.html$/, '');
  }

  function mountArt() {
    $('#heroArt').innerHTML = Art.hero();
    $$('[data-art]').forEach(node => { node.innerHTML = Art[node.dataset.art](); });
    $$('[data-total]').forEach(node => { node.textContent = TOTAL; });
    const scan = $('#scanCard');
    const url = playLink();
    if (scan && url && window.TWQR) {
      try {
        $('#scanQr').innerHTML = window.TWQR.svg(url, { label: 'QR code: scan to play on your phone' });
        scan.title = url;
        scan.hidden = false;
      } catch (e) { console.warn('QR code not shown:', e); }
    }
    const counts = QUESTIONS.map(q => choicesOf(q).length);
    const lo = Math.min(...counts), hi = Math.max(...counts);
    $$('[data-choices]').forEach(node => { node.textContent = lo === hi ? lo : `${lo}–${hi}`; });
    const stats = $('.stats');
    if (stats) stats.setAttribute('aria-label', `${TOTAL} Questions. ${lo === hi ? lo : lo + ' to ' + hi} Choices. Endless Perspectives.`);
    el.qTotal.textContent = '/ ' + pad(TOTAL);
    el.steps.innerHTML = QUESTIONS.map((_, i) => `<li>${i + 1}</li>`).join('');
    $('#skyline').innerHTML = skyline();

    const colors = ['#FFE066', '#FF5FD2', '#5FE8FF', '#4BE37E', '#FF7676', '#FFB547'];
    const bits = [];
    for (let i = 0; i < 26; i++) {
      const x = (i * 37.3) % 100, y = (i * 23.7) % 70, kind = i % 3;
      const size = kind === 0 ? 3 + (i % 3) : kind === 1 ? 12 + (i % 4) * 3 : 8;
      const cls = kind === 0 ? 's-dot' : kind === 1 ? 's-spark' : 's-conf';
      bits.push(`<span class="shape ${cls}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${size}px;height:${kind === 2 ? size * 1.8 : size}px;--c:${colors[i % colors.length]};--rot:${(i * 47) % 180}deg;--d:${2 + (i % 5) * 0.7}s;animation-delay:-${(i * 0.37).toFixed(2)}s"></span>`);
    }
    $('#bgShapes').innerHTML = bits.join('');

    const syncSvgMotion = () => $$('svg').forEach(svg => {
      if (!svg.pauseAnimations) return;
      if (reduced()) svg.pauseAnimations(); else svg.unpauseAnimations();
    });
    syncSvgMotion();
    if (motion.addEventListener) motion.addEventListener('change', syncSvgMotion);
  }

  function syncSoundBtn() {
    const on = Sound.isOn();
    el.sound.setAttribute('aria-pressed', String(on));
    el.sound.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects off');
  }

  /* ---------------- Welcome ---------------- */
  function updatePlayLabel() {
    $('.lbl', el.play).textContent = state.submitted ? 'SEE MY CHOICES' : (answeredCount() > 0 ? 'CONTINUE' : "LET'S PLAY!");
  }

  function startGame() {
    Sound.whoosh();
    if (state.submitted) { goSummary(false); return; }
    const fu = firstUnanswered();
    if (fu === -1) { goSummary(false); return; }
    current = fu;
    reviewReturn = false;
    showScreen('game');
    renderQuestion('none');
  }

  function goHome() {
    reviewReturn = false;
    updatePlayLabel();
    showScreen('welcome', '#welcomeTitle');
  }

  /** From the thank-you screen: answers are already submitted, so clear the
      round and go home — the next player (e.g. on a shared TV) starts fresh. */
  function newRound(playNow) {
    const fresh = {
      answers: {}, submitted: false, submittedAt: null, mode: null,
      sessionToken: (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2))
    };
    Object.keys(state).forEach(k => delete state[k]);
    Object.assign(state, fresh);
    save();
    current = 0;
    window.scrollTo(0, 0);
    if (playNow === true) { startGame(); return; }   // PLAY AGAIN: straight to question 1
    Sound.whoosh();
    goHome();
  }

  /* ---------------- Question (one reusable component) ---------------- */
  function choiceHTML(c, role) {
    const letter = c.letter, side = letter.toLowerCase();
    const text = tx(c.text), sub = tx(c.sub);
    const long = text.length > 34 ? ' is-long' : '';
    return `<button type="button" class="choice choice--${side}${long}" role="${role || 'radio'}" aria-checked="false" data-choice="${letter}" aria-label="Choice ${letter}: ${esc(text)}${sub ? '. ' + esc(sub) : ''}">
        <span class="choice-letter" aria-hidden="true">${letter}</span>
        <span class="choice-check" aria-hidden="true"><span class="ck">${CHECK}</span><span class="cx">${CROSS}</span></span>
        <span class="choice-verdict" aria-hidden="true"></span>
        <span class="choice-illu" aria-hidden="true">${Art.illustration(c.illustration, side)}</span>
        <span class="choice-body">
          <span class="choice-text">${esc(text)}</span>
          ${sub ? `<span class="choice-sub">${esc(sub)}</span>` : ''}
        </span>
      </button>`;
  }

  function questionHTML(q) {
    const desc = linesHTML(q.description, 'q-desc-line', 'q-desc-line');
    const cs = choicesOf(q), n = cs.length;
    const need = needOf(q), multi = need > 1, role = multi ? 'checkbox' : 'radio';
    return `<div class="q-head">
        <h2 class="q-title" id="qText" tabindex="-1">
          <span class="q-cat">${esc(tx(q.category))}</span>
          ${linesHTML(q.question, 'q-text', 'q-text q-alt')}
        </h2>
        ${desc ? `<p class="q-desc">${desc}</p>` : ''}
        ${multi ? `<p class="q-pick" id="qPick">👉 Pick ${need} answers · <span lang="th">เลือก ${need} ข้อ</span></p>` : ''}
      </div>
      <div class="choices choices--n${n}${multi ? ' choices--multi' : ''} instant" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="qText${multi ? ' qPick' : ''}">
        ${n === 2
          ? `${choiceHTML(cs[0], role)}<div class="or" aria-hidden="true"><span>${esc(tx(CONFIG.orLabel))}</span></div>${choiceHTML(cs[1], role)}`
          : cs.map(c => choiceHTML(c, role)).join('')}
      </div>
      <div class="reveal" id="reveal" hidden></div>`;
  }

  function renderReveal(animate) {
    const q = QUESTIONS[current];
    const box = $('#reveal', el.stage);
    if (!box) return;
    const ans = answerOf(current);
    if (!isQuiz(q) || !ans) { box.hidden = true; return; }
    const correct = answersOf(q);
    const right = isRight(q);
    const multi = correct.length > 1;
    const answers = correct.map(L => {
      const c = choiceOf(q, L), sub = tx(c.sub);
      return `<span class="reveal-ans"><b>${L} · ${esc(tx(c.text))}</b>${sub ? ` <span lang="th">(${esc(sub)})</span>` : ''}</span>`;
    }).join('');
    const both = !multi ? ''
      : right
        ? `<p class="reveal-multi">${correct.length === 2 ? 'You got both!' : `You got all ${correct.length}!`} · <span lang="th">เลือกถูกครบทั้ง ${correct.length} ข้อ!</span></p>`
        : `<p class="reveal-multi reveal-multi--no">You needed both ${correct.join(' and ')}. · <span lang="th">ต้องเลือก ${correct.join(' และ ')} ให้ครบทั้ง ${correct.length} ข้อ</span></p>`;
    const fact = linesHTML(q.funFact, 'reveal-fact', 'reveal-fact reveal-fact-alt');
    box.className = 'reveal ' + (right ? 'reveal--right' : 'reveal--wrong') + (animate ? ' reveal--in' : '');
    box.innerHTML = `
      <span class="reveal-icon" aria-hidden="true">${right ? '🎉' : '💡'}</span>
      <div class="reveal-body">
        <p class="reveal-title">${right ? 'Correct!' : 'Not quite!'} <span lang="th">${right ? 'ถูกต้อง!' : 'ยังไม่ใช่นะ'}</span></p>
        <p class="reveal-answer">${multi ? 'Answers' : 'Answer'} · <span lang="th">เฉลย</span>: ${answers}</p>
        ${both}
        ${fact ? `<p class="reveal-fact-label">FUN FACT</p>${fact}` : ''}
      </div>`;
    box.hidden = false;
    if (animate) {
      setTimeout(() => {
        const r = box.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 90) window.scrollBy({ top: r.bottom - window.innerHeight + 110, behavior: reduced() ? 'auto' : 'smooth' });
      }, 350);
    }
  }

  function renderQuestion(dir) {
    hideReaction();
    const paint = () => {
      pending = { id: null, picks: [] };
      el.stage.innerHTML = questionHTML(QUESTIONS[current]);
      bindChoices();
      applySelection();
      renderReveal(false);
      updateChrome(dir !== 'none');
    };
    const focusHeading = () => { const h = $('#qText'); if (h) h.focus({ preventScroll: true }); };

    if (dir === 'none' || reduced()) {
      paint();
      focusHeading();
      window.scrollTo(0, 0);
      return;
    }
    busy = true;
    el.stage.classList.add(dir === 'next' ? 'out-left' : 'out-right');
    setTimeout(() => {
      el.stage.classList.remove('out-left', 'out-right');
      paint();
      window.scrollTo(0, 0);
      el.stage.classList.add(dir === 'next' ? 'in-right' : 'in-left');
      focusHeading();
      setTimeout(() => { el.stage.classList.remove('in-right', 'in-left'); busy = false; }, 430);
    }, 180);
  }

  function bindChoices() {
    const group = $('.choices', el.stage);
    const btns = $$('.choice', group);
    btns.forEach(btn => btn.addEventListener('click', () => select(btn.dataset.choice)));
    // Arrow keys move between choices; Enter / Space picks (a quiz pick locks, so arrows don't pick).
    group.addEventListener('keydown', e => {
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const i = Math.max(0, btns.indexOf(document.activeElement));
      btns[(i + step + btns.length) % btns.length].focus();
    });
  }

  function applySelection() {
    const group = $('.choices', el.stage);
    if (!group) return;
    const q = QUESTIONS[current];
    const done = !!answerOf(current);
    const picks = done ? picksOf(q) : pendingOf(q);
    const revealed = isQuiz(q) && done;
    const rightSet = answersOf(q);
    group.classList.toggle('has-choice', isMulti(q) ? revealed : done);
    group.classList.toggle('is-revealed', revealed);
    $$('.choice', group).forEach(btn => {
      const L = btn.dataset.choice;
      const on = picks.includes(L);
      const correct = revealed && rightSet.includes(L);
      const wrong = revealed && on && !correct;
      btn.classList.toggle('is-selected', on);
      btn.classList.toggle('is-correct', correct);
      btn.classList.toggle('is-wrong', wrong);
      btn.setAttribute('aria-checked', String(on));
      btn.setAttribute('aria-disabled', String(revealed));
      $('.choice-verdict', btn).textContent = correct
        ? (on ? '✓ CORRECT!' : '✓ ANSWER')
        : (wrong ? 'YOUR PICK' : '');
    });
  }

  function showReaction(text) {
    el.reaction.textContent = text;
    el.reaction.classList.remove('show');
    void el.reaction.offsetWidth;
    el.reaction.classList.add('show');
  }
  function hideReaction() { el.reaction.classList.remove('show'); }

  function select(letter) {
    if (busy || state.submitted) return;
    const q = QUESTIONS[current];
    if (isQuiz(q) && state.answers[q.id]) return;   // quiz answers lock once revealed
    const group = $('.choices', el.stage);
    const btn = $(`.choice[data-choice="${letter}"]`, group);
    if (!btn) return;
    group.classList.remove('instant');

    if (isMulti(q)) {   // pick-N: tap to toggle; the answer locks when N are picked
      if (pending.id !== q.id) pending = { id: q.id, picks: [] };
      const p = pending.picks, k = p.indexOf(letter), need = needOf(q);
      if (k >= 0) p.splice(k, 1); else p.push(letter);
      if (p.length < need) {
        applySelection();
        updateChrome(false);
        if (k < 0) Sound.pop('A');
        announce(`${k >= 0 ? 'Removed' : 'Picked'} ${letter}. ${need - p.length} more to pick.`);
        return;
      }
      state.answers[q.id] = p.slice().sort();
      pending = { id: null, picks: [] };
      save();
      applySelection();
      renderReveal(true);
      updateChrome(false);
      quizFeedback(q, btn);
      return;
    }

    const changed = state.answers[q.id] !== letter;
    state.answers[q.id] = letter;
    save();
    group.classList.remove('instant');
    applySelection();
    renderReveal(true);
    updateChrome(false);

    const c = choiceOf(q, letter);
    if (isQuiz(q)) { quizFeedback(q, btn); return; }
    if (changed) {
      Sound.pop(letter === 'A' ? 'A' : 'B');
      const r = btn.getBoundingClientRect();
      const colors = {
        A: ['#4BE37E', '#19AE4C', '#FFE066', '#FFFFFF', '#5FE8FF'],
        B: ['#FF7676', '#EC3341', '#FFE066', '#FFFFFF', '#FF5FD2'],
        C: ['#6CC4FF', '#2F7BEA', '#FFE066', '#FFFFFF', '#5FE8FF'],
        D: ['#FFB547', '#FF6B1A', '#FFE066', '#FFFFFF', '#FF5FD2']
      }[letter];
      FX.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 46, speed: 9, life: 75, gravity: 0.2, colors, shapes: ['rect', 'circle', 'star'] });
      const list = REACTIONS[letter] || REACTIONS.A;
      showReaction(tx(c.reaction) || list[current % list.length]);
    }
    announce(`You picked ${letter}: ${tx(c.text)}. ${current === TOTAL - 1 ? 'Press Finish to see your choices.' : 'Press Next to continue.'}`);
  }

  /** Sound, confetti and pop-up once a quiz answer is locked in. */
  function quizFeedback(q, btn) {
    const right = isRight(q);
    if (right) {
      Sound.correct();
      const r = btn.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 70, speed: 10, life: 85, gravity: 0.2, shapes: ['rect', 'circle', 'star'] });
    } else {
      Sound.wrong();
    }
    showReaction(right ? 'Correct! 🎉' : 'Nice try! 💪');
    announce(`${right ? 'Correct!' : 'Not quite.'} The answer is ${answerText(q)}. ${plain(q.funFact)} ${current === TOTAL - 1 ? 'Press Finish to see your score.' : 'Press Next to continue.'}`);
  }

  /* ---------------- Header, progress, nav ---------------- */
  function updateChrome(bumpCounter) {
    el.qNum.textContent = pad(current + 1);
    if (bumpCounter) { el.qNum.classList.remove('bump'); void el.qNum.offsetWidth; el.qNum.classList.add('bump'); }

    const done = answeredCount();
    const pct = TOTAL ? Math.round((done / TOTAL) * 100) : 0;
    el.fill.style.width = pct + '%';
    el.pct.textContent = pct + '%';
    el.bar.setAttribute('aria-valuenow', String(pct));
    el.bar.setAttribute('aria-valuetext', `Question ${current + 1} of ${TOTAL}. ${done} answered.`);

    $$('li', el.steps).forEach((li, i) => {
      const isCur = i === current, isDone = !!answerOf(i);
      const wrong = isDone && isQuiz(QUESTIONS[i]) && !isRight(QUESTIONS[i]);
      li.className = isCur ? 'is-current' : (isDone ? (wrong ? 'is-done is-wrong' : 'is-done') : '');
      li.innerHTML = !isCur && isDone ? (wrong ? CROSS : CHECK) : String(i + 1);
    });

    const q = QUESTIONS[current];
    const ans = answerOf(current);
    const last = current === TOTAL - 1;
    el.next.disabled = !ans;
    $('.lbl', el.next).textContent = reviewReturn ? (isQuiz(q) ? 'DONE' : 'SAVE') : (last ? 'FINISH' : 'NEXT');
    $('.lbl', el.back).textContent = reviewReturn ? 'SUMMARY' : (current === 0 ? 'HOME' : 'BACK');
    el.hint.textContent = !ans ? (isMulti(q) ? `Pick ${needOf(q)} answers — ${pendingOf(q).length}/${needOf(q)} picked` : 'Pick an answer to continue')
      : isQuiz(q) ? (isRight(q) ? 'Correct! Tap NEXT when ready.' : 'Now you know! Tap NEXT when ready.')
      : (last ? 'Last one — ready to finish!' : 'Great pick! Tap NEXT when ready.');
    el.hint.classList.toggle('ok', !!ans);
  }

  function goNext() {
    if (busy || !answerOf(current)) return;
    if (reviewReturn) { reviewReturn = false; goSummary(false); return; }
    if (current < TOTAL - 1) { Sound.whoosh(); current++; renderQuestion('next'); return; }
    const fu = firstUnanswered();
    if (fu !== -1) { current = fu; renderQuestion('prev'); announce('One question still needs an answer.'); return; }
    goSummary(true);
  }

  function goBack() {
    if (busy) return;
    if (reviewReturn) { reviewReturn = false; goSummary(false); return; }
    if (current > 0) { Sound.whoosh(); current--; renderQuestion('prev'); }
    else goHome();
  }

  /* ---------------- Summary ---------------- */
  function miniHTML(q, i) {
    const picks = picksOf(q);
    const L = picks[0];
    const c = (L && choiceOf(q, L)) || {};
    const side = L ? L.toLowerCase() : 'a';
    const pickText = picks.map(x => tx(choiceOf(q, x).text)).join(' + ');
    const locked = state.submitted;
    const quiz = isQuiz(q) && L;
    const right = quiz && isRight(q);
    const verdict = quiz
      ? (right ? '<span class="mini-verdict ok">✓ CORRECT</span>' : `<span class="mini-verdict no">✗ Answer: ${esc(answerText(q).replace(/: /g, ' · '))}</span>`)
      : '';
    const label = `Question ${pad(i + 1)}, ${tx(q.category)}: ${plain(q.question)}. Your choice: ${L ? picks.join(' and ') + ', ' + pickText : 'not answered'}.`
      + (quiz ? (right ? ' Correct.' : ` Not correct. The answer is ${answerText(q)}.`) : '')
      + (locked ? '' : (quiz ? ' Activate to see the question again.' : ' Activate to change.'));
    return `<li style="--i:${i}">
      <button type="button" class="mini ${L ? 'mini--' + side : ''} ${quiz ? (right ? 'mini--right' : 'mini--wrong') : ''}" data-idx="${i}" ${locked ? 'disabled' : ''} aria-label="${esc(label)}">
        <span class="mini-top"><span class="mini-num">Q${pad(i + 1)}</span><span class="mini-cat">${esc(tx(q.category))}</span></span>
        <span class="mini-q">${linesHTML(q.question, 'mini-q-line', 'mini-q-line mini-q-alt')}</span>
        ${L
          ? `<span class="mini-pick"><span class="mini-illu">${Art.illustration(c.illustration, side)}</span><span class="mini-text">${esc(pickText)}</span></span>`
          : `<span class="mini-pick"><span class="mini-empty">Not answered yet</span></span>`}
        ${verdict}
        ${locked ? '' : `<span class="mini-edit" aria-hidden="true">${quiz ? '👀 VIEW' : '✎ CHANGE'}</span>`}
      </button>
    </li>`;
  }

  function renderSummary() {
    el.doneBadge.textContent = `${answeredCount()}/${TOTAL} COMPLETED`;
    const a = QUESTIONS.filter(q => state.answers[q.id] === 'A').length;
    const b = QUESTIONS.filter(q => state.answers[q.id] === 'B').length;
    const caption = a === b ? 'Perfectly balanced — a true bridge-builder!' : a > b ? 'You lean toward the A side!' : 'You lean toward the B side!';
    const quizQs = QUESTIONS.filter(isQuiz);
    el.miniSub.dataset.quiz = quizQs.length ? '1' : '';
    if (quizQs.length) {
      const score = quizQs.filter(isRight).length, n = quizQs.length, r = score / n;
      const cap = r === 1 ? ['Perfect score! You really know our global team! 🌏', 'เต็ม! คุณรู้จักทีมไทยวาทั่วโลกจริง ๆ']
        : r >= 0.75 ? ['Amazing! You know Thai Wah around the world!', 'เยี่ยมมาก! คุณรู้จักไทยวาทั่วโลกดีมาก']
        : r >= 0.5 ? ['Nice work — you’re getting to know our global team!', 'เก่งมาก! รู้จักทีมไทยวาทั่วโลกมากขึ้นแล้ว']
        : ['Every answer is a new discovery — now you know more!', 'ทุกคำตอบคือการค้นพบใหม่ ตอนนี้คุณรู้มากขึ้นแล้ว!'];
      el.mix.innerHTML = `
        <div class="score">
          <span class="score-label">YOUR SCORE · <span lang="th">คะแนนของคุณ</span></span>
          <span class="score-num">${score}<small>/${n}</small></span>
          <div class="score-dots" aria-hidden="true">${quizQs.map(q => `<i class="${isRight(q) ? 'ok' : 'no'}">${isRight(q) ? CHECK : CROSS}</i>`).join('')}</div>
          <p class="mix-caption">${cap[0]}<span lang="th" class="score-th">${cap[1]}</span></p>
        </div>`;
    } else el.mix.innerHTML = `
      <div class="mix-head"><span>YOUR MIX</span><span>${a} × A · ${b} × B</span></div>
      <div class="mix-bar" role="img" aria-label="${a} answers A and ${b} answers B"><span class="mix-a" style="width:0"></span><span class="mix-b" style="width:0"></span></div>
      <p class="mix-caption">${caption}</p>`;
    if (!quizQs.length) requestAnimationFrame(() => requestAnimationFrame(() => {
      $('.mix-a', el.mix).style.width = (TOTAL ? (a / TOTAL) * 100 : 0) + '%';
      $('.mix-b', el.mix).style.width = (TOTAL ? (b / TOTAL) * 100 : 0) + '%';
    }));
    el.miniGrid.innerHTML = QUESTIONS.map(miniHTML).join('');
    el.miniSub.textContent = state.submitted ? 'Your answers are submitted for this session.'
      : quizQs.length ? 'Tap any card to see the question again.' : 'Tap any card to change your answer.';
    setSubmitUI(state.submitted ? 'done' : 'idle');
    el.review.hidden = state.submitted;
    el.submitMsg.textContent = '';
    el.submitMsg.classList.remove('error');
  }

  function goSummary(celebrate) {
    renderSummary();
    showScreen('summary', '#doneTitle');
    if (celebrate) {
      Sound.fanfare();
      setTimeout(() => { FX.cannons(); FX.rain(1800); }, 250);
      announce(`You did it! ${TOTAL} of ${TOTAL} completed.`);
    }
  }

  function openQuestion(i, fromSummary) {
    if (state.submitted) return;
    current = i;
    reviewReturn = fromSummary;
    showScreen('game');
    renderQuestion('none');
  }

  /* ---------------- Submit ---------------- */
  function setSubmitUI(mode) {
    const lbl = $('.lbl', el.submit);
    const arrow = $('.arrow', el.submit);
    el.submit.disabled = mode !== 'idle';
    el.submit.setAttribute('aria-busy', String(mode === 'sending'));
    if (mode === 'sending') { lbl.textContent = 'SENDING…'; arrow.outerHTML = '<span class="arrow spinner" aria-hidden="true"></span>'; }
    else if (mode === 'done') { lbl.textContent = '✓ ANSWERS SUBMITTED'; arrow.outerHTML = '<span class="arrow" aria-hidden="true"></span>'; }
    else { lbl.textContent = 'SUBMIT MY ANSWERS'; arrow.outerHTML = '<span class="arrow" aria-hidden="true">➜</span>'; }
  }

  function buildPayload() {
    return {
      gameId: CONFIG.gameId, version: 1, sessionToken: state.sessionToken, submittedAt: new Date().toISOString(),
      answers: QUESTIONS.map(q => {
        const picks = picksOf(q);
        return {
          questionId: q.id,
          choice: picks.join(',') || null,
          choiceText: picks.map(x => tx(choiceOf(q, x).text)).join(' + '),
          correct: isQuiz(q) ? isRight(q) : null
        };
      }),
      score: QUESTIONS.filter(isRight).length,
      quizTotal: QUESTIONS.filter(isQuiz).length
    };
  }

  async function submit() {
    if (state.submitted || submitting) return;
    const fu = firstUnanswered();
    if (fu !== -1) { openQuestion(fu, true); return; }
    submitting = true;
    setSubmitUI('sending');
    el.submitMsg.classList.remove('error');
    el.submitMsg.textContent = 'Sending your answers…';
    try {
      const res = await window.TWSubmission.submitAnswers(buildPayload());
      state.submitted = true;
      state.submittedAt = new Date().toISOString();
      state.mode = (res && res.mode) || 'local';
      save();
      renderThanks();
      updatePlayLabel();
      showScreen('thanks', '#thanksTitle');
      Sound.fanfare();
      setTimeout(() => { FX.cannons(); FX.rain(3200); }, 200);
    } catch (err) {
      setSubmitUI('idle');
      el.submitMsg.classList.add('error');
      el.submitMsg.textContent = 'Hmm, that didn’t go through. Please try again.';
    } finally {
      submitting = false;
    }
  }

  function renderThanks() {
    el.protoNote.textContent = state.mode === 'remote'
      ? 'Your answers have been received. Thank you!'
      : 'Prototype mode: your answers are saved in this browser only — they have not been sent to any server yet.';
  }

  /* ---------------- Events ---------------- */
  el.play.addEventListener('click', startGame);
  el.next.addEventListener('click', goNext);
  el.back.addEventListener('click', goBack);
  el.home.addEventListener('click', goHome);
  el.sound.addEventListener('click', () => { Sound.set(!Sound.isOn()); syncSoundBtn(); });
  el.review.addEventListener('click', () => openQuestion(0, false));
  el.submit.addEventListener('click', submit);
  $('#seeChoicesBtn').addEventListener('click', () => goSummary(false));
  $('#homeAgainBtn').addEventListener('click', () => newRound(false));
  $('#playAgainBtn').addEventListener('click', () => newRound(true));
  el.miniGrid.addEventListener('click', e => {
    const b = e.target.closest('.mini');
    if (b && !b.disabled) openQuestion(Number(b.dataset.idx), true);
  });
  document.addEventListener('keydown', e => {
    if (document.body.dataset.screen !== 'game' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const i = 'abcd'.indexOf(k) !== -1 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
    if (k.length === 1 && i !== -1 && choiceOf(QUESTIONS[current], LETTERS[i])) select(LETTERS[i]);
  });

  /* ---------------- Big screens / TV ----------------
     The tallest question with its answer reveal (Q10, 4 choices) needs about
     1440 × 1185 at normal size. On a big, wide screen (a 1080p or 4K TV) the
     whole game is zoomed evenly so a full question fits without scrolling.
     Laptops and phones keep the normal size. */
  function fitScreen() {
    const w = window.innerWidth, h = window.innerHeight;
    const z = w < 1600 ? 1 : Math.min(3, Math.max(0.85, Math.min(w / 1440, h / 1185)));
    document.documentElement.style.setProperty('--z', z.toFixed(3));
  }
  fitScreen();
  window.addEventListener('resize', fitScreen);

  /* ---------------- Boot ---------------- */
  if (!TOTAL) { console.error('No questions configured in questions.js'); return; }
  mountArt();
  syncSoundBtn();
  updatePlayLabel();
})();

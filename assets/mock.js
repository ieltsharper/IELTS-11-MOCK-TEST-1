/* IELTS 11 | MOCK TEST 1: test mode (Reading only).
 * Home page: name gate. Test page: Reading (60-minute timer).
 * The answer key is not on this site: the answers are sent to the portal, which marks them.
 * Leaving the page (other tab, window or app) is counted; the third time submits the test automatically. */
(function () {
  'use strict';

  var TEST = 'ielts11-mock-1';
  var SECTIONS = ['reading'];
  var API_URL = 'https://script.google.com/macros/s/AKfycbwKm1zvqca2-WO20f49M4mNW2qn9Aq4uxJZ3_bnQrErWPL5TN4jHycXZUQBDJ1W7wWg/exec';
  var NAME_KEY = 'ih-reading:name';
  var MAX_LEAVES = 3;
  var MIN_AWAY_MS = 1200;
  var CHECK_SECONDS = 120;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function token() { try { return localStorage.getItem('portal.session'); } catch (e) { return null; } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  function cleanName(s) { return String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim(); }
  function nameProblem(n) {
    return (n.length < 2 || n.length > 40 || !/\p{L}/u.test(n) || /[<>]/.test(n)) ? 'Please type your name (2-40 letters).' : '';
  }
  function storedName() { return cleanName(lsGet(NAME_KEY) || ''); }
  function stateKey(section, name) { return 'ih11m1:' + section + ':' + encodeURIComponent(name.toLowerCase()); }
  function readState(section, name) {
    try { return JSON.parse(lsGet(stateKey(section, name)) || 'null'); } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var script = document.currentScript;
  var PAGE = script ? script.getAttribute('data-page') : '';
  function bothDone(n) {
    return SECTIONS.every(function (s) { var st = readState(s, n); return st && st.submitted; });
  }
  function post(action, payload) {
    return fetch(API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', credentials: 'omit',
      body: JSON.stringify({ action: action, token: token(), payload: payload })
    }).then(function (r) { return r.json(); });
  }
  if (PAGE === 'home') home(); else if (PAGE === 'test') testPage(); else if (PAGE === 'results') results();

  /* ------------------------------------------------------------------ home */
  function home() {
    var form = $('#name-form'), input = $('#nm-input'), err = $('#nm-error'), who = $('#who');
    var links = { reading: $('#go-reading') };
    function started() {
      var n = storedName();
      return !!n && SECTIONS.some(function (s) { var st = readState(s, n); return st && st.started; });
    }
    function draw() {
      var n = storedName();
      form.hidden = !!n;
      who.hidden = !n;
      if (n) {
        who.innerHTML = 'Taking the test as <strong>' + esc(n) + '</strong>' +
          (started() ? '' : ' <button type="button" class="btn" id="change-name">Change name</button>');
        var cb = $('#change-name');
        if (cb) cb.addEventListener('click', function () { try { localStorage.removeItem(NAME_KEY); } catch (e) { /* ignore */ } draw(); input.focus(); });
      }
      SECTIONS.forEach(function (s) {
        var a = links[s], stEl = $('#st-' + s), st = n ? readState(s, n) : null;
        a.classList.remove('locked-link', 'done');
        if (!n) { a.classList.add('locked-link'); stEl.textContent = 'Type your name first'; }
        else if (st && st.submitted) { a.classList.add('done'); stEl.textContent = 'Submitted ✓'; }
        else if (st && st.pending) stEl.textContent = 'Answers not sent yet: open to send';
        else if (st && st.started) stEl.textContent = 'In progress: open to continue';
        else stEl.textContent = 'Not started';
      });
      $('#results-card').hidden = !(n && bothDone(n));
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = cleanName(input.value), bad = nameProblem(n);
      if (bad) { err.textContent = bad; input.focus(); return; }
      lsSet(NAME_KEY, n);
      err.textContent = '';
      draw();
    });
    draw();
  }

  /* ------------------------------------------------------------------ results page */
  function results() {
    var n = storedName(), err = $('#res-error'), wait = $('#res-wait'), out = $('#res-body');
    if (!n) { location.replace('index.html'); return; }
    $('#res-who').textContent = 'Results for ' + n;
    var rs = readState('reading', n);
    if (!rs || !rs.submitted) {
      wait.hidden = true;
      err.textContent = 'Your results are shown after you submit the test on this device.';
      return;
    }
    post('mocktest.review', { test: TEST, name: n, reading: JSON.stringify(rs.answers || {}) })
      .then(function (env) {
        wait.hidden = true;
        if (!env.ok) { err.textContent = (env.error && env.error.message) || 'Something went wrong.'; return; }
        var total = 0, max = 0, html = '';
        env.data.sections.forEach(function (sec) {
          total += sec.correct; max += sec.total;
          html += '<section class="q-group res-card"><h2>Reading</h2>' +
            '<p class="res-score"><strong>' + sec.correct + ' / ' + sec.total + '</strong> correct · band <strong>' + esc(sec.band) + '</strong></p>' +
            '<table class="res-table"><thead><tr><th>Q</th><th>Your answer</th><th>Correct answer</th><th></th></tr></thead><tbody>' +
            sec.items.map(function (i) {
              return '<tr class="' + (i.ok ? 'right' : 'wrong') + '"><td class="q">' + i.q + '</td><td>' +
                (i.given ? esc(i.given) : '<span class="blank">(blank)</span>') + '</td><td>' + esc(i.right) +
                '</td><td class="mark" aria-label="' + (i.ok ? 'correct' : 'wrong') + '">' + (i.ok ? '✓' : '✗') + '</td></tr>';
            }).join('') + '</tbody></table>' +
            '<p class="res-note">The band is read from the 40-question table: your score is scaled from 41 to 40 first.</p>' +
            '<p class="res-guide"><a class="btn" href="explanations.html" target="_blank" rel="noopener">Open the explanations (Vietnamese)</a></p></section>';
        });
        out.innerHTML = '<p class="res-score">Total: <strong>' + total + ' / ' + max + '</strong></p>' + html;
      }).catch(function () { wait.hidden = true; err.textContent = 'No connection. Check your internet and reload this page.'; });
  }

  /* ------------------------------------------------------------------ test page */
  function testPage() {
    var body = document.body;
    var SECTION = body.getAttribute('data-section');
    var TOTAL = parseInt(body.getAttribute('data-total'), 10) || 40;
    var name = storedName();
    if (!name) { location.replace('index.html'); return; }
    var KEY = stateKey(SECTION, name);

    var st = readState(SECTION, name) || { started: false, answers: {}, leaves: 0, away: 0, reloads: 0, submitted: false };
    function save() { lsSet(KEY, JSON.stringify(st)); }

    var gate = $('#gate'), gateTitle = $('#gate-title'), gateStart = $('#gate-start'), gateBack = $('#gate-back');
    var modal = $('#modal'), submitBtn = $('#submit-btn'), timerEl = $('#timer'), qpane = $('#qpane');
    var active = false, submitting = false, awayAt = 0, timers = [];

    $('#gate-who').innerHTML = 'You are taking this test as <strong>' + esc(name) + '</strong>.';

    /* ---- modal ---- */
    function showModal(title, text, buttons) {
      $('#modal-title').textContent = title;
      $('#modal-text').innerHTML = text;
      var box = $('#modal-actions');
      box.innerHTML = '';
      (buttons || []).forEach(function (b) {
        var el = document.createElement(b.href ? 'a' : 'button');
        el.className = 'btn' + (b.primary ? ' btn-primary' : '');
        el.textContent = b.label;
        if (b.href) el.href = b.href; else { el.type = 'button'; el.addEventListener('click', b.run); }
        box.appendChild(el);
      });
      modal.hidden = false;
      var first = $('.btn', box); if (first) first.focus();
    }
    function hideModal() { modal.hidden = true; }

    /* ---- answers ---- */
    function setAnswer(n, v) {
      v = v == null ? '' : String(v);
      if (v.trim() === '') delete st.answers[n]; else st.answers[n] = v;
    }
    function isAnswered(n) { return typeof st.answers[n] === 'string' && st.answers[n].trim() !== ''; }
    function refresh() {
      var c = 0;
      for (var n = 1; n <= TOTAL; n++) {
        var a = isAnswered(n), b = $('.nav-btn[data-nav="' + n + '"]');
        if (b) b.classList.toggle('answered', a);
        if (a) c++;
      }
      $('#answered').textContent = c;
      $('#pb-fill').style.width = Math.round(c * 100 / TOTAL) + '%';
      return c;
    }
    function restore() {
      $$('input[data-q], select[data-q]', qpane).forEach(function (el) {
        var n = el.getAttribute('data-q'), v = st.answers[n];
        if (el.type === 'radio') el.checked = (v === el.value);
        else if (v != null) el.value = v;
      });
      $$('input[data-multi]', qpane).forEach(function (el) {
        var r = el.getAttribute('data-multi').split('-');
        el.checked = st.answers[r[0]] === el.value || st.answers[r[1]] === el.value;
      });
      refresh();
    }
    function onInput(e) {
      var el = e.target;
      if (!active) return;
      if (el.matches('input[data-multi]')) {
        var r = el.getAttribute('data-multi').split('-');
        var boxes = $$('input[data-multi="' + el.getAttribute('data-multi') + '"]', qpane);
        var on = boxes.filter(function (b) { return b.checked; });
        if (on.length > 2) { el.checked = false; on = on.filter(function (b) { return b !== el; }); }
        var vals = on.map(function (b) { return b.value; }).sort();
        setAnswer(r[0], vals[0] || ''); setAnswer(r[1], vals[1] || '');
      } else if (el.matches('[data-q]')) {
        setAnswer(el.getAttribute('data-q'), el.value);
      } else return;
      save(); refresh();
    }
    qpane.addEventListener('input', onInput);
    qpane.addEventListener('change', onInput);

    /* ---- parts / passages ---- */
    var curPart = 0;
    function showPart(p, noScroll) {
      curPart = p;
      $$('.part').forEach(function (d) { d.hidden = d.getAttribute('data-part') !== String(p); });
      $$('.part-tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-part') === String(p)); });
      if (!noScroll) $$('.pane').forEach(function (x) { x.scrollTop = 0; });
      window.scrollTo(0, 0);
    }
    $$('.part-tab').forEach(function (t) {
      t.addEventListener('click', function () { if (active) showPart(parseInt(t.getAttribute('data-part'), 10)); });
    });
    $$('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!active) return;
        var n = b.getAttribute('data-nav'), item = document.getElementById('item-q' + n);
        if (!item) return;
        var part = item.closest('.part');
        if (part) showPart(parseInt(part.getAttribute('data-part'), 10), true);
        item.scrollIntoView({ block: 'center' });
        var f = $('input, select', item); if (f) f.focus({ preventScroll: true });
      });
    });

    /* ---- reading splitter ---- */
    $$('.splitter').forEach(function (sp) {
      var split = sp.parentNode;
      function set(pct) { split.style.setProperty('--left', Math.max(20, Math.min(80, pct)) + '%'); }
      sp.addEventListener('pointerdown', function (e) {
        e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add('dragging'); body.classList.add('resizing');
        function move(ev) { var r = split.getBoundingClientRect(); set((ev.clientX - r.left) * 100 / r.width); }
        function up() { sp.classList.remove('dragging'); body.classList.remove('resizing'); sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', up); }
        sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', up);
      });
      sp.addEventListener('dblclick', function () { set(50); });
      sp.addEventListener('keydown', function (e) {
        var cur = parseFloat(split.style.getPropertyValue('--left')) || 50;
        if (e.key === 'ArrowLeft') { set(cur - 3); e.preventDefault(); } else if (e.key === 'ArrowRight') { set(cur + 3); e.preventDefault(); }
      });
    });

    /* ---- copying: from the test text (or an answer box) into an answer box, nothing else ---- */
    var mainEl = $('main'), lastCopied = '', toastEl = document.createElement('div'), toastT = 0;
    toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.hidden = true;
    body.appendChild(toastEl);
    function toast(t) {
      toastEl.textContent = t; toastEl.hidden = false;
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 3500);
    }
    function plain(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    function elOf(n) { return n && (n.nodeType === 1 ? n : n.parentElement); }
    function isBox(el) { return !!(el && el.matches && el.matches('input[type="text"][data-q]')); }
    function inTest(sel) {
      if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
      var a = elOf(sel.anchorNode), f = elOf(sel.focusNode);
      return !!(a && f && mainEl && mainEl.contains(a) && mainEl.contains(f));
    }
    function boxText() {
      var el = document.activeElement;
      return isBox(el) && el.selectionEnd > el.selectionStart ? el.value.slice(el.selectionStart, el.selectionEnd) : '';
    }
    function stop(e) { e.preventDefault(); }
    ['contextmenu', 'dragstart', 'drop', 'dragover'].forEach(function (t) { document.addEventListener(t, stop); });
    document.addEventListener('selectstart', function (e) {
      var el = elOf(e.target);
      var ok = el && (el.closest('input[type="text"], .ih-note textarea') || (mainEl && mainEl.contains(el) && !el.closest('.splitter,button,select')));
      if (!ok) e.preventDefault();
    });
    function copyOrCut(e) {
      var own = boxText(), text = own, sel = window.getSelection();
      if (!own) {
        if (e.type === 'cut' || !inTest(sel)) { e.preventDefault(); return; }
        text = sel.toString();
      }
      text = plain(text);
      if (!text) { e.preventDefault(); return; }
      lastCopied = text;
      // Test text goes to the clipboard as plain text (no formatting); a copy or cut inside an answer box runs as normal.
      if (!own && e.clipboardData) { e.clipboardData.setData('text/plain', text); e.preventDefault(); }
    }
    document.addEventListener('copy', copyOrCut);
    document.addEventListener('cut', copyOrCut);
    document.addEventListener('paste', function (e) {
      e.preventDefault();
      var el = document.activeElement;
      if (!active || !isBox(el)) return;
      var text = plain(e.clipboardData && e.clipboardData.getData('text/plain'));
      if (!text || text !== lastCopied) { toast('You can only paste text that you copied from the test.'); return; }
      var s = el.selectionStart, en = el.selectionEnd;
      var room = (el.maxLength > 0 ? el.maxLength : 1e9) - (el.value.length - (en - s));
      if (room <= 0) return;
      el.setRangeText(text.slice(0, room), s, en, 'end');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (k === 'f12' || k === 'f3' || k === 'printscreen') { e.preventDefault(); return; }
      if (mod && k === 'a' && isBox(e.target)) return; // select all inside an answer box only
      if (mod && ['a', 'p', 's', 'u', 'f', 'g', 'j', 'd', 'o'].indexOf(k) >= 0) { e.preventDefault(); return; }
      if (mod && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) >= 0) e.preventDefault();
    }, true);
    window.addEventListener('beforeunload', function (e) {
      if (active && !submitting) { e.preventDefault(); e.returnValue = ''; return ''; }
    });
    try {
      history.pushState({ t: 1 }, '', location.href);
      window.addEventListener('popstate', function () { try { history.pushState({ t: 1 }, '', location.href); } catch (e) { /* ignore */ } });
    } catch (e) { /* ignore */ }

    /* ---- leaving the page ---- */
    function goAway() {
      if (!active || awayAt) return;
      awayAt = Date.now();
      body.classList.add('away');
    }
    function comeBack() {
      if (!awayAt) return;
      var dur = Date.now() - awayAt;
      awayAt = 0;
      body.classList.remove('away');
      if (!active || dur < MIN_AWAY_MS) return;
      st.leaves++; st.away += Math.round(dur / 1000); save();
      if (st.leaves >= MAX_LEAVES) {
        submit('You left the test page ' + MAX_LEAVES + ' times.');
      } else {
        var left = MAX_LEAVES - st.leaves;
        showModal('You left the test page',
          'This is warning <span class="warn-count">' + st.leaves + ' of ' + MAX_LEAVES + '</span>. Your teacher is told every time you leave. ' +
          (left === 1 ? '<strong>If you leave again, your test is submitted automatically.</strong>' : 'If you leave ' + left + ' more times, your test is submitted automatically.'),
          [{ label: 'Continue the test', primary: true, run: hideModal }]);
      }
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) goAway(); else if (document.hasFocus()) comeBack();
    });
    window.addEventListener('blur', goAway);
    window.addEventListener('focus', function () { if (!document.hidden) comeBack(); });

    /* ---- sending ---- */
    function payload(reason) {
      return {
        test: TEST, section: SECTION, name: name, answers: JSON.stringify(st.answers),
        leaves: st.leaves, away: st.away, reloads: st.reloads || 0, auto: reason || ''
      };
    }
    function finishedScreen(already) {
      active = false; body.classList.add('locked');
      var next = { label: 'See my results and answers', href: 'results.html', primary: true };
      showModal(already ? 'Your answers are already with your teacher' : 'Your answers have been sent',
        'Your teacher has your answers' + (st.auto ? ' (the test was submitted automatically: ' + esc(st.auto) + ')' : '') + '. ' +
        'You can now see your score and the answer key.', [next]);
    }
    function send() {
      var tok = token();
      showModal('Sending your answers…', 'Please wait. Do not close this page.', []);
      fetch(API_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', credentials: 'omit',
        body: JSON.stringify({ action: 'mocktest.submit', token: tok, payload: payload(st.auto) })
      }).then(function (r) { return r.json(); }).then(function (env) {
        if (env.ok || (env.error && env.error.code === 'conflict')) {
          st.submitted = true; st.pending = false; save();
          finishedScreen(!env.ok);
        } else {
          failed(env.error && env.error.message ? env.error.message : 'Something went wrong.');
        }
      }).catch(function () { failed('No connection. Check your internet.'); });
    }
    function failed(msg) {
      showModal('Your answers have not been sent yet', esc(msg) + ' Your answers are saved on this device. Press the button to send them again.',
        [{ label: 'Send again', primary: true, run: send }]);
    }
    function submit(reason) {
      if (st.submitted || submitting) return;
      submitting = true; active = false;
      timers.forEach(clearInterval);
      st.pending = true; st.auto = reason || ''; save();
      send();
    }
    submitBtn.addEventListener('click', function () {
      if (!active) return;
      var c = refresh();
      showModal('Submit your answers?',
        'You have answered <strong>' + c + ' of ' + TOTAL + '</strong> questions. You cannot change your answers after you submit.',
        [{ label: 'Submit', primary: true, run: function () { hideModal(); submit(''); } },
         { label: 'Keep working', run: hideModal }]);
    });

    /* ---- Reading: 60-minute timer that keeps running if the page is reloaded ---- */
    function startReadingTimer() {
      var minutes = parseInt(body.getAttribute('data-minutes'), 10) || 60;
      var endAt = st.startedAt + minutes * 60000;
      function tick() {
        var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        var m = Math.floor(left / 60), s = left % 60;
        timerEl.textContent = m + ':' + (s < 10 ? '0' : '') + s;
        timerEl.classList.toggle('low', left <= 300);
        if (left <= 0) submit('Time was up.');
      }
      tick();
      timers.push(setInterval(tick, 500));
    }

    /* ---- start ---- */
    function begin(resume) {
      gate.hidden = true;
      body.classList.remove('locked');
      active = true;
      restore();
      if (!st.started) { st.started = true; st.startedAt = Date.now(); save(); }
      history.pushState({ t: 1 }, '', location.href);
      showPart(1); startReadingTimer();
      if (document.hidden || !document.hasFocus()) goAway();
    }

    // Finished or half-sent: no new attempt on this device.
    if (st.submitted) { gate.hidden = true; finishedScreen(true); return; }
    if (st.pending) { gate.hidden = true; body.classList.add('locked'); failed('Your test was submitted, but the answers were not sent.'); return; }

    var wasStarted = !!st.started;
    if (st.started) {
      // The page was reloaded or reopened during the test: counted as leaving.
      st.reloads = (st.reloads || 0) + 1; st.leaves++; save();
      if (st.leaves >= MAX_LEAVES) { gate.hidden = true; body.classList.add('locked'); restore(); submit('You left the test page ' + MAX_LEAVES + ' times.'); return; }
      if (SECTION === 'reading' && Date.now() >= st.startedAt + (parseInt(body.getAttribute('data-minutes'), 10) || 60) * 60000) {
        gate.hidden = true; body.classList.add('locked'); restore(); submit('Time was up.'); return;
      }
      gateTitle.textContent = 'Continue the Reading test';
      gateStart.textContent = 'Continue';
      gateBack.hidden = true;
      var warn = document.createElement('p');
      warn.className = 'name-rule';
      warn.innerHTML = 'The page was reloaded or closed, and that counts as leaving the test (<strong>' + st.leaves + ' of ' + MAX_LEAVES +
        '</strong>). ' + 'The timer kept running.';
      $('#gate-who').parentNode.insertBefore(warn, $('#gate-who').nextSibling);
    }
    gateStart.addEventListener('click', function () { begin(wasStarted); });

  }
})();

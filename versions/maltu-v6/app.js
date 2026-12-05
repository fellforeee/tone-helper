// MalTu v6: page logic. No network requests: everything happens in this browser.
(function () {
  'use strict';
  const D = window.MALTU_DATA;
  const T = window.MALTU_TEMPLATES;
  const $ = (sel) => document.querySelector(sel);

  // ---------- state ----------
  const state = {
    ui: readStore('maltu_ui_lang') || (/^ko/i.test(navigator.language || '') ? 'ko' : 'en'),
    draft: '',
    recipient: 'general',
    tone: 'neutral',
    purpose: 'request',
    out: 'ko',
    level: 'auto',
    slots: {},       // { ko: {...}, en: {...} } kept per output language
    addr: null,      // null = use the recipient's default
    intro: '',
    lastSlot: null,  // last focused slot input (for fact chips)
    example: null,   // loaded example (to refill slots when the output language changes)
    filter: 'all',
  };

  function readStore(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeStore(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  const t = () => D.UI[state.ui];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rec = () => D.RECIPIENTS.find((r) => r.id === state.recipient);
  const purpose = () => D.PURPOSES.find((p) => p.id === state.purpose);
  const slotVals = () => (state.slots[state.out] = state.slots[state.out] || {});
  const level = () => (state.level === 'auto' ? rec().lvl : state.level);
  const addrValue = () => (state.addr === null ? rec().addr[state.out] : state.addr);
  const langName = (code, ui) => (code === 'ko' ? D.UI[ui].langKorean : D.UI[ui].langEnglish);

  // ---------- tone checker ----------
  function check(text) {
    const r = rec();
    const formal = ['professor', 'boss', 'customer'].includes(r.id);
    const found = [];
    for (const rule of D.RULES) {
      if (rule.notPeer && r.id === 'peer') continue;
      if (rule.formalOnly && !formal) continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(text))) {
        let start = m.index, str = m[0];
        const lead = str.match(/^\s+/);
        if (lead) { start += lead[0].length; str = str.slice(lead[0].length); }
        if (str) found.push({ start, end: start + str.length, str, rule });
        if (m[0].length === 0) rule.re.lastIndex++;
      }
    }
    // 반말 to a non-friend: Korean sentence without a polite ending
    if (r.id !== 'peer') {
      const re = /[^.?!\n]+[.?!]*/g;
      let m;
      while ((m = re.exec(text))) {
        const sentenceText = m[0].replace(/[\s.?!;~ㅋㅎㅠ]+$/g, '');
        if (!/[가-힣]$/.test(sentenceText)) continue;
        if (/(요|니다|세요|시오|죠|다)$/.test(sentenceText) || isFormalQuestion(sentenceText)) continue;
        const end = m.index + sentenceText.length;
        const last = sentenceText.split(/\s+/).pop();
        found.push({
          start: end - last.length, end, str: last,
          rule: { banmal: true, level: 'danger', ko: '반말로 끝나는 문장이에요. 친구가 아닌 사람에게는 실례예요.', en: 'This sentence ends in 반말 (casual speech), which is rude to anyone but a friend.', fix: { ko: '"-요" 또는 "-습니다"로 끝내기', en: 'end with "-요" or "-습니다"' } },
        });
      }
    }
    // same start: a specific rule (e.g. 짜증) wins over the general 반말 check
    found.sort((a, b) => a.start - b.start || Number(!!a.rule.banmal) - Number(!!b.rule.banmal) || b.end - a.end);
    const out = [];
    let lastEnd = -1;
    for (const f of found) { if (f.start >= lastEnd) { out.push(f); lastEnd = f.end; } }
    return out;
  }

  // "-습니까 / -ㅂ니까" is polite; other "-니까" ("짜증나니까", "했으니까") is casual.
  function isFormalQuestion(s) {
    if (!/니까$/.test(s)) return false;
    const prev = s.slice(-3, -2);
    if (prev === '습') return true;
    const code = prev.charCodeAt(0);
    return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 17; // final consonant ㅂ
  }
  

  function facts(text) {
    const set = [];
    const spans = [];
    for (const re of D.FACT_RES) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) {
        const s = m.index, e = s + m[0].length;
        if (spans.some(([a, b]) => s < b && e > a)) continue;
        spans.push([s, e]);
        set.push({ s, v: m[0].trim() });
      }
    }
    return set.sort((a, b) => a.s - b.s).map((x) => x.v).filter((v, i, a) => a.indexOf(v) === i);
  }

  function renderCheck() {
    const box = $('#check');
    const text = state.draft;
    if (!text.trim()) { box.hidden = true; return; }
    box.hidden = false;
    const items = check(text);
    const L = t();
    let html = '';
    let pos = 0;
    for (const f of items) {
      html += esc(text.slice(pos, f.start)) + `<mark class="${f.rule.level}">${esc(text.slice(f.start, f.end))}</mark>`;
      pos = f.end;
    }
    html += esc(text.slice(pos));
    const head = items.length ? L.checkSome(items.length) : L.checkOk;
    const list = items.map((f) => `<li class="${f.rule.level}"><span class="tag">${f.rule.level === 'danger' ? L.lvlDanger : L.lvlWarn}</span> <b>“${esc(f.str)}”</b> ${esc(f.rule[state.ui])}${f.rule.fix ? ` <span class="fix">${L.suggest}${esc(f.rule.fix[state.ui])}</span>` : ''}</li>`).join('');
    const fs = facts(text);
    box.innerHTML = `
      <div class="check-head"><span class="dot ${items.length ? (items.some((f) => f.rule.level === 'danger') ? 'danger' : 'warn') : 'ok'}"></span><b>${L.checkTitle}</b> · ${head}</div>
      ${items.length ? `<p class="marked">${html}</p><ul class="findings">${list}</ul>` : ''}
      ${fs.length ? `<div class="facts"><b>${L.factsTitle}</b> <span class="muted">${L.factsHint}</span><div class="chips">${fs.map((v) => `<button type="button" class="chip fact" data-fact="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>` : ''}
      <p class="muted small">${L.checkLimit}</p>`;
  }

  // ---------- option controls ----------
  function seg(container, items, current, label, onPick) {
    const el = $(container);
    el.innerHTML = items.map((it) => `<button type="button" class="${it.id === current ? 'on' : ''}" data-id="${it.id}" aria-pressed="${it.id === current}">${label(it)}</button>`).join('');
    el.onclick = (e) => { const b = e.target.closest('button[data-id]'); if (b) onPick(b.dataset.id); };
  }

  function renderOptions() {
    const L = t();
    const ko = state.ui === 'ko';
    seg('#recipients', D.RECIPIENTS, state.recipient, (r) => (ko ? r.ko : `${r.en}<small>${r.ko}</small>`), (id) => { state.recipient = id; state.addr = null; state.example = null; renderAll(); });
    seg('#tones', D.TONES, state.tone, (x) => (ko ? x.ko : x.en), (id) => { state.tone = id; renderAll(); });
    seg('#purposes', D.PURPOSES, state.purpose, (p) => (ko ? p.ko : p.en), (id) => { state.purpose = id; state.example = null; renderAll(); });
    seg('#outLang', [{ id: 'ko', l: L.langKorean }, { id: 'en', l: L.langEnglish }], state.out, (x) => x.l, (id) => {
      state.out = id; state.addr = null;
      if (state.example) {
        state.slots[id] = Object.assign({}, state.example.slots[id]);
        state.intro = state.example.intro ? state.example.intro[id] : '';
      }
      renderAll();
    });
    const lvls = [{ id: 'auto', l: `${L.levelAuto} (${(state.out === 'ko' ? D.LEVELS : D.LEVELS_EN_OUT)[rec().lvl][state.ui]})` }]
      .concat(['f', 'p', 'c'].map((k) => ({ id: k, l: (state.out === 'ko' ? D.LEVELS : D.LEVELS_EN_OUT)[k][state.ui] })));
    $('#level').innerHTML = lvls.map((x) => `<option value="${x.id}" ${x.id === state.level ? 'selected' : ''}>${esc(x.l)}</option>`).join('');
  }

  function renderSlots() {
    const L = t();
    const p = purpose();
    const vals = slotVals();
    const ui = state.ui;
    const field = (key, label, value, ph, req, hint) => `
      <label class="field">
        <span class="flabel">${esc(label)}${req ? ` <em>${L.required}</em>` : ''}</span>
        <input type="text" data-slot="${key}" value="${esc(value || '')}" placeholder="${esc(ph || '')}" autocomplete="off">
        ${hint ? `<span class="hint">${esc(hint)}</span>` : ''}
      </label>`;
    let html = `<p class="muted small">${L.slotsHint(langName(state.out, ui))}</p>`;
    html += p.slots.map((s) => field(s.k, s[ui], vals[s.k], s.ph[state.out], s.req, s.hint && s.hint[state.out])).join('');
    html += `<div class="row2">${field('_addr', L.addr, addrValue(), rec().addr[state.out] || (state.out === 'ko' ? '○○ 님' : 'Ms. Kim'))}${field('_intro', L.intro, state.intro, L.introPh[state.out])}</div>`;
    $('#slots').innerHTML = html;
  }

  // ---------- output ----------
  function build(lang) {
    const ctx = { lvl: level(), tone: state.tone };
    const slots = lang === state.out ? slotVals() : (state.example ? state.example.slots[lang] : slotVals());
    const addr = lang === state.out ? addrValue() : rec().addr[lang];
    return T.build(lang, state.purpose, ctx, slots, addr, lang === state.out ? state.intro : '');
  }

  function renderOutput() {
    const L = t();
    const p = purpose();
    const vals = slotVals();
    const missing = p.slots.filter((s) => s.req && !String(vals[s.k] || '').trim()).map((s) => s[state.ui]);
    const out = $('#output');
    if (missing.length) {
      out.innerHTML = `
        <div class="ready">
          <p class="eyebrow">✦ ${L.readyToRewrite}</p>
          <h3>${L.readyTitle}</h3>
          <p class="muted">${L.readyDesc}</p>
          <ol class="ready-list">
            <li><b>${L.vShort}</b> — ${L.readyShort}</li>
            <li><b>${L.vFull}</b> — ${L.readyFull}</li>
            <li><b>${L.vAlt}</b> — ${L.readyAlt}</li>
          </ol>
          <p class="missing">${esc(L.missing(missing.join(', ')))}</p>
        </div>`;
      renderPrompt();
      return;
    }
    const res = build(state.out);
    const gloss = state.out === 'ko' ? build('en') : null;
    const lv = level();
    const card = (id, title, text, g) => `
      <article class="vcard">
        <header><b>${title}</b><button type="button" class="copy" data-copy="${id}">${L.copy}</button></header>
        <p class="vtext" id="v-${id}">${esc(text)}</p>
        ${g ? `<details class="gloss"><summary>${L.meaning}</summary><p class="muted small">${esc(L.meaningLabel(L.langEnglish))}</p><p>${esc(g)}</p></details>` : ''}
      </article>`;
    const r = rec();
    const why = [];
    why.push(state.out === 'ko' ? (state.level === 'auto' ? r.why[state.ui] : `${L.speech}: ${D.LEVELS[lv][state.ui]}`) : L.whyEnglish);
    why.push(D.TONES.find((x) => x.id === state.tone).why[state.ui]);
    const typed = p.slots.map((s) => String(vals[s.k] || '').trim()).filter((v) => /\d/.test(v));
    if (typed.length) why.push(L.whyFacts(typed.map((v) => `“${v}”`).join(', ')));
    if (state.purpose !== 'apology') why.push(L.whyNoApology);
    const removed = check(state.draft).slice(0, 4).map((f) => `“${f.str}”`);
    if (removed.length) why.push(L.whyRemoved(removed.join(', ')));
    out.innerHTML = `
      <div class="out-head"><span>${L.speech}: <b>${esc((state.out === 'ko' ? D.LEVELS : D.LEVELS_EN_OUT)[lv][state.ui])}</b></span><span>${esc(state.ui === 'ko' ? r.ko : r.en)} · ${esc(D.TONES.find((x) => x.id === state.tone)[state.ui])}</span></div>
      ${card('short', L.vShort, res.short, gloss && gloss.short)}
      ${card('full', L.vFull, res.full, gloss && gloss.full)}
      ${card('alt', L.vAlt, res.alt, gloss && gloss.alt)}
      <section class="why"><h4>${L.whyChanged}</h4><ul>${why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul><p class="muted small">${L.checkNote}</p></section>`;
    renderPrompt();
  }

  // ---------- optional AI prompt (copied by the user; MalTu never sends it) ----------
  const REC_PROMPT = {
    general: 'someone you are not close to; use standard polite 해요체, never 반말',
    professor: 'a university professor (교수님); use formal 하십시오체 (-습니다) with respectful vocabulary',
    boss: 'a manager or senior colleague (직장 상사/선배); use polished business Korean (하십시오체) and address them by title',
    coworker: 'a coworker at a similar level (동료); use soft, friendly but professional 해요체, never 반말',
    customer: 'a customer or client (고객님); use very polite customer-service Korean while keeping conditions like price and deadline clear',
    landlord: 'a landlord, building manager or customer service (집주인/관리인/고객센터); use polite 해요체 with clear practical boundaries',
    peer: 'a close friend or classmate (친구/동기); use natural, relaxed 반말 without hostility',
  };
  const TONE_PROMPT = {
    soft: 'soft and warm, with gentle cushion expressions (혹시 괜찮으시다면, 번거로우시겠지만), but not insincere',
    neutral: 'neutral and calm: direct, concise, no emotional heat and no extra apologies',
    firm: 'firm and clear: polite grammar, but do NOT weaken the refusal or demand; replace threats with a clear next step',
  };
  function promptText() {
    const r = rec(), p = purpose();
    const outName = state.out === 'ko' ? 'Korean' : 'English';
    const lvl = state.level === 'auto' ? '' : ` Use this speech level: ${D.LEVELS[state.level].en}.`;
    return `You help foreigners in Korea turn angry, blunt or rough drafts into natural, culturally appropriate ${outName} messages.

Recipient: ${REC_PROMPT[r.id]}.${lvl}
Tone: ${TONE_PROMPT[state.tone]}.
Purpose: ${p.en}.

Rules:
1. The draft may be angry Korean or a draft in English, Vietnamese or another language. Write everything in natural ${outName}.
2. Keep every number, date, time, amount, name and concrete promise exactly as written. Do not invent new facts, excuses, promises or apologies (unless the purpose is an apology).
3. Remove insults, sarcasm, threats, repeated ?/! and hostility, but keep the real request or boundary.
4. Plain text only, no Markdown.
5. Give three versions: (1) short, 1–2 sentences for KakaoTalk/SMS, (2) full, with greeting and closing, (3) a genuinely different phrasing.
6. After that, explain in ${state.ui === 'ko' ? 'Korean' : 'English'} in 2–3 short bullets why key words or endings changed.

Draft:
"""
${state.draft.trim()}
"""`;
  }
  function renderPrompt() {
    const L = t();
    const has = state.draft.trim().length > 0;
    $('#aiTitle').textContent = L.aiTitle;
    $('#aiDesc').textContent = L.aiDesc;
    $('#aiPrompt').textContent = has ? promptText() : L.aiNeedDraft;
    $('#aiCopy').textContent = L.aiCopy;
    $('#aiCopy').disabled = !has;
  }

  // ---------- examples & FAQ ----------
  function renderExamples() {
    const L = t();
    seg('#exFilter', [{ id: 'all', l: L.filterAll }, { id: 'ko', l: L.filterKo }, { id: 'foreign', l: L.filterForeign }], state.filter, (x) => x.l, (id) => { state.filter = id; renderExamples(); });
    const list = D.EXAMPLES.filter((e) => state.filter === 'all' || e.cat === state.filter);
    $('#exList').innerHTML = list.map((e) => {
      const r = D.RECIPIENTS.find((x) => x.id === e.recipient);
      const p = D.PURPOSES.find((x) => x.id === e.purpose);
      const tn = D.TONES.find((x) => x.id === e.tone);
      return `
      <article class="excard">
        <header><span class="muted small">${String(e.id).padStart(2, '0')} · ${e.cat === 'ko' ? L.catKo : L.catForeign}</span><button type="button" class="link-btn" data-ex="${e.id}">▷ ${L.load}</button></header>
        <h3>${esc(e.title[state.ui])}</h3>
        <p class="exdraft">${esc(e.draft)}</p>
        <div class="chips static"><span class="chip">${esc(state.ui === 'ko' ? r.ko : r.en)}</span><span class="chip">${esc(tn[state.ui])}</span><span class="chip">${esc(state.ui === 'ko' ? p.ko : p.en)}</span></div>
      </article>`;
    }).join('');
  }

  function loadExample(id) {
    const e = D.EXAMPLES.find((x) => x.id === Number(id));
    if (!e) return;
    state.example = e;
    state.draft = e.draft;
    state.recipient = e.recipient;
    state.tone = e.tone;
    state.purpose = e.purpose;
    state.level = 'auto';
    state.addr = null;
    state.intro = e.intro ? e.intro[state.out] : '';
    state.slots = { ko: Object.assign({}, e.slots.ko), en: Object.assign({}, e.slots.en) };
    $('#draft').value = e.draft;
    renderAll();
    document.getElementById('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderFaq() {
    $('#faqList').innerHTML = D.FAQ[state.ui].map((f) => `<div class="faq"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('');
  }

  // ---------- static text ----------
  function renderText() {
    const L = t();
    document.documentElement.lang = state.ui;
    document.body.classList.toggle('ko', state.ui === 'ko');
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = L[el.dataset.t]; });
    $('#draft').placeholder = L.draftPh;
    document.querySelectorAll('#uiLang button').forEach((b) => b.classList.toggle('on', b.dataset.lang === state.ui));
  }

  function renderAll() {
    renderText();
    renderOptions();
    renderSlots();
    renderCheck();
    renderOutput();
    renderExamples();
    renderFaq();
  }

  // ---------- events ----------
  function copyText(text, btn) {
    const done = () => { const L = t(); btn.textContent = L.copied; setTimeout(() => { btn.textContent = btn.dataset.copy === 'prompt' ? L.aiCopy : L.copy; }, 1400); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
    ta.remove();
  }

  function init() {
    $('#draft').addEventListener('input', (e) => { state.draft = e.target.value; renderCheck(); renderOutput(); });
    $('#clearDraft').addEventListener('click', () => { state.draft = ''; state.example = null; $('#draft').value = ''; renderCheck(); renderOutput(); });
    $('#randomEx').addEventListener('click', () => {
      const pool = D.EXAMPLES.filter((e) => !state.example || e.id !== state.example.id);
      loadExample(pool[Math.floor(Math.random() * pool.length)].id);
    });
    $('#headerSample').addEventListener('click', () => loadExample(1));
    $('#level').addEventListener('change', (e) => { state.level = e.target.value; renderOutput(); });
    $('#slots').addEventListener('input', (e) => {
      const k = e.target.dataset.slot;
      if (!k) return;
      if (k === '_addr') state.addr = e.target.value;
      else if (k === '_intro') state.intro = e.target.value;
      else slotVals()[k] = e.target.value;
      renderOutput();
    });
    $('#slots').addEventListener('focusin', (e) => { if (e.target.dataset.slot) state.lastSlot = e.target.dataset.slot; });
    $('#check').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fact]');
      if (!b) return;
      const p = purpose();
      const key = state.lastSlot || (p.slots.find((s) => s.req && !slotVals()[s.k]) || p.slots[0]).k;
      const input = document.querySelector(`[data-slot="${key}"]`);
      if (!input) return;
      input.value = input.value ? input.value + ' ' + b.dataset.fact : b.dataset.fact;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
    $('#output').addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy]');
      if (b) copyText(document.getElementById('v-' + b.dataset.copy).textContent, b);
    });
    $('#aiCopy').addEventListener('click', (e) => copyText(promptText(), e.target));
    $('#exList').addEventListener('click', (e) => { const b = e.target.closest('[data-ex]'); if (b) loadExample(b.dataset.ex); });
    $('#uiLang').addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (!b) return;
      state.ui = b.dataset.lang;
      writeStore('maltu_ui_lang', state.ui);
      renderAll();
    });
    renderAll();
  }

  window.MALTU_APP = { check, facts }; // for testing
  document.addEventListener('DOMContentLoaded', init);
})();

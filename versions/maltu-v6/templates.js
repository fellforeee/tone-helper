// MalTu v6: message templates (no AI API).
// Every message is built from sentence patterns written and checked by hand.
// What the user types in the slots is inserted exactly as typed, so numbers, dates and amounts never change.
//
// Speech levels (Korean):  f = 하십시오체 (-습니다)   p = 해요체 (-요)   c = 반말
// For English the same keys mean: f = formal, p = polite-friendly, c = casual.
// pick() looks up "level.tone" first, then "level", then "*.tone", then "*".

(function () {
  'use strict';

  // ---------- Korean helpers ----------

  // Does the last syllable have a final consonant (받침)? Needed for 을/를, 이/가, 은/는 ...
  // Returns 0 = no 받침, 1 = 받침, 2 = ㄹ 받침 (matters for 으로/로).
  function batchim(word) {
    let w = String(word || '').trim();
    w = w.replace(/\s*\([^)]*\)\s*$/, ''); // "파손(유리컵 2개)" -> look at "파손"
    w = w.replace(/[\s.,!?~'"’”)\]]+$/, '');
    const ch = w.slice(-1);
    if (!ch) return 0;
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const jong = (code - 0xac00) % 28;
      if (jong === 0) return 0;
      return jong === 8 ? 2 : 1; // 8 = ㄹ
    }
    // digits read in Sino-Korean: 영 일 이 삼 사 오 육 칠 팔 구
    const digit = { 0: 1, 1: 2, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 2, 8: 2, 9: 0 };
    if (ch in digit) return digit[ch];
    if (/[lr]$/i.test(ch)) return 2;
    if (/[mn]$/i.test(ch)) return 1;
    return 0;
  }

  // j('보고서', '을/를') -> '보고서를'
  function j(word, pair) {
    const [withB, withoutB] = pair.split('/');
    const b = batchim(word);
    if (pair === '으로/로') return word + (b === 1 ? '으로' : '로');
    return word + (b ? withB : withoutB);
  }

  // "내일 오후 3시" -> "내일 오후 3시까지 " ; empty -> ""
  function until(when) {
    const w = String(when || '').trim().replace(/까지$/, '').trim();
    return w ? w + '까지 ' : '';
  }

  // Korean reason must connect to the next sentence ("~해서, ...").
  // If the user wrote a noun ("발표 준비"), add "때문에".
  function clause(reason) {
    let r = String(reason || '').trim().replace(/[.,!?。]+$/, '');
    if (!r) return '';
    if (!/(서|에|니까|는데|은데|ㄴ데|고|며|라서|니)$/.test(r)) r += ' 때문에';
    return r + ', ';
  }

  // ---------- English helpers ----------
  function by(when) {
    const w = String(when || '').trim();
    if (!w) return '';
    return /^(by|before|until|no later than|on|at)\b/i.test(w) ? ' ' + w : ' by ' + w;
  }
  function sentence(text) {
    let t = String(text || '').trim();
    if (!t) return '';
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?]$/.test(t) ? t : t + '.';
  }
  function since(s) {
    const w = String(s || '').trim();
    if (!w) return '';
    return /^since\b/i.test(w) ? ' ' + w : ' since ' + w;
  }

  function pick(ctx, map) {
    const keys = [ctx.lvl + '.' + ctx.tone, ctx.lvl, '*.' + ctx.tone, '*'];
    for (const k of keys) if (map[k] !== undefined) return map[k];
    return '';
  }

  // ---------- greetings / closings ----------
  const GREETING = {
    ko(ctx, addr, alt) {
      if (ctx.lvl === 'f') return (addr ? addr + ', ' : '') + (alt ? '안녕하세요.' : '안녕하십니까.');
      if (ctx.lvl === 'p') return (addr ? addr + ', ' : '') + '안녕하세요.';
      if (!addr) return '';
      return /[가-힣]$/.test(addr) ? j(addr, '아/야') + ',' : addr + ',';
    },
    en(ctx, addr) {
      if (ctx.lvl === 'f') return addr ? 'Dear ' + addr + ',' : 'Hello,';
      if (ctx.lvl === 'p') return addr ? 'Hi ' + addr + ',' : 'Hello,';
      return addr ? 'Hey ' + addr + ',' : 'Hey,';
    },
  };

  const INTRO = {
    ko(ctx, intro) {
      if (!intro || ctx.lvl === 'c') return '';
      return ctx.lvl === 'f' ? intro + '입니다.' : j(intro, '이에요/예요') + '.';
    },
    en(ctx, intro) {
      if (!intro || ctx.lvl === 'c') return '';
      return 'This is ' + intro.replace(/[.]$/, '') + '.';
    },
  };

  const CLOSING = {
    ko: {
      A: {
        'f.soft': '바쁘신 와중에 읽어 주셔서 감사합니다.',
        'f.neutral': '확인 부탁드립니다. 감사합니다.',
        'f.firm': '확인 후 회신 부탁드립니다.',
        'p.soft': '바쁘실 텐데 읽어 주셔서 감사해요.',
        'p.neutral': '확인 부탁드려요. 감사합니다.',
        'p.firm': '확인하시고 답장 부탁드려요.',
        'c.soft': '고마워!',
        'c.neutral': '확인하면 답장 줘.',
        'c.firm': '확인하고 꼭 답장 줘.',
      },
      B: {
        f: '답변 기다리겠습니다. 감사합니다.',
        p: '답장 기다릴게요. 감사합니다.',
        c: '답장 기다릴게!',
      },
    },
    en: {
      A: {
        'f.soft': 'Thank you very much for your time and understanding.',
        'f.neutral': 'Thank you for your time.',
        'f.firm': 'I look forward to your reply.',
        'p.soft': 'Thanks so much for your understanding.',
        'p.neutral': 'Thank you.',
        'p.firm': 'Please let me know.',
        'c.soft': 'Thanks a lot!',
        'c.neutral': 'Let me know.',
        'c.firm': 'Please get back to me soon.',
      },
      B: {
        f: 'I look forward to hearing from you.',
        p: 'Looking forward to your reply.',
        c: 'Talk soon!',
      },
    },
  };

  // ---------- purposes ----------
  // Each purpose returns, per language: short, ctxA/ctxB (situation), coreA/coreB (the ask),
  // extras (optional extra sentences, full version only), and optional closing overrides.

  const PURPOSES = {
    // 부탁 · 문의
    request: {
      ko(ctx, s) {
        const w = until(s.when);
        const r = clause(s.reason);
        const coreA = pick(ctx, {
          'f.soft': `혹시 괜찮으시다면 ${w}${j(s.task, '을/를')} 부탁드려도 될지 여쭙고 싶습니다.`,
          'f.neutral': `${w}${j(s.task, '을/를')} 부탁드립니다.`,
          'f.firm': `${w}${j(s.task, '을/를')} 꼭 부탁드립니다.`,
          'p.soft': `혹시 괜찮으시면 ${w}${s.task} 부탁드려도 될까요?`,
          'p.neutral': `${w}${s.task} 부탁드려요.`,
          'p.firm': `${w}${s.task} 꼭 부탁드려요.`,
          'c.soft': `혹시 괜찮으면 ${w}${s.task} 좀 부탁해도 될까?`,
          'c.neutral': `${w}${s.task} 좀 부탁해.`,
          'c.firm': `${w}${s.task} 꼭 해 줘.`,
        });
        const coreB = pick(ctx, {
          f: `${w}${j(s.task, '이/가')} 가능하실지 문의드립니다.`,
          'f.firm': `${w}${j(s.task, '을/를')} 요청드립니다.`,
          p: `${w}${j(s.task, '이/가')} 가능할까요?`,
          'p.firm': `${w}${j(s.task, '을/를')} 요청드려요.`,
          c: `${w}${s.task} 가능할까?`,
          'c.firm': `${w}${s.task} 꼭 해 줘야 해.`,
        });
        return { short: coreA, coreA: r + coreA, coreB: r + coreB };
      },
      en(ctx, s) {
        const b = by(s.when);
        const coreA = pick(ctx, {
          'f.soft': `Would it be possible for you to ${s.task}${b}?`,
          'f.neutral': `Could you please ${s.task}${b}?`,
          'f.firm': `Please ${s.task}${b}.`,
          'p.soft': `If it's not too much trouble, could you ${s.task}${b}?`,
          'p.neutral': `Could you ${s.task}${b}?`,
          'p.firm': `Please ${s.task}${b}.`,
          'c.soft': `Could you ${s.task}${b} if you have time?`,
          'c.neutral': `Can you ${s.task}${b}?`,
          'c.firm': `I need you to ${s.task}${b}.`,
        });
        const coreB = pick(ctx, {
          f: `I would be grateful if you could ${s.task}${b}.`,
          'f.firm': `I would like to ask you to ${s.task}${b}.`,
          p: `I'd really appreciate it if you could ${s.task}${b}.`,
          'p.firm': `I need to ask you to ${s.task}${b}.`,
          c: `Would you be able to ${s.task}${b}?`,
          'c.firm': `Please make sure to ${s.task}${b}.`,
        });
        return { short: coreA, ctxA: sentence(s.reason), ctxB: sentence(s.reason), coreA, coreB };
      },
    },

    // 일정 변경 · 연장 요청
    extension: {
      ko(ctx, s) {
        const r = clause(s.reason).replace(/, $/, ' ');
        const when = s.original ? `${s.original}까지` : '기한 안에';
        const ctxA = pick(ctx, {
          f: `${r}${j(s.what, '을/를')} ${when} 마치기 어려울 것 같습니다.`,
          p: `${r}${j(s.what, '을/를')} ${when} 마치기 어려울 것 같아요.`,
          c: `${r}${s.what} ${when} 끝내기 힘들 것 같아.`,
        });
        const ctxB = pick(ctx, {
          f: `${r}${s.original ? s.original + '까지 ' : '정해진 기한까지 '}${j(s.what, '을/를')} 끝내기가 어려운 상황입니다.`,
          p: `${r}${s.original ? s.original + '까지 ' : '정해진 기한까지 '}${j(s.what, '을/를')} 끝내기가 어려운 상황이에요.`,
          c: `${r}${s.original ? s.original + '까지 ' : '기한까지 '}${s.what} 끝내기 힘든 상황이야.`,
        });
        const coreA = pick(ctx, {
          'f.soft': `혹시 괜찮으시다면 ${s.newDate}까지 기한을 연장해 주실 수 있을지 여쭙고 싶습니다.`,
          'f.neutral': `${s.newDate}까지 기한을 연장해 주실 수 있는지 여쭙고 싶습니다.`,
          'f.firm': `${s.newDate}까지 기한을 연장해 주시기를 요청드립니다.`,
          'p.soft': `혹시 괜찮으시면 ${s.newDate}까지 기한을 조금 늘려 주실 수 있을까요?`,
          'p.neutral': `${s.newDate}까지 기한을 연장해 주실 수 있을까요?`,
          'p.firm': `${s.newDate}까지 기한 연장을 부탁드려요.`,
          'c.soft': `혹시 괜찮으면 ${s.newDate}까지만 시간 좀 더 줄 수 있을까?`,
          'c.neutral': `${s.newDate}까지 미뤄 줄 수 있어?`,
          'c.firm': `${s.newDate}까지로 미뤄 줘.`,
        });
        const coreB = pick(ctx, {
          f: `${s.newDate}까지 마무리해도 괜찮을지 여쭤봐도 될까요?`,
          'f.firm': `${s.newDate}까지 마무리하는 것으로 일정 조정을 부탁드립니다.`,
          p: `${s.newDate}까지 마무리해도 괜찮을까요?`,
          'p.firm': `${s.newDate}까지로 일정 조정 부탁드려요.`,
          c: `${s.newDate}까지 해도 괜찮을까?`,
          'c.firm': `${s.newDate}까지로 일정 좀 바꿔 줘.`,
        });
        const short = pick(ctx, {
          'f.soft': `혹시 괜찮으시다면 ${s.what} 기한을 ${s.newDate}까지 연장해 주실 수 있을지 여쭙고 싶습니다.`,
          f: `${s.what} 기한을 ${s.newDate}까지 연장해 주실 수 있을지 여쭙고 싶습니다.`,
          'p.soft': `혹시 괜찮으시면 ${s.what} 기한을 ${s.newDate}까지 늘려 주실 수 있을까요?`,
          p: `${s.what} 기한을 ${s.newDate}까지 연장해 주실 수 있을까요?`,
          'c.soft': `혹시 괜찮으면 ${s.what} ${s.newDate}까지만 미뤄 줄 수 있을까?`,
          c: `${s.what} ${s.newDate}까지 미뤄 줄 수 있어?`,
        });
        return { short, ctxA, ctxB, coreA, coreB };
      },
      en(ctx, s) {
        const when = s.original ? `by ${s.original.replace(/^by\s+/i, '')}` : 'on time';
        const reason = sentence(s.reason);
        const ctxA = (reason ? reason + ' ' : '') + pick(ctx, {
          f: `I'm afraid I won't be able to finish ${s.what} ${when}.`,
          p: `I don't think I can finish ${s.what} ${when}.`,
          c: `I don't think I can get ${s.what} done ${when}.`,
        });
        const ctxB = (reason ? reason + ' ' : '') + pick(ctx, {
          f: `Because of this, completing ${s.what} ${when} would be very difficult.`,
          p: `So finishing ${s.what} ${when} is going to be hard.`,
          c: `So finishing ${s.what} ${when} is going to be tough.`,
        });
        const coreA = pick(ctx, {
          'f.soft': `Would it be possible to extend the deadline to ${s.newDate}?`,
          'f.neutral': `Could the deadline be extended to ${s.newDate}?`,
          'f.firm': `I would like to request an extension to ${s.newDate}.`,
          'p.soft': `Would it be okay to have until ${s.newDate}?`,
          'p.neutral': `Could I have until ${s.newDate}?`,
          'p.firm': `I need to ask for an extension to ${s.newDate}.`,
          'c.soft': `Would it be okay if I had until ${s.newDate}?`,
          'c.neutral': `Can I have until ${s.newDate}?`,
          'c.firm': `I need until ${s.newDate} for this.`,
        });
        const coreB = pick(ctx, {
          f: `I would be very grateful if I could have until ${s.newDate} to complete it.`,
          'f.firm': `I would appreciate it if the deadline could be moved to ${s.newDate}.`,
          p: `Would ${s.newDate} work for you instead?`,
          c: `Is ${s.newDate} okay instead?`,
          'c.firm': `Let's move it to ${s.newDate}.`,
        });
        const short = pick(ctx, {
          f: `Would it be possible to extend the deadline for ${s.what} to ${s.newDate}?`,
          p: `Could I have until ${s.newDate} for ${s.what}?`,
          c: `Can I have until ${s.newDate} for ${s.what}?`,
        });
        return { short, ctxA, ctxB, coreA, coreB };
      },
    },

    // 사과
    apology: {
      ko(ctx, s) {
        const coreA = pick(ctx, {
          'f.soft': `${s.what}에 대해 진심으로 사과드립니다.`,
          f: `${s.what}에 대해 사과드립니다.`,
          'p.soft': `${s.what}, 정말 죄송합니다.`,
          p: `${s.what}에 대해 죄송하게 생각해요.`,
          'c.soft': `${s.what} 진짜 미안해.`,
          c: `${s.what} 미안해.`,
        });
        const coreB = pick(ctx, {
          f: `${j(s.what, '으로/로')} 불편을 드려 죄송합니다.`,
          p: `${j(s.what, '으로/로')} 불편을 드려서 죄송해요.`,
          c: `${j(s.what, '으로/로')} 신경 쓰이게 해서 미안해.`,
        });
        const extras = s.fix
          ? [pick(ctx, {
              f: `앞으로는 ${s.fix}에 더 신경 쓰겠습니다.`,
              p: `앞으로는 ${s.fix}에 더 신경 쓸게요.`,
              c: `앞으로는 ${s.fix}에 더 신경 쓸게.`,
            })]
          : [];
        const closingA = pick(ctx, {
          'f.soft': '너그럽게 이해해 주시면 감사하겠습니다.',
          f: '양해 부탁드립니다.',
          p: '이해해 주셔서 감사해요.',
          c: '다시 한번 미안해.',
        });
        const closingB = pick(ctx, { f: '다시 한번 죄송합니다.', p: '다시 한번 죄송합니다.', c: '이해해 줘서 고마워.' });
        return { short: coreA, coreA, coreB, extras, extrasB: extras, closingA, closingB };
      },
      en(ctx, s) {
        const coreA = pick(ctx, {
          'f.soft': `I sincerely apologize for ${s.what}.`,
          f: `I apologize for ${s.what}.`,
          'p.soft': `I'm really sorry for ${s.what}.`,
          p: `I'm sorry for ${s.what}.`,
          'c.soft': `I'm so sorry for ${s.what}.`,
          c: `Sorry for ${s.what}.`,
        });
        const coreB = pick(ctx, {
          f: `Please accept my apologies for ${s.what}.`,
          p: `I feel bad about ${s.what}.`,
          c: `I feel bad about ${s.what}.`,
        });
        const extras = s.fix ? [`From now on, I will ${s.fix.replace(/[.]$/, '')}.`] : [];
        const closingA = pick(ctx, { f: 'Thank you for your understanding.', p: 'Thanks for understanding.', c: 'Sorry again!' });
        const closingB = pick(ctx, { f: 'Again, I apologize for the inconvenience.', p: 'Sorry again.', c: 'Thanks for understanding.' });
        return { short: coreA, coreA, coreB, extras, extrasB: extras, closingA, closingB };
      },
    },

    // 불만 제기
    complaint: {
      ko(ctx, s) {
        const w = until(s.when);
        const ctxA = pick(ctx, {
          f: `${s.issue} 건으로 연락드립니다.` + (s.since ? ` ${s.since}부터 해결되지 않고 있습니다.` : ''),
          p: `${s.issue} 건으로 연락드려요.` + (s.since ? ` ${s.since}부터 계속 해결이 안 되고 있어요.` : ''),
          c: `${s.issue} 때문에 연락했어.` + (s.since ? ` ${s.since}부터 계속 그대로야.` : ''),
        });
        const ctxB = pick(ctx, {
          f: s.since ? `${s.since}부터 ${s.issue} 문제가 계속되고 있어 연락드립니다.` : `${s.issue} 문제로 연락드립니다.`,
          p: s.since ? `${s.since}부터 ${s.issue} 문제가 계속돼서 연락드려요.` : `${s.issue} 문제로 연락드려요.`,
          c: s.since ? `${s.since}부터 ${s.issue} 문제가 계속돼서 말하는 건데,` : `${s.issue} 말인데,`,
        });
        const coreA = pick(ctx, {
          'f.soft': `번거로우시겠지만 ${w}${j(s.want, '을/를')} 부탁드려도 될까요?`,
          'f.neutral': `${w}${j(s.want, '을/를')} 부탁드립니다.`,
          'f.firm': `${w}${j(s.want, '을/를')} 요청드립니다.`,
          'p.soft': `번거로우시겠지만 ${w}${s.want} 부탁드려도 될까요?`,
          'p.neutral': `${w}${s.want} 부탁드려요.`,
          'p.firm': `${w}${s.want} 꼭 부탁드려요.`,
          'c.soft': `${w}${s.want} 해 줄 수 있을까?`,
          'c.neutral': `${w}${s.want} 부탁해.`,
          'c.firm': `${w}${s.want} 꼭 해 줘.`,
        });
        const coreB = pick(ctx, {
          f: `${w}${j(s.want, '이/가')} 가능할지 확인 부탁드립니다.`,
          'f.firm': `${w}${j(s.want, '이/가')} 이루어지도록 조치 부탁드립니다.`,
          p: `${w}${j(s.want, '이/가')} 가능한지 알려 주세요.`,
          c: `${w}${s.want} 가능한지 알려 줘.`,
        });
        // firm: a clear next step instead of a threat ("가만 안 있을 거예요")
        const extras = ctx.tone === 'firm'
          ? [pick(ctx, {
              f: '처리가 어려우시면 가능한 일정을 알려 주시기 바랍니다.',
              p: '어려우시면 언제 가능한지 알려 주세요.',
              c: '안 되면 언제 되는지 알려 줘.',
            })]
          : [];
        const short = pick(ctx, {
          f: `${s.issue} 건으로 ${w}${j(s.want, '을/를')} 부탁드립니다.`,
          p: `${s.issue} 건으로 ${w}${s.want} 부탁드려요.`,
          c: `${s.issue} 때문에 그런데, ${w}${s.want} 부탁해.`,
        });
        return { short, ctxA, ctxB, coreA, coreB, extras, extrasB: extras };
      },
      en(ctx, s) {
        const b = by(s.when);
        const sn = since(s.since);
        const ctxA = pick(ctx, {
          f: `I am writing to let you know that ${s.issue}${sn}.`,
          p: `I'm writing because ${s.issue}${sn}.`,
          c: `I wanted to check in because ${s.issue}${sn}.`,
        });
        const ctxB = pick(ctx, {
          f: `I would like to report that ${s.issue}${sn}.`,
          p: `I wanted to let you know that ${s.issue}${sn}.`,
          c: `Just so you know, ${s.issue}${sn}.`,
        });
        const coreA = pick(ctx, {
          'f.soft': `Would it be possible to ${s.want}${b}?`,
          'f.neutral': `Could you please ${s.want}${b}?`,
          'f.firm': `Please ${s.want}${b}.`,
          'p.soft': `If possible, could you ${s.want}${b}?`,
          'p.neutral': `Could you ${s.want}${b}?`,
          'p.firm': `Please ${s.want}${b}.`,
          'c.soft': `Could you ${s.want}${b}?`,
          'c.neutral': `Can you ${s.want}${b}?`,
          'c.firm': `Please ${s.want}${b}.`,
        });
        const coreB = pick(ctx, {
          f: `I would appreciate it if you could ${s.want}${b}.`,
          p: `It would be great if you could ${s.want}${b}.`,
          c: `It'd help a lot if you could ${s.want}${b}.`,
        });
        const extras = ctx.tone === 'firm'
          ? [pick(ctx, {
              f: 'If that is not possible, please let me know when it can be done.',
              p: "If that's not possible, please let me know when it can be done.",
              c: "If you can't, tell me when you can.",
            })]
          : [];
        const short = sentence(s.issue + sn) + ' ' + pick(ctx, {
          f: `Could you please ${s.want}${b}?`,
          p: `Could you ${s.want}${b}?`,
          c: `Can you ${s.want}${b}?`,
        });
        return { short, ctxA, ctxB, coreA, coreB, extras, extrasB: extras };
      },
    },

    // 정산 · 금액 요청
    payment: {
      ko(ctx, s) {
        const w = until(s.when);
        const r = clause(s.reason);
        const money = `${s.forWhat} ${s.amount}`;
        const coreA = pick(ctx, {
          'f.soft': `번거로우시겠지만 ${w}${money} 입금을 부탁드려도 될까요?`,
          'f.neutral': `${w}${money} 입금 부탁드립니다.`,
          'f.firm': `${w}${money} 입금을 꼭 부탁드립니다.`,
          'p.soft': `혹시 괜찮으시면 ${w}${money} 보내 주실 수 있을까요?`,
          'p.neutral': `${w}${money} 입금 부탁드려요.`,
          'p.firm': `${w}${money} 꼭 입금 부탁드려요.`,
          'c.soft': `${w || '시간 될 때 '}${money} 보내 줄 수 있어?`,
          'c.neutral': `${w}${money} 보내 줘.`,
          'c.firm': `${w}${money} 꼭 보내 줘.`,
        });
        const coreB = pick(ctx, {
          f: `${w}${money} 입금이 가능하실지 확인 부탁드립니다.`,
          'f.firm': `${w}${money} 입금을 요청드립니다.`,
          p: `${w}${money} 입금 가능하실까요?`,
          'p.firm': `${w}${money} 입금 요청드려요.`,
          c: `${w || '편할 때 '}${money} 보내 줄 수 있을까?`,
          'c.firm': `${w}${money} 보내 주면 좋겠어.`,
        });
        const extras = ctx.tone === 'firm'
          ? [pick(ctx, {
              f: '기한 내 어려우시면 언제 가능하신지 알려 주시기 바랍니다.',
              p: '어려우시면 언제 가능한지 알려 주세요.',
              c: '어려우면 언제 되는지 알려 줘.',
            })]
          : [];
        return { short: coreA, coreA: r + coreA, coreB: r + coreB, extras, extrasB: extras };
      },
      en(ctx, s) {
        const b = by(s.when);
        const money = `${s.amount} for ${s.forWhat}`;
        const coreA = pick(ctx, {
          'f.soft': `Would it be possible to send ${money}${b}?`,
          'f.neutral': `Could you please send ${money}${b}?`,
          'f.firm': `Please send ${money}${b}.`,
          'p.soft': `When you get a chance, could you send ${money}${b}?`,
          'p.neutral': `Could you send ${money}${b}?`,
          'p.firm': `Please send ${money}${b}.`,
          'c.soft': b ? `Could you send me ${money}${b}?` : `Whenever you have time, could you send me ${money}?`,
          'c.neutral': `Can you send me ${money}${b}?`,
          'c.firm': `Please send me ${money}${b}.`,
        });
        const coreB = pick(ctx, {
          f: `I would appreciate it if you could transfer ${money}${b}.`,
          p: `It would be great if you could transfer ${money}${b}.`,
          c: `Could you transfer ${money}${b}?`,
        });
        const extras = ctx.tone === 'firm'
          ? [pick(ctx, {
              f: 'If that is not possible, please let me know when you can send it.',
              p: "If that's not possible, please let me know when you can send it.",
              c: "If you can't, just tell me when you can.",
            })]
          : [];
        return { short: coreA, ctxA: sentence(s.reason), ctxB: sentence(s.reason), coreA, coreB, extras, extrasB: extras };
      },
    },

    // 거절
    decline: {
      ko(ctx, s) {
        const r = clause(s.reason);
        const coreA = pick(ctx, {
          'f.soft': `아쉽지만 ${j(s.what, '은/는')} 어려울 것 같습니다.`,
          'f.neutral': `${j(s.what, '은/는')} 어려울 것 같습니다.`,
          'f.firm': `${j(s.what, '은/는')} 어렵습니다.`,
          'p.soft': `아쉽지만 ${j(s.what, '은/는')} 어려울 것 같아요.`,
          'p.neutral': `${j(s.what, '은/는')} 어려울 것 같아요.`,
          'p.firm': `${j(s.what, '은/는')} 어려워요.`,
          'c.soft': `미안한데 ${j(s.what, '은/는')} 좀 힘들 것 같아.`,
          'c.neutral': `${j(s.what, '은/는')} 힘들 것 같아.`,
          'c.firm': `${j(s.what, '은/는')} 안 될 것 같아.`,
        });
        const coreB = pick(ctx, {
          f: `${j(s.what, '은/는')} 이번에는 응하기 어려울 것 같습니다.`,
          'f.firm': `${j(s.what, '은/는')} 받아들이기 어렵습니다.`,
          p: `${j(s.what, '은/는')} 이번에는 어렵겠어요.`,
          c: `${j(s.what, '은/는')} 이번엔 패스할게.`,
        });
        const extras = s.alt
          ? [pick(ctx, { f: `대신 ${j(s.alt, '은/는')} 가능합니다.`, p: `대신 ${j(s.alt, '은/는')} 가능해요.`, c: `대신 ${j(s.alt, '은/는')} 괜찮아.` })]
          : [];
        return { short: coreA, coreA: r + coreA, coreB: r + coreB, extras, extrasB: extras };
      },
      en(ctx, s) {
        const coreA = pick(ctx, {
          'f.soft': `I'm afraid I won't be able to ${s.what}.`,
          'f.neutral': `I will not be able to ${s.what}.`,
          'f.firm': `I am unable to ${s.what}.`,
          'p.soft': `Unfortunately, I don't think I can ${s.what}.`,
          'p.neutral': `I won't be able to ${s.what}.`,
          'p.firm': `I can't ${s.what}.`,
          'c.soft': `Sorry, I don't think I can ${s.what}.`,
          'c.neutral': `I can't ${s.what}.`,
          'c.firm': `I'm not able to ${s.what}.`,
        });
        const coreB = pick(ctx, {
          f: `Unfortunately, it will not be possible for me to ${s.what}.`,
          p: `I'm afraid that won't work for me. I can't ${s.what}.`,
          c: `I'll have to pass on this one. I can't ${s.what}.`,
        });
        const extras = s.alt ? [`However, ${s.alt.replace(/[.]$/, '')}.`] : [];
        return { short: coreA, ctxA: sentence(s.reason), ctxB: sentence(s.reason), coreA, coreB, extras, extrasB: extras };
      },
    },

    // 추가 업무 거절
    extra_work: {
      ko(ctx, s) {
        const r = clause(s.reason);
        const coreA = pick(ctx, {
          'f.soft': `아쉽지만 ${j(s.task, '은/는')} 어려울 것 같습니다.`,
          'f.neutral': `${j(s.task, '은/는')} 이번에는 맡기 어려울 것 같습니다.`,
          'f.firm': `${j(s.task, '은/는')} 맡기 어렵습니다.`,
          'p.soft': `아쉽지만 ${j(s.task, '은/는')} 어려울 것 같아요.`,
          'p.neutral': `${j(s.task, '은/는')} 이번에는 맡기 어려울 것 같아요.`,
          'p.firm': `${j(s.task, '은/는')} 맡기 어려워요.`,
          'c.soft': `미안한데 ${j(s.task, '은/는')} 좀 힘들 것 같아.`,
          'c.neutral': `${j(s.task, '은/는')} 이번엔 못 할 것 같아.`,
          'c.firm': `${j(s.task, '은/는')} 못 해.`,
        });
        const coreB = pick(ctx, {
          f: `현재 일정으로는 ${j(s.task, '을/를')} 진행하기 어렵습니다.`,
          p: `지금 일정으로는 ${j(s.task, '을/를')} 하기 어려워요.`,
          c: `지금은 ${s.task}까지 할 여유가 없어.`,
        });
        const extras = s.alt
          ? [pick(ctx, { f: `대신 ${j(s.alt, '은/는')} 가능합니다.`, p: `대신 ${j(s.alt, '은/는')} 가능해요.`, c: `대신 ${j(s.alt, '은/는')} 할 수 있어.` })]
          : [];
        return { short: coreA, coreA: r + coreA, coreB: r + coreB, extras, extrasB: extras };
      },
      en(ctx, s) {
        const coreA = pick(ctx, {
          'f.soft': `Unfortunately, I won't be able to ${s.task}.`,
          'f.neutral': `I won't be able to ${s.task} this time.`,
          'f.firm': `I am not able to ${s.task}.`,
          'p.soft': `Unfortunately, I don't think I can ${s.task}.`,
          'p.neutral': `I won't be able to ${s.task} this time.`,
          'p.firm': `I can't ${s.task}.`,
          'c.soft': `Sorry, I don't think I can ${s.task}.`,
          'c.neutral': `I can't ${s.task} this time.`,
          'c.firm': `I can't ${s.task}.`,
        });
        const coreB = pick(ctx, {
          f: `With my current schedule, it will not be possible for me to ${s.task}.`,
          p: `With my current schedule, I can't ${s.task}.`,
          c: `I don't have time to ${s.task} right now.`,
        });
        const extras = s.alt ? [`However, ${s.alt.replace(/[.]$/, '')}.`] : [];
        return { short: coreA, ctxA: sentence(s.reason), ctxB: sentence(s.reason), coreA, coreB, extras, extrasB: extras };
      },
    },
  };

  // ---------- assemble the three versions ----------
  function build(lang, purposeKey, ctx, slots, addr, intro) {
    const s = {};
    for (const k in slots) s[k] = String(slots[k] || '').trim();
    const P = PURPOSES[purposeKey][lang](ctx, s);
    const greet = GREETING[lang](ctx, addr, false);
    const greetB = GREETING[lang](ctx, addr, true);
    const me = INTRO[lang](ctx, intro);
    const closeA = P.closingA || pick(ctx, CLOSING[lang].A);
    const closeB = P.closingB || pick(ctx, CLOSING[lang].B);
    const sp = ' ';

    // Korean: "안녕하세요. 302호 세입자예요." on one line. English: greeting line, then "This is ..." starts the body.
    const head = (g) => (lang === 'ko' ? [g, me].filter(Boolean).join(sp) : g);
    const body = (parts) => (lang === 'en' && me ? [me] : []).concat(parts).filter(Boolean).join(sp);

    // short: one or two sentences, ready for KakaoTalk / SMS
    let short = P.short;
    if (addr) {
      if (lang === 'ko') short = (ctx.lvl === 'c' ? GREETING.ko(ctx, addr) : addr + ',') + sp + short;
      else short = (ctx.lvl === 'f' ? addr + ', ' : ctx.lvl === 'p' ? 'Hi ' + addr + ', ' : 'Hey ' + addr + ', ') + short.charAt(0).toLowerCase() + short.slice(1);
    }
    if (lang === 'en' && addr && /^I\b|^I'/.test(P.short)) short = short.replace(/, i\b/, ', I');

    const full = [head(greet), body([P.ctxA, P.coreA].concat(P.extras || [])), closeA].filter(Boolean).join('\n');
    const alt = [head(greetB), body([P.ctxB, P.coreB].concat(P.extrasB || [])), closeB].filter(Boolean).join('\n');
    return { short, full, alt };
  }

  window.MALTU_TEMPLATES = { build, batchim, j, PURPOSE_KEYS: Object.keys(PURPOSES) };
})();

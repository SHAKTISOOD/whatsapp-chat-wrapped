// Chat Wrapped core: turns a WhatsApp export into numbers. No network calls anywhere.
(function (root) {
  const CLEAN = /[\u200e\u200f\u202a-\u202e\ufeff]/g;
  const LINE = /^(\[)?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4}),?\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([ap]\.?\s?m\.?)?(\]\s*|\s+[-–]\s+)(.*)$/i;
  const MEDIA = /<media omitted>|\b(image|video|video note|sticker|gif|audio|document|contact card) omitted|\(file attached\)|<attached:/i;
  const GONE = /^(this message was deleted|you deleted this message)/i;
  const SYSTEM = /end-to-end encrypted|created (this )?group|disappearing messages|security code/i;
  const EMOJI = /\u2764\ufe0f?|(?:\p{RI}\p{RI}|\p{Emoji_Presentation}|\p{Extended_Pictographic}\ufe0f)\p{Emoji_Modifier}?(?:\u200d\p{Extended_Pictographic}\ufe0f?\p{Emoji_Modifier}?)*/gu;
  const STOP = new Set(('the and you for that this with are was but not have has had just what when where who how why can will would should could from they them then than there here your our out all any get got its it\'s i\'m im don\'t dont yes yeah okay one also too now like about been were his her she him did does let more some see ' +
    'hai hain hoon tha thi the nahi nhi kya kyu kyun aur bhi toh koi kar karo raha rha rahe rhe rahi rhi mein main mai mera meri tera teri tum hum aap yaar bhai par pe ko ka ki ke se woh wo yeh ye ab hi ho gaya gya kal aaj abhi kuch sab bas haan haa han message deleted edited https http www com').split(' '));

  // Android and iPhone exports, 12 h and 24 h clocks, day-first, month-first and year-first dates.
  function parse(text) {
    const rows = [];
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.replace(CLEAN, '').replace(/[\u202f\u00a0]/g, ' ');
      const m = LINE.exec(line);
      if (m && !!m[1] === m[9].startsWith(']')) rows.push(m);
      else if (rows.length) rows[rows.length - 1][10] += '\n' + line;
    }
    let dayFirst = true;
    if (rows.some(r => +r[2] > 12 && r[2].length < 3)) dayFirst = true;
    else if (rows.some(r => +r[3] > 12)) dayFirst = false;
    else { // ambiguous: chats run forward in time, so keep the order with fewer jumps back
      const jumps = d => { let n = 0, p = -Infinity; for (const r of rows) { const t = stamp(r, d); if (t < p) n++; p = t; } return n; };
      dayFirst = jumps(true) <= jumps(false);
    }
    const out = [];
    for (const r of rows) {
      const s = /^([^\n]+?):(?:[ \n]|$)([\s\S]*)$/.exec(r[10]);
      if (!s || /["“]| (changed|created|added|removed|pinned) /.test(s[1]) || SYSTEM.test(s[2])) continue;
      const t = stamp(r, dayFirst);
      if (!isNaN(t)) out.push({ t, who: s[1].replace(/^~\s*/, '').trim(), text: s[2].trim() });
    }
    return out;
  }
  function stamp(r, dayFirst) {
    let a = +r[2], b = +r[3], c = +r[4], y, mo, d;
    if (r[2].length === 4) { y = a; mo = b; d = c; }
    else { y = c < 100 ? 2000 + c : c; [d, mo] = dayFirst ? [a, b] : [b, a]; }
    let h = +r[5];
    if (r[8]) h = h % 12 + (/^p/i.test(r[8]) ? 12 : 0);
    return new Date(y, mo - 1, d, h, +r[6], +(r[7] || 0)).getTime();
  }

  const LAUGH = /\b(?:a*ha(?:ha)+h*|lo+l|lmao|rofl)\b|[😂🤣]/iu;
  const PLAN = /\b(plan|kab|kahan|trip|meet|meeting|milte|chalo|chalte|movie|party|weekend|when|where|tickets?|tonight|tomorrow)\b/i;
  const tokens = t => t.replace(/https?:\/\/\S+/g, '').toLowerCase().match(/[\p{L}\p{M}][\p{L}\p{M}'’]*/gu) || [];
  const useful = w => w.length > 2 && !STOP.has(w.replace('’', "'"));
  const top = (map, n) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);
  const median = a => { if (!a.length) return null; a = [...a].sort((x, y) => x - y); const i = a.length >> 1; return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2; };
  const dayNo = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const GAP = 6 * 36e5; // six quiet hours = a new conversation

  function analyse(msgs) {
    const P = new Map(), emoji = new Map(), words = new Map(), days = new Map();
    const months = Array(12).fill(0), hours = Array(24).fill(0), heat = Array.from({ length: 7 }, () => Array(24).fill(0));
    const allGaps = []; let other = null, wordCount = 0, media = 0, deleted = 0, laughs = 0, plans = 0, silence = { ms: 0 }, prev = null;
    for (const m of msgs) {
      let p = P.get(m.who);
      if (!p) P.set(m.who, p = { name: m.who, msgs: 0, words: 0, texts: 0, night: 0, starts: 0, emoji: 0, media: 0, deleted: 0, gaps: [], funny: 0, plans: 0, days: new Set(), dow: Array(7).fill(0), em: new Map() });
      const d = new Date(m.t), h = d.getHours();
      p.msgs++; months[d.getMonth()]++; hours[h]++; heat[(d.getDay() + 6) % 7][h]++;
      if (h < 5) p.night++;
      const k = dayNo(m.t); days.set(k, (days.get(k) || 0) + 1); p.days.add(k); p.dow[(d.getDay() + 6) % 7]++;
      if (!prev || m.t - prev.t > GAP) p.starts++;
      if (prev) {
        const g = m.t - prev.t;
        if (g > silence.ms) silence = { ms: g, from: prev.t, by: m.who };
        if (prev.who !== m.who && g >= 0 && g <= GAP) { p.gaps.push(g / 6e4); allGaps.push(g / 6e4); }
        if (prev.who !== m.who) other = prev;
      }
      prev = m;
      if (MEDIA.test(m.text)) { media++; p.media++; continue; }
      if (GONE.test(m.text)) { deleted++; p.deleted++; continue; }
      const body = m.text.replace(/https?:\/\/\S+/g, '');
      for (let e of body.match(EMOJI) || []) {
        if (e[0] === '\u2764' && e.length < 3) e = '\u2764\ufe0f';
        emoji.set(e, (emoji.get(e) || 0) + 1); p.em.set(e, (p.em.get(e) || 0) + 1); p.emoji++;
      }
      if (LAUGH.test(body)) { laughs++; if (other && m.t - other.t < 6e5) P.get(other.who).funny++; } // the laugh credits whoever spoke before
      if (PLAN.test(body)) { plans++; p.plans++; }
      const ws = tokens(body);
      wordCount += ws.length; p.words += ws.length; p.texts++;
      for (const w of ws) if (useful(w)) words.set(w, (words.get(w) || 0) + 1);
    }
    const people = [...P.values()].map(p => ({ ...p, reply: p.gaps.length >= 5 ? median(p.gaps) : null, avg: p.texts ? p.words / p.texts : 0, topEmoji: top(p.em, 1)[0]?.[0] || '' })).sort((a, b) => b.msgs - a.msgs);
    let streak = 0, run = 0, last = null;
    for (const k of [...days.keys()].sort((a, b) => a - b)) { run = k - 1 === last ? run + 1 : 1; streak = Math.max(streak, run); last = k; }
    const busy = top(days, 1)[0];
    return { total: msgs.length, wordCount, media, deleted, laughs, plans, reply: median(allGaps), starts: people.reduce((a, p) => a + p.starts, 0), people, months, hours, heat, streak, activeDays: days.size, silence,
      busiest: busy && { t: busy[0] * 864e5, n: busy[1] }, emoji: top(emoji, 8), words: top(words, 12), first: msgs[0]?.t, last: msgs.at(-1)?.t };
  }

  // Bars that suit the length of the chat: days, months, quarters or years.
  function timeline(msgs) {
    const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), a = new Date(msgs[0].t), b = new Date(msgs.at(-1).t);
    const span = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1, daily = dayNo(b) - dayNo(a) < 31;
    const step = span <= 18 ? 1 : span <= 60 ? 3 : 12, unit = daily ? 'day' : { 1: 'month', 3: 'quarter', 12: 'year' }[step];
    const key = t => { const d = new Date(t); return daily ? dayNo(t) : Math.floor((d.getFullYear() * 12 + d.getMonth()) / step); };
    const k0 = key(a), out = [];
    for (let k = k0; k <= key(b); k++) {
      const d = daily ? new Date(k * 864e5) : null, y = Math.floor(k * step / 12), m = k * step % 12;
      out.push({ n: 0, short: daily ? String(d.getUTCDate()) : step === 12 ? String(y) : step === 3 ? 'Q' + (m / 3 + 1) : M[m][0],
        name: daily ? `${d.getUTCDate()} ${M[d.getUTCMonth()]}` : step === 12 ? String(y) : step === 3 ? `${M[m]} to ${M[m + 2]} ${y}` : `${M[m]} ${y}` });
    }
    for (const m of msgs) { const o = out[key(m.t) - k0]; if (o) o.n++; }
    return { unit, bars: out };
  }

  function awards(s) {
    const floor = Math.max(5, s.total * 0.01), A = [];
    const best = (f, ok = () => true) => s.people.filter(p => p.msgs >= floor && ok(p) && f(p) !== null).sort((a, b) => f(b) - f(a))[0];
    const add = (p, key, v) => p && A.push({ name: p.name, key, v: v(p) });
    add(best(p => p.night, p => p.night), 'night', p => [p.night]);
    add(best(p => p.avg), 'long', p => [p.avg.toFixed(1)]);
    add(best(p => p.starts, p => p.starts), 'start', p => [p.starts]);
    if (s.people.filter(p => p.reply !== null).length > 1) {
      add(best(p => p.reply === null ? null : -p.reply), 'fast', p => [p.reply]);
      add(best(p => p.reply), 'slow', p => [p.reply]);
    }
    add(best(p => p.emoji / p.msgs, p => p.emoji), 'emoji', p => [p.emoji, p.topEmoji]);
    add(best(p => p.deleted, p => p.deleted), 'gone', p => [p.deleted]);
    if (s.people.length > 2) add(s.people.at(-1), 'quiet', p => [p.msgs]);
    return A;
  }

  // The group's type is the trait furthest above a hand-set "ordinary chat" level.
  function personality(s) {
    const span = Math.max(1, dayNo(s.last) - dayNo(s.first) + 1), pct = x => Math.round(x * 100);
    const night = s.hours.slice(0, 5).reduce((a, b) => a + b) / s.total, texts = Math.max(1, s.total - s.media - s.deleted);
    const T = [['night', night / .08, pct(night)], ['plans', s.plans / texts / .1, s.plans], ['laugh', s.laughs / texts / .15, pct(s.laughs / texts)],
      ['essay', s.wordCount / texts / 11, (s.wordCount / texts).toFixed(1)], ['media', s.media / s.total / .18, pct(s.media / s.total)],
      ['solo', s.people[0].msgs / s.total / Math.max(.45, 1.6 / s.people.length), pct(s.people[0].msgs / s.total)],
      ['fast', s.reply === null ? 0 : 2.5 / Math.max(1, s.reply), s.reply], ['steady', s.activeDays / span / .93 * (span > 30), pct(s.activeDays / span)]];
    const [key, , v] = T.sort((a, b) => b[1] - a[1])[0];
    return { key, v };
  }

  // Exports drop the quoted-reply link, so "answered" means spoke next, within six hours.
  function network(msgs, people) {
    const names = people.slice(0, 10).map(p => p.name), E = new Map(); let prev = null;
    for (const m of msgs) {
      if (prev && prev.who !== m.who && m.t - prev.t <= GAP) {
        const a = names.indexOf(prev.who), b = names.indexOf(m.who);
        if (a >= 0 && b >= 0) { const k = Math.min(a, b) * 10 + Math.max(a, b); E.set(k, (E.get(k) || 0) + 1); }
      }
      prev = m;
    }
    return { names, sizes: people.slice(0, 10).map(p => p.msgs), edges: top(E, 45).map(([k, n]) => ({ a: Math.floor(k / 10), b: k % 10, n })) };
  }

  const clamp = (x, a, b) => Math.round(Math.min(b, Math.max(a, x)));
  function report(s) {
    const ok = s.people.filter(p => p.msgs >= 5), hi = f => Math.max(1e-9, ...ok.map(f)), fun = p => p.funny / p.msgs, plan = p => p.plans / p.msgs, F = hi(fun), L = hi(plan);
    const R = ok.slice(0, 30).map(p => {
      const m = { speed: p.reply === null ? 35 : clamp(100 - 12 * Math.log2(1 + p.reply), 5, 100), humour: clamp(35 + 65 * fun(p) / F, 0, 100), planning: clamp(35 + 65 * plan(p) / L, 0, 100), loyalty: clamp(100 * p.days.size / s.activeDays, 5, 100) };
      return { name: p.name, marks: m, total: Math.round(Object.values(m).reduce((a, x) => a + x, 0) / 4) };
    }).sort((a, b) => b.total - a.total);
    // Remarks compare each person with the group's average in that subject, so one weak subject does not label everyone.
    const avg = k => R.reduce((a, r) => a + r.marks[k], 0) / R.length;
    R.forEach((r, i) => {
      const e = Object.keys(r.marks).sort((a, b) => (r.marks[a] - avg(a)) - (r.marks[b] - avg(b)));
      r.worst = i === 0 && r.total >= 75 ? 'top' : e[0]; r.best = e[3];
    });
    return R;
  }

  // Words that several people used, crowded into a single month.
  function jokes(msgs) {
    const W = new Map(), size = new Map(); let all = 0;
    for (const m of msgs) {
      if (MEDIA.test(m.text) || GONE.test(m.text)) continue;
      const d = new Date(m.t), k = d.getFullYear() * 12 + d.getMonth();
      size.set(k, (size.get(k) || 0) + 1); all++;
      for (const w of new Set(tokens(m.text))) if (useful(w) && w.length > 3) {
        let o = W.get(w); if (!o) W.set(w, o = { n: 0, by: new Map() });
        o.n++; let q = o.by.get(k); if (!q) o.by.set(k, q = { n: 0, who: new Set() }); q.n++; q.who.add(m.who);
      }
    }
    const out = [];
    if (size.size > 1) for (const [w, o] of W) for (const [k, q] of o.by) {
      const share = q.n / o.n, usual = size.get(k) / all;
      if (q.n >= 5 && q.who.size > 1 && share > .5 && share / usual > 3) out.push({ word: w, n: q.n, total: o.n, t: new Date(Math.floor(k / 12), k % 12, 1).getTime(), score: q.n * Math.log(share / usual) });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 6);
  }

  function predictions(s, msgs) {
    const out = [], maxAt = a => a.indexOf(Math.max(...a)), dow = s.heat.map(r => r.reduce((a, b) => a + b)), d = maxAt(dow);
    out.push({ key: 'next', v: [d, maxAt(s.heat[d])], why: [Math.round(dow[d] / s.total * 100)] });
    const st = [...s.people].sort((a, b) => b.starts - a.starts)[0];
    out.push({ key: 'open', who: st.name, v: [], why: [Math.round(st.starts / s.starts * 100)] });
    const q = [...s.people].reverse().find(p => p.msgs >= 5);
    if (q && s.people.length > 1) { const k = maxAt(q.dow); out.push({ key: 'show', who: q.name, v: [k], why: [Math.round(q.dow[k] / q.msgs * 100)] }); }
    if (s.emoji[0]) out.push({ key: 'emoji', v: [s.emoji[0][0]], why: [Math.round(s.emoji[0][1] / s.people.reduce((a, p) => a + p.emoji, 0) * 100)] });
    const days = Math.min(90, dayNo(s.last) - dayNo(s.first) + 1), pace = msgs.filter(m => m.t > s.last - days * 864e5).length / days;
    const step = s.total < 1000 ? 100 : s.total < 1e4 ? 1000 : 1e4, goal = (Math.floor(s.total / step) + 1) * step, left = (goal - s.total) / pace;
    if (left < 1500) out.push({ key: 'goal', v: [goal, s.last + left * 864e5], why: [pace.toFixed(1)] });
    return out;
  }

  function battle(a, b) {
    const f = s => { const texts = Math.max(1, s.total - s.media - s.deleted); return {
      active: s.total / (dayNo(s.last) - dayNo(s.first) + 1), funny: s.laughs / texts * 100, fast: s.reply, emoji: s.people.reduce((x, p) => x + p.emoji, 0) / texts * 100,
      night: s.hours.slice(0, 5).reduce((x, y) => x + y) / s.total * 100 }; };
    const A = f(a), B = f(b);
    return Object.keys(A).map(key => { const q = v => v === null ? null : key === 'active' ? Math.round(v * 10) / 10 : Math.round(v), x = q(A[key]), y = q(B[key]); return { key, a: x, b: y, win: x === y || x === null || y === null ? 0 : (x > y) !== (key === 'fast') ? 1 : 2 }; });
  }

  function quiz(msgs, rounds = 10, rnd = Math.random) {
    const seen = new Map(), names = [...new Set(msgs.map(m => m.who))];
    if (names.length < 2) return [];
    for (const m of msgs) { const o = seen.get(m.text); if (!o) seen.set(m.text, { m, who: new Set([m.who]) }); else o.who.add(m.who); }
    const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(rnd() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Skip media, links, long numbers (phones, codes) and lines more than one person sent.
    const good = [...seen.values()].filter(o => o.who.size === 1 && o.m.text.length > 11 && o.m.text.length < 200 && !MEDIA.test(o.m.text) && !GONE.test(o.m.text) && !/https?:|www\.|\S+@\S+|\d[\d\s-]{4,}\d/.test(o.m.text)).map(o => o.m);
    const by = new Map(); for (const m of mix(good)) by.has(m.who) ? by.get(m.who).push(m) : by.set(m.who, [m]);
    const out = []; while (out.length < rounds && by.size) for (const [w, l] of mix(by)) { if (out.length < rounds) out.push(l.pop()); if (!l.length) by.delete(w); }
    return mix(out).map(m => ({ text: m.text, t: m.t, who: m.who, options: mix([m.who, ...mix(names.filter(x => x !== m.who)).slice(0, 3)]) }));
  }

  // A phone's "export without media" is often a .zip holding one .txt file.
  async function unzipText(buf) {
    const v = new DataView(buf); let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('bad zip');
    let p = v.getUint32(e + 16, true), best = null;
    for (let i = v.getUint16(e + 10, true); i--;) {
      const size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true);
      const name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl));
      if (/\.txt$/i.test(name) && (!best || /chat/i.test(name) && full > best.full)) best = { name, size, full, method: v.getUint16(p + 10, true), at: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    if (!best) throw Error('no txt');
    const start = best.at + 30 + v.getUint16(best.at + 26, true) + v.getUint16(best.at + 28, true);
    const part = new Blob([new Uint8Array(buf, start, best.size)]);
    return best.method === 0 ? part.text() : new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }

  // Invented chat, written in the real export format so the sample goes through the same parser.
  function sample(year, rival) {
    let seed = rival ? year + 50 : year; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)];
    const who = rival ? [['Tanvi', 40, 9], ['Dev', 30, 20], ['Ishaan', 20, 12], ['Priya', 10, 30]] : [['Meera', 34, 2], ['Kabir', 27, 6], ['Aarav', 20, 14], ['Zoya', 14, 4], ['Rohan', 5, 70]];
    const lines = ['assignment submit kiya kisi ne?', 'bro the deadline is tonight 😭', 'canteen chalo', 'attendance kitni hai teri', '😂😂😂', 'hahaha I am done', 'who has the notes for unit 3?', 'sending now', 'movie plan this weekend?', 'I am in 🔥', 'exam postponed!! 🎉', 'my code runs, no idea why 💀', 'maggi at midnight?', 'coming in 5 minutes', 'you said that an hour ago 😂', 'happy birthday!! ❤️🎂', 'project meeting at library', 'proxy laga dena please 🙏', 'lol no', 'okay so listen, the professor changed the project format again and we need to redo the entire report before Friday', 'goa trip kab hoga', 'never 😂', 'wifi down again', '<Media omitted>', '<Media omitted>', 'This message was deleted', 'good night ❤️', 'semester khatam!! 🎉🔥'];
    const own = { Meera: ['guys please be on time for once', 'I made a list, please check it', 'who is awake? I cannot sleep', 'calling everyone in five minutes'],
      Kabir: ['bhai ek kaam karte hain, goa chalte hain 🔥', 'trust me bro, I know a shortcut 😂', 'send memes not notes', 'I will start studying from Monday'],
      Aarav: ['technically the bus was not late, we were early for the next one', 'I read the entire syllabus and I have some concerns'],
      Zoya: ['there is a cute dog outside the library ❤️', 'I brought extra snacks for everyone', 'proud of us honestly ❤️'],
      Rohan: ['just saw this, what happened?', 'sorry I was sleeping 😭', 'wait we had an exam today?'] };
    const fad = { 1: ['samosagate continues 😂', 'never forget samosagate'], 4: ['the penguin is back', 'penguin walk to class 😂'], 8: ['ask lambu sir', 'lambu sir strikes again 💀'], 10: ['dhinchak presentation tomorrow', 'full dhinchak mode 🔥'] };
    const load = [5, 6, 4, 8, 10, 6, 5, 8, 9, 11, 13, 12], out = [], p2 = n => String(n).padStart(2, '0');
    const start = new Date(year, 0, 1).getTime();
    for (let d = 0; d < 356; d++) {
      const day = new Date(start); day.setDate(1 + d);
      if (d > 160 && d < 168) continue;
      const n = Math.round(load[day.getMonth()] * (0.4 + R() * 1.5)); let t = new Date(day).setHours(pick([9, 13, 17, 20, 21, 22, 22]), Math.floor(R() * 60)), last;
      for (let i = 0; i < n; i++) {
        let r = R() * 100, w = who.find(x => (r -= x[1]) < 0) || who[0]; if (w === last) w = pick(who.slice(0, 4)); last = w;
        t += R() * 2 * w[2] * 6e4 + 2e4; const x = new Date(t), h = x.getHours();
        const f = fad[x.getMonth()], g = R(); const line = !rival && f && year % 2 === (x.getMonth() > 6 ? 0 : 1) && g < .12 ? pick(f) : !rival && g < .27 ? pick(own[w[0]]) : w[0] === 'Aarav' && g < .5 ? lines[19] : pick(lines);
        out.push([t, `${p2(x.getDate())}/${p2(x.getMonth() + 1)}/${year % 100}, ${h % 12 || 12}:${p2(x.getMinutes())} ${h < 12 ? 'am' : 'pm'} - ${w[0]}: ${line}`]);
      }
    }
    return out.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('\n');
  }
  root.Core = { parse, timeline, personality, network, report, jokes, predictions, battle, quiz, analyse, awards, unzipText, sample };
})(globalThis);

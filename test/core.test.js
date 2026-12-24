// Run: node test/core.test.js
const a = require('assert');
require('../core.js'); require('../text.js');
const C = globalThis.Core;

// Android export: narrow space before pm, system line, multi-line message, media
let m = C.parse('24/12/26, 8:29\u202fpm - Messages and calls are end-to-end encrypted.\n24/12/26, 8:29\u202fpm - A B: hi ❤️\nsecond: line\n24/12/26, 8:31 pm - C: <Media omitted>');
a.equal(m.length, 2); a.equal(new Date(m[0].t).getHours(), 20); a(m[0].text.includes('second'));

// iPhone export, month first, midnight
m = C.parse('[12/24/26, 12:05:10 AM] ~ Z: yo 👍🏽\n\u200e[12/25/26, 1:00:00 PM] Q: \u200eimage omitted');
a.equal(m[0].who, 'Z'); a.equal(new Date(m[0].t).getHours(), 0); a.equal(new Date(m[0].t).getMonth(), 11); a.equal(C.analyse(m).media, 1);

// Totals, quiz and languages
m = C.parse(C.sample(2025) + '\n' + C.sample(2026));
const s = C.analyse(m);
a.equal(s.people.reduce((x, p) => x + p.msgs, 0), s.total);
const q = C.quiz(m); a.equal(q.length, 10);
q.forEach(x => a(x.options.includes(x.who) && new Set(x.options).size === 4));
const shape = o => Array.isArray(o) ? 'pair' : typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])])) : 'text';
a.deepEqual(shape(Text.T.en), shape(Text.T.hing)); a.deepEqual(shape(Text.T.en), shape(Text.T.hi));

// A one-message chat must not crash anything
m = C.parse('1/1/26, 10:00 am - A: hi'); const y = C.analyse(m);
C.personality(y); C.report(y); C.jokes(m); C.predictions(y, m); C.battle(y, s); C.quiz(m); C.network(m, y.people); C.awards(y);
console.log('All tests passed');

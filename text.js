// Card and roast text in three languages. A pair is [roast, sweet]; say() picks by tone.
(function (root) {
  const num = x => Number(x).toLocaleString('en-IN');
  const T = {
  en: {
    mins: m => m < 1 ? 'under a minute' : m < 90 ? `${Math.round(m)} min` : `${(m / 60).toFixed(1)} hours`,
    all: 'Your whole chat, wrapped', d30: 'Your last 30 days', yr: y => `Your ${y} in one chat`, ourAll: 'Our chat, wrapped', our30: 'Our last 30 days, wrapped', ourYr: y => `Our ${y}, wrapped`,
    messages: 'messages', words: [(w) => `That is ${w} words, and still no plan got finalised.`, (w, d) => `${w} words shared across ${d} days together.`],
    typeHead: 'Your group is', champ: ['Who would not stop typing', 'The heart of the chat'], champSub: (m, p) => `${m} messages, ${p}% of everything said`,
    web: 'Who talks to whom', webSub: (a, b, n) => `${a} and ${b} answered each other ${n} times`,
    emoji: 'Your chat in one emoji', emojiSub: n => `Sent ${n} times`, none: 'None', noEmoji: 'Not a single emoji',
    peak: 'The chat wakes up at', peakSub: [n => `${n} messages came after midnight. Go to sleep.`, n => `${n} late-night messages when someone was still there.`],
    streak: 'Longest daily streak', days: n => n === 1 ? 'day' : 'days', busy: (d, n) => `Busiest day: ${d}, with ${n} messages.`, quiet: (n, w) => ` Longest silence: ${n} days, broken by ${w}.`,
    joke: m => `In ${m}, everyone kept saying`, jokeSub: (n, t) => n === t ? `${n} times that month, and never again` : `${n} of its ${t} uses came that month`,
    awards: 'And the awards go to', fMsg: 'Messages', fTop: 'Loudest', fEmo: 'Top emoji', fPeak: 'Peak hour', fType: 'Group type',
    a: { night: ['Allergic to sleep', 'Keeper of the night'], long: ['Could have been a voice note', 'The storyteller'], start: ['Cannot stand silence', 'The one who checks in'], fast: ['Phone glued to hand', 'Always there'], slow: ['Seen you, ignored you', 'Worth the wait'], emoji: ['Forgot how words work', 'Speaks in feelings'], gone: ['We saw that', 'Second thoughts'], quiet: ['Is this person okay?', 'The quiet one'] },
    f: { night: n => `${n} messages between 12 and 5 am`, long: n => `${n} words per message`, start: n => `Started ${n} conversations`, fast: t => `Usually replies in ${t}`, slow: t => `Usually replies in ${t}`, emoji: (n, e) => `${n} emojis, mostly ${e}`, gone: n => `Messages deleted: ${n}`, quiet: n => `Messages in total: ${n}` },
    p: { night: ['The 2 a.m. Philosophers', v => `${v}% of messages arrive after midnight. Nobody here is rested.`], plans: ['All Plans, No Trips', v => `${v} messages about plans. We checked for the trips.`], laugh: ['The Laugh Track', v => `${v}% of messages contain laughter. Some of it was earned.`], essay: ['The Essay Club', v => `${v} words per message. Every reply has an introduction and a conclusion.`], media: ['The Meme Warehouse', v => `${v}% of this chat is photos, stickers and forwards.`], solo: ['The One-Person Podcast', v => `One member sent ${v}% of everything. The rest are subscribers.`], fast: ['The Instant Repliers', t => `Replies usually land in ${t}. Does anyone here work?`], steady: ['The Daily Regulars', v => `Someone talked on ${v}% of all days. Rain, exams or Diwali.`] },
    m: { speed: ['Replies arrive after the exam is over.', 'Always first to answer. A pleasure to have in the chat.'], humour: ['Joke submitted. Laughter still pending.', 'Keeps the whole class smiling.'], planning: ['Has never once asked when or where.', 'The reason any plan ever happens.'], loyalty: ['Attendance is short. Parents will be called.', 'Shows up every single day.'], top: ['Topper. Suspiciously perfect.', ''] },
    pr: { next: (d, h) => `The next busy night will be a ${d}, around ${h}`, open: w => `${w} will start the next conversation`, show: (w, d) => `${w} will reply to this on a ${d}`, emoji: e => `The next emoji will be ${e}`, goal: (g, d) => `You will cross ${g} messages around ${d}` },
    w: { next: n => `${n}% of messages come on that day`, open: n => `Started ${n}% of conversations so far`, show: n => `${n}% of their messages come on that day`, emoji: n => `${n}% of all emojis so far`, goal: n => `At the recent pace of ${n} messages a day` }
  },
  hing: {
    mins: m => m < 1 ? '1 minute se kam' : m < 90 ? `${Math.round(m)} minute` : `${(m / 60).toFixed(1)} ghante`,
    all: 'Poori chat ka hisaab', d30: 'Pichhle 30 din ka hisaab', yr: y => `${y} ka hisaab`, ourAll: 'Hamari chat ka nichod', our30: 'Hamare pichhle 30 din', ourYr: y => `Hamara ${y}`,
    messages: 'messages', words: [(w) => `${w} words, aur plan abhi tak final nahi hua.`, (w, d) => `${w} words aur ${d} din ka saath.`],
    typeHead: 'Aapka group hai', champ: ['Keyboard ko chain nahi', 'Is chat ki jaan'], champSub: (m, p) => `${m} messages, yaani poori chat ka ${p}%`,
    web: 'Kiski kisse banti hai', webSub: (a, b, n) => `${a} aur ${b}: ${n} baar ek dusre ko jawab`,
    emoji: 'Ek emoji mein poori chat', emojiSub: n => `${n} baar bheja gaya`, none: 'Koi nahi', noEmoji: 'Ek bhi emoji nahi',
    peak: 'Chat jaagti hai', peakSub: [n => `${n} messages aadhi raat ke baad. So jao.`, n => `${n} messages der raat, jab koi toh saath tha.`],
    streak: 'Lagataar baatein', days: () => 'din', busy: (d, n) => `Sabse busy din: ${d}, ${n} messages.`, quiet: (n, w) => ` Sabse lambi chuppi: ${n} din, jo ${w} ne todi.`,
    joke: m => `${m} mein sab yahi bol rahe the`, jokeSub: (n, t) => n === t ? `Us mahine ${n} baar, phir kabhi nahi` : `Kul ${t} mein se ${n} baar usi mahine`,
    awards: 'Aur award jaata hai', fMsg: 'Messages', fTop: 'Sabse zyada messages', fEmo: 'Top emoji', fPeak: 'Sabse busy time', fType: 'Group type',
    a: { night: ['Neend se dushmani', 'Raat ka saathi'], long: ['Message hai ya nibandh?', 'Kahaniyon ka khazana'], start: ['Chuppi bardasht nahi', 'Sabka haal poochhna'], fast: ['Phone haath se chipka hai', 'Hamesha haazir'], slow: ['Seen karke gayab', 'Der aaye, durust aaye'], emoji: ['Shabd khatam, emoji shuru', 'Dil ki baat emoji mein'], gone: ['Humne dekh liya tha', 'Soch samajh kar'], quiet: ['Zinda ho?', 'Khamosh dost'] },
    f: { night: n => `Raat 12 se 5 ke beech ${n} messages`, long: n => `Har message mein ${n} words`, start: n => `${n} baar baat shuru ki`, fast: t => `Aam taur par ${t} mein reply`, slow: t => `Aam taur par ${t} mein reply`, emoji: (n, e) => `${n} emoji, zyada tar ${e}`, gone: n => `Delete kiye messages: ${n}`, quiet: n => `Kul messages: ${n}` },
    p: { night: ['Raat 2 Baje Ke Philosopher', v => `${v}% messages aadhi raat ke baad. Yahan koi sota nahi.`], plans: ['Plan Pakka, Trip Kabhi Nahi', v => `Plan ke ${v} messages. Trip abhi bhi pending hai.`], laugh: ['Hansi Ka Adda', v => `${v}% messages mein hansi hai. Kuch jokes toh sach mein achhe the.`], essay: ['Nibandh Lekhak Sangh', v => `Har message mein ${v} words. Short mein bolna mana hai.`], media: ['Meme Ka Godaam', v => `Chat ka ${v}% sirf photo, sticker aur forward hai.`], solo: ['Ek Bole, Sab Sune', v => `${v}% messages ek hi insaan ke. Baaki sab subscriber hain.`], fast: ['Turant Reply Gang', t => `Reply aam taur par ${t} mein. Yahan koi kaam karta hai?`], steady: ['Roz Ki Mehfil', v => `${v}% dinon mein baat hui. Exam ho ya Diwali.`] },
    m: { speed: ['Reply tab aata hai jab exam khatam ho jaye.', 'Sabse pehle jawab. Shabash!'], humour: ['Joke jama hua, hansi abhi pending hai.', 'Poori class ko hansane ka shreya.'], planning: ['Kab aur kahan, yeh kabhi nahi poocha.', 'Inke bina koi plan nahi banta.'], loyalty: ['Attendance kam hai. Ghar phone jayega.', 'Roz haazir. Poore number.'], top: ['Topper. Thoda shak hota hai.', ''] },
    pr: { next: (d, h) => `Agli busy mehfil: ${d}, ${h}`, open: w => `Agli baat ${w} ki taraf se shuru hogi`, show: (w, d) => `${w} ka reply aayega, ${d} ko`, emoji: e => `Agla emoji hoga ${e}`, goal: (g, d) => `${d} ke aaspaas ${g} messages poore` },
    w: { next: n => `${n}% messages usi din aate hain`, open: n => `Ab tak ${n}% baatein inhone shuru ki`, show: n => `Inke ${n}% messages usi din aate hain`, emoji: n => `Ab tak ke ${n}% emoji yahi hain`, goal: n => `Abhi ki raftaar: roz ${n} messages` }
  },
  hi: {
    mins: m => m < 1 ? '1 मिनट से कम' : m < 90 ? `${Math.round(m)} मिनट` : `${(m / 60).toFixed(1)} घंटे`,
    all: 'पूरी चैट का हिसाब', d30: 'पिछले 30 दिनों का हिसाब', yr: y => `${y} का हिसाब`, ourAll: 'हमारी चैट का निचोड़', our30: 'हमारे पिछले 30 दिन', ourYr: y => `हमारा ${y}`,
    messages: 'मैसेज', words: [(w) => `${w} शब्द, और प्लान अब तक फ़ाइनल नहीं हुआ।`, (w, d) => `${w} शब्द और ${d} दिनों का साथ।`],
    typeHead: 'आपका ग्रुप है', champ: ['कीबोर्ड को चैन नहीं', 'इस चैट की जान'], champSub: (m, p) => `${m} मैसेज, यानी पूरी चैट का ${p}%`,
    web: 'किसकी किससे बनती है', webSub: (a, b, n) => `${a} और ${b}: ${n} बार एक-दूसरे को जवाब`,
    emoji: 'एक इमोजी में पूरी चैट', emojiSub: n => `${n} बार भेजा गया`, none: 'कोई नहीं', noEmoji: 'एक भी इमोजी नहीं',
    peak: 'चैट जागती है', peakSub: [n => `${n} मैसेज आधी रात के बाद। सो जाओ।`, n => `${n} मैसेज देर रात, जब कोई तो साथ था।`],
    streak: 'लगातार बातें', days: () => 'दिन', busy: (d, n) => `सबसे व्यस्त दिन: ${d}, ${n} मैसेज।`, quiet: (n, w) => ` सबसे लंबी चुप्पी: ${n} दिन, जो ${w} ने तोड़ी।`,
    joke: m => `${m} में सब यही बोल रहे थे`, jokeSub: (n, t) => n === t ? `उस महीने ${n} बार, फिर कभी नहीं` : `कुल ${t} में से ${n} बार उसी महीने`,
    awards: 'और अवॉर्ड जाता है', fMsg: 'मैसेज', fTop: 'सबसे ज़्यादा मैसेज', fEmo: 'टॉप इमोजी', fPeak: 'सबसे व्यस्त समय', fType: 'ग्रुप का मिज़ाज',
    a: { night: ['नींद से दुश्मनी', 'रात का साथी'], long: ['मैसेज है या निबंध?', 'कहानियों का ख़ज़ाना'], start: ['चुप्पी बर्दाश्त नहीं', 'सबका हाल पूछना'], fast: ['फ़ोन हाथ से चिपका है', 'हमेशा हाज़िर'], slow: ['देखकर ग़ायब', 'देर आए, दुरुस्त आए'], emoji: ['शब्द ख़त्म, इमोजी शुरू', 'दिल की बात इमोजी में'], gone: ['हमने देख लिया था', 'सोच-समझकर'], quiet: ['ज़िंदा हो?', 'ख़ामोश दोस्त'] },
    f: { night: n => `रात 12 से 5 के बीच ${n} मैसेज`, long: n => `हर मैसेज में ${n} शब्द`, start: n => `${n} बार बात शुरू की`, fast: t => `आम तौर पर ${t} में जवाब`, slow: t => `आम तौर पर ${t} में जवाब`, emoji: (n, e) => `${n} इमोजी, ज़्यादातर ${e}`, gone: n => `डिलीट किए मैसेज: ${n}`, quiet: n => `कुल मैसेज: ${n}` },
    p: { night: ['रात 2 बजे के दार्शनिक', v => `${v}% मैसेज आधी रात के बाद। यहाँ कोई सोता नहीं।`], plans: ['प्लान पक्का, ट्रिप कभी नहीं', v => `प्लान के ${v} मैसेज। ट्रिप अब भी बाकी है।`], laugh: ['हँसी का अड्डा', v => `${v}% मैसेज में हँसी है। कुछ जोक तो सच में अच्छे थे।`], essay: ['निबंध लेखक संघ', v => `हर मैसेज में ${v} शब्द। कम में कहना मना है।`], media: ['मीम का गोदाम', v => `चैट का ${v}% सिर्फ़ फ़ोटो, स्टिकर और फ़ॉरवर्ड है।`], solo: ['एक बोले, सब सुनें', v => `${v}% मैसेज एक ही इंसान के। बाकी सब सब्सक्राइबर हैं।`], fast: ['तुरंत जवाब गैंग', t => `जवाब आम तौर पर ${t} में। यहाँ कोई काम करता है?`], steady: ['रोज़ की महफ़िल', v => `${v}% दिनों में बात हुई। परीक्षा हो या दिवाली।`] },
    m: { speed: ['जवाब तब आता है जब परीक्षा ख़त्म हो जाए।', 'सबसे पहले जवाब। शाबाश!'], humour: ['जोक जमा हुआ, हँसी अभी बाकी है।', 'पूरी क्लास को हँसाने का श्रेय।'], planning: ['कब और कहाँ, यह कभी नहीं पूछा।', 'इनके बिना कोई प्लान नहीं बनता।'], loyalty: ['हाज़िरी कम है। घर फ़ोन जाएगा।', 'रोज़ हाज़िर। पूरे नंबर।'], top: ['टॉपर। थोड़ा शक होता है।', ''] },
    pr: { next: (d, h) => `अगली बड़ी महफ़िल: ${d}, ${h}`, open: w => `अगली बात ${w} की तरफ़ से शुरू होगी`, show: (w, d) => `${w} का जवाब आएगा, ${d} को`, emoji: e => `अगला इमोजी होगा ${e}`, goal: (g, d) => `${d} के आसपास ${g} मैसेज पूरे` },
    w: { next: n => `${n}% मैसेज उसी दिन आते हैं`, open: n => `अब तक ${n}% बातें इन्होंने शुरू कीं`, show: n => `इनके ${n}% मैसेज उसी दिन आते हैं`, emoji: n => `अब तक के ${n}% इमोजी यही हैं`, goal: n => `अभी की रफ़्तार: रोज़ ${n} मैसेज` }
  } };
  const loc = l => l === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN';
  const date = (t, l, o) => new Date(t).toLocaleDateString(loc(l), o);
  const hour = (h, l) => { const x = h % 12 || 12, i = h < 4 ? 0 : h < 12 ? 1 : h < 16 ? 2 : h < 19 ? 3 : 0;
    return l === 'en' ? `${x} ${h < 12 ? 'am' : 'pm'}` : l === 'hi' ? `${['रात', 'सुबह', 'दोपहर', 'शाम'][i]} ${x} बजे` : `${['Raat', 'Subah', 'Dopahar', 'Shaam'][i]} ${x} baje`; };
  const day = (d, l) => date(new Date(2024, 0, 1 + d), l, { weekday: 'long' });
  // say(lang, roast, 'a.night', ...values)
  const say = (l, roast, key, ...v) => { let x = key.split('.').reduce((o, k) => o[k], T[l]); if (Array.isArray(x)) x = x[roast ? 0 : 1]; return typeof x === 'function' ? x(...v) : x; };
  root.Text = { T, say, date, hour, day, num };
})(globalThis);

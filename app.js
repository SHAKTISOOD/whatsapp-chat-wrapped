{
const $=i=>document.getElementById(i),n=Text.num,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FONT='"Plus Jakarta Sans","Noto Sans Devanagari",system-ui,sans-serif';
let msgs=[],part=[],S,T,W,J,Ty,year='all',roast=true,lang='en',isSample=true,name='Your chat',cards=[],at=0,downloads=null,rival=null,Q=null,filming=false;
try{const p=JSON.parse(localStorage.getItem('cw-prefs')||'{}');if(Text.T[p.lang])lang=p.lang;if(p.roast===false)roast=false}catch(e){}
const nm=x=>$('anon').checked?'Member '+(S.people.findIndex(p=>p.name===x)+1):x;
const t=(k,...v)=>Text.say(lang,roast,k,...v),hr=h=>Text.hour(h,lang),day=d=>Text.day(d,lang);
const date=(x,o)=>Text.date(x,lang,{day:'numeric',month:'long',...(year==='all'?{year:'numeric'}:{}),...o});
const typeWhy=()=>t('p.'+Ty.key+'.1',Ty.key==='fast'?t('mins',Ty.v):Ty.v),typeName=()=>Text.T[lang].p[Ty.key][0];
const awards=()=>Core.awards(S).map(a=>({name:nm(a.name),title:t('a.'+a.key),fact:t('f.'+a.key,...(a.key==='fast'||a.key==='slow'?[t('mins',a.v[0])]:a.v.map(x=>typeof x==='number'?n(x):x)))}));

// ---------- story cards: one drawing routine serves the preview, the saved image and the video
function build(){
 const P=S.people,top=P[0],peak=S.hours.indexOf(Math.max(...S.hours)),e=W.edges[0],late=S.hours.slice(0,5).reduce((a,b)=>a+b),sil=Math.round(S.silence.ms/864e5);
 cards=[
 {bg:['#12a55a','#04311c'],head:year==='all'?t('all'):year==='30'?t('d30'):t('yr',year),big:n(S.total),unit:t('messages'),sub:t('words',n(S.wordCount),n(S.activeDays)),hours:T.bars.map(b=>b.n),lab:T.bars.map((b,i)=>[b.short,i]).filter((_,i)=>i%Math.ceil(T.bars.length/12)===0)},
 {bg:['#ff7a3d','#5a1238'],head:t('typeHead'),title:typeName(),sub:typeWhy()},
 {bg:['#0b2f4a','#04140f'],head:t('champ'),big:nm(top.name),sub:t('champSub',n(top.msgs),Math.round(top.msgs/S.total*100)),bars:P.slice(0,5).map(p=>[nm(p.name),p.msgs])},
 e&&{bg:['#3b1f7a','#0d0626'],head:t('web'),web:1,foot:t('webSub',nm(W.names[e.a]),nm(W.names[e.b]),n(e.n))},
 {bg:['#e0a800','#5b3300'],head:t('emoji'),big:S.emoji[0]?.[0]||t('none'),huge:!!S.emoji[0],sub:S.emoji[0]?t('emojiSub',n(S.emoji[0][1])):t('noEmoji'),row:S.emoji.slice(1,6).map(x=>x[0])},
 {bg:['#1b1f63','#050b1e'],head:t('peak'),big:hr(peak),sub:t('peakSub',n(late)),hours:S.hours},
 {bg:['#0f6b52','#031811'],head:t('streak'),big:n(S.streak),unit:t('days',S.streak),sub:t('busy',date(S.busiest.t,{timeZone:'UTC'}),n(S.busiest.n))+(sil>0?t('quiet',sil,nm(S.silence.by)):''),hours:S.heat.map(r=>r.reduce((a,b)=>a+b)),lab:[0,1,2,3,4,5,6].map(i=>[Text.date(new Date(2024,0,1+i),lang,{weekday:'short'}),i])},
 J[0]&&{bg:['#0d7f8c','#03202b'],head:t('joke',Text.date(J[0].t,lang,{month:'long',year:'numeric'})),big:J[0].word,sub:t('jokeSub',n(J[0].n),n(J[0].total)),chips:J.slice(1,5).map(j=>j.word)},
 {bg:['#a3254f','#26060f'],head:t('awards'),list:awards().slice(0,5).map(a=>[a.title,a.name])},
 {bg:['#12a55a','#062a3a'],head:year==='all'?t('ourAll'):year==='30'?t('our30'):t('ourYr',year),list:[[t('fMsg'),n(S.total)],[t('fTop'),nm(top.name)],[t('fEmo'),S.emoji[0]?.[0]||t('none')],[t('fPeak'),hr(peak)],[t('fType'),typeName()]]}].filter(Boolean);
}
function wrap(c,text,x,y,w,lh){let l='';for(const word of text.split(' ')){if(l&&c.measureText(l+word).width>w){c.fillText(l.trim(),x,y);y+=lh;l=''}l+=word+' '}c.fillText(l.trim(),x,y);return y+lh}
function fit(c,text,size,w,wt=800){do c.font=`${wt} ${size}px ${FONT}`;while(c.measureText(text).width>w&&(size-=4)>28);return size}
function drawWeb(c,cx,cy,R){
 const k=W.names.length,mx=W.edges[0]?.n||1,ms=Math.max(...W.sizes),pt=W.names.map((_,i)=>{const a=(k===2?Math.PI:-Math.PI/2)+i*2*Math.PI/k;return[cx+(k>1?R*Math.cos(a):0),cy+(k>1?R*Math.sin(a):0)]});
 c.lineCap='round';[...W.edges].reverse().forEach((e,i,all)=>{c.strokeStyle=i===all.length-1?'#ffc83d':`rgba(120,255,185,${.2+.6*e.n/mx})`;c.lineWidth=3+30*e.n/mx;c.beginPath();c.moveTo(...pt[e.a]);c.lineTo(...pt[e.b]);c.stroke()});
 c.textAlign='center';pt.forEach(([x,y],i)=>{const r=44+42*Math.sqrt(W.sizes[i]/ms);c.fillStyle=i?'#3df08a':'#ffc83d';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#032012';const l=$('anon').checked?String(i+1):[...W.names[i]][0];fit(c,l,56,r*1.6);c.fillText(l,x,y+20);const lb=nm(W.names[i]);fit(c,lb,38,230,800);const w=c.measureText(lb).width+28;c.fillStyle='#000000b0';c.beginPath();c.roundRect(x-w/2,y+r+8,w,54,27);c.fill();c.fillStyle='#fff';c.fillText(lb,x,y+r+48)});c.textAlign='left';
}
function draw(cv,k,width){
 cv.width=width;cv.height=Math.round(width*16/9);const c=cv.getContext('2d');c.scale(width/1080,width/1080);
 const g=c.createLinearGradient(0,0,500,1920);g.addColorStop(0,k.bg[0]);g.addColorStop(1,k.bg[1]);c.fillStyle=g;c.fillRect(0,0,1080,1920);
 c.fillStyle='#ffffff12';c.beginPath();c.roundRect(620,-160,700,560,180);c.fill();c.beginPath();c.roundRect(-260,1430,760,620,200);c.fill();
 c.fillStyle='#fff';c.textBaseline='alphabetic';c.font=`800 62px ${FONT}`;let y=wrap(c,k.head,90,250,860,76);
 if(k.title){c.font=`800 136px ${FONT}`;const m=Math.max(...k.title.split(' ').map(w=>c.measureText(w).width)),s=Math.min(136,136*900/m);c.font=`800 ${s}px ${FONT}`;y=wrap(c,k.title,86,y+230,910,s*1.16)+30;c.font=`600 52px ${FONT}`;c.fillStyle='#ffffffe8';wrap(c,k.sub,90,y,900,74)}
 if(k.big){y=k.huge?940:y+190;const s=fit(c,k.big,k.huge?460:210,900);if(k.huge){c.textAlign='center';c.fillText(k.big,540,y);c.textAlign='left';y+=150}else{c.fillText(k.big,84,y);y+=Math.max(70,s*.45)}
  if(k.unit){c.font=`800 76px ${FONT}`;c.fillText(k.unit,90,y+20);y+=120}
  c.font=`600 48px ${FONT}`;c.fillStyle='#ffffffe0';y=wrap(c,k.sub,90,y+20,900,66)}
 if(k.web){drawWeb(c,540,960,350);c.fillStyle='#fff';c.font=`600 48px ${FONT}`;wrap(c,k.foot,90,1590,900,64)}
 if(k.chips){y+=100;for(const w of k.chips){const s=fit(c,w,60,800);const wd=c.measureText(w).width+80;c.fillStyle='#ffffff20';c.beginPath();c.roundRect(90,y,wd,110,55);c.fill();c.fillStyle='#fff';c.fillText(w,130,y+55+s*.33);y+=140}}
 if(k.bars){y=Math.max(y+60,900);const m=k.bars[0][1];k.bars.forEach(([a,v],i)=>{c.fillStyle='#fff';fit(c,a,42,620,600);c.fillText(a,90,y);c.textAlign='right';c.font=`800 42px ${FONT}`;c.fillText(n(v),990,y);c.textAlign='left';c.fillStyle='#ffffff25';c.beginPath();c.roundRect(90,y+22,900,30,15);c.fill();c.fillStyle=i?'#3df08a':'#ffc83d';c.beginPath();c.roundRect(90,y+22,Math.max(30,900*v/m),30,15);c.fill();y+=140})}
 if(k.row){c.font=`110px ${FONT}`;c.fillStyle='#fff';k.row.forEach((e,i)=>c.fillText(e,90+i*180,1420))}
 if(k.hours){const m=Math.max(...k.hours),b=1560,st=900/k.hours.length;k.hours.forEach((v,i)=>{const h=Math.max(8,460*v/m);c.fillStyle=v===m?'#ffc83d':!k.lab&&i<5?'#8f96ff':'#ffffff70';c.beginPath();c.roundRect(90+i*st,b-h,st*.76,h,8);c.fill()});c.fillStyle='#ffffffd0';c.font=`600 34px ${FONT}`;(k.lab||[0,6,12,18].map(h=>[hr(h),h])).forEach(([l,i])=>c.fillText(l,90+i*st,b+54))}
 if(k.list){y+=90;for(const [a,b] of k.list){c.fillStyle='#ffffffd0';fit(c,a,42,900,600);c.fillText(a,90,y);c.fillStyle='#fff';fit(c,b,76,900);c.fillText(b,90,y+86);y+=226}}
 c.fillStyle='#fff';c.font=`800 40px ${FONT}`;c.fillText('Chat Wrapped',90,1800);if(isSample){c.font=`600 34px ${FONT}`;c.textAlign='right';c.fillText('Sample chat',990,1800);c.textAlign='left'}
}
const label=k=>[k.head,k.title,k.big,k.unit,k.sub,k.foot,...(k.list||[]).map(x=>x.join(': '))].filter(Boolean).join('. ');

// ---------- the other views
const bars=(id,a)=>$(id).innerHTML=a.length?a.map(([k,v])=>`<div><span>${esc(k)}</span><i style="width:${v/a[0][1]*100}%"></i><b>${n(v)}</b></div>`).join(''):'<p class="dim">None in this period.</p>';
function slice(){
 const end=msgs.reduce((a,m)=>Math.max(a,m.t),0);part=msgs.filter(m=>year==='all'||(year==='30'?m.t>end-30*864e5:new Date(m.t).getFullYear()===+year));
 S=Core.analyse(part);T=Core.timeline(part);W=Core.network(part,S.people);J=Core.jokes(part);Ty=Core.personality(S);Q=null;render();
}
function render(){
 build();$('roast').setAttribute('aria-pressed',roast);$('sweet').setAttribute('aria-pressed',!roast);$('lang').value=lang;
 $('cards').replaceChildren(...cards.map(k=>{const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',label(k));draw(cv,k,720);return cv}));
 go(at,1);$('shot').hidden=$('clip').hidden=true;$('note').textContent='';
 $('status').textContent=isSample?'Showing an invented sample chat. Add yours to replace it.':(p=>`Read ${n(msgs.length)} message${msgs.length>1?'s':''} from ${n(p)} ${p>1?'people':'person'}.`)(new Set(msgs.map(m=>m.who)).size);
 const sm=isSample?' (sample)':'',pm=T.bars.reduce((a,b,i,s)=>b.n>s[a].n?i:a,0),every=Math.ceil(T.bars.length/16);
 $('mTitle').textContent=`Messages each ${T.unit}`;$('aTitle').textContent=`${T.bars[pm].name} was your loudest ${T.unit}${sm}`;
 $('kpi').innerHTML=[['Messages',S.total],['Active days',S.activeDays],['Media shared',S.media],['Messages with a laugh',S.laughs]].map(([a,b])=>`<div><b>${n(b)}</b><span class="dim">${a}</span></div>`).join('');
 $('months').innerHTML=T.bars.map((b,i)=>`<div class="${i===pm?'top':''}" title="${b.name}: ${n(b.n)}"><i style="height:${b.n/T.bars[pm].n*165}px"></i>${i%every?'&nbsp;':b.short}</div>`).join('');
 const hm=Math.max(...S.heat.flat()),h0=h=>Text.hour(h,'en');
 $('heat').innerHTML=S.heat.map((r,d)=>`<span>${'Mon Tue Wed Thu Fri Sat Sun'.split(' ')[d]}</span>`+r.map((v,h)=>`<i title="${h0(h)}: ${n(v)}" style="background:color-mix(in srgb,#3df08a ${Math.round(Math.sqrt(v/hm)*100)}%,#12291d)"></i>`).join('')).join('')+'<span></span>'+[0,6,12,18].map(h=>`<span style="grid-column:span 6">${h0(h)}</span>`).join('');
 bars('emo',S.emoji);bars('wrd',S.words.slice(0,8));
 $('jok').innerHTML=J.length?J.map(j=>`<div><b>${esc(j.word)}</b>${Text.date(j.t,'en',{month:'long',year:'numeric'})}<br><small>${n(j.n)} of its ${n(j.total)} uses</small></div>`).join(''):'<p class="dim">None found. This needs a few months of chat.</p>';
 $('tyHead').textContent=t('typeHead')+sm;$('tyName').textContent=typeName();$('tyWhy').textContent=typeWhy();
 web();const e=W.edges[0];$('webTop').textContent=e?t('webSub',nm(W.names[e.a]),nm(W.names[e.b]),n(e.n)):'Not enough replies to draw a map yet.';$('web').setAttribute('aria-label','Friendship map. '+$('webTop').textContent);
 $('rep').innerHTML=Core.report(S).map(r=>`<div class="panel"><div class="top"><b>${esc(nm(r.name))}</b><strong aria-label="${r.total} out of 100">${r.total}</strong></div><div class="bars">${Object.entries(r.marks).map(([k,v])=>`<div><span>${k[0].toUpperCase()+k.slice(1)}</span><u><i style="width:${v}%"></i></u><b>${v}</b></div>`).join('')}</div><p>${esc(Text.T[lang].m[roast?r.worst:r.best][roast?0:1])}</p></div>`).join('')||'<p class="dim">Each member needs at least five messages.</p>';
 $('aw').innerHTML=awards().map(a=>`<div class="panel"><h3>${esc(a.title)}</h3><b>${esc(a.name)}</b><span class="dim">${esc(a.fact)}</span></div>`).join('');
 $('ppl').innerHTML=S.people.slice(0,100).map((p,i)=>`<div class="panel"><span class="av">${esc($('anon').checked?i+1:[...p.name][0])}</span><b>${esc(nm(p.name))}</b><b>${n(p.msgs)}</b><small>${[`${p.avg.toFixed(1)} words a message`,p.reply!==null&&`replies in ${Text.T.en.mins(p.reply)}`,p.topEmoji&&`favourite ${p.topEmoji}`].filter(Boolean).map(esc).join(', ')}</small></div>`).join('');
 $('pred').innerHTML=Core.predictions(S,part).map(p=>{const v=p.v,a=p.key==='next'?[day(v[0]),hr(v[1])]:p.key==='show'?[nm(p.who),day(v[0])]:p.key==='open'?[nm(p.who)]:p.key==='goal'?[n(v[0]),Text.date(v[1],lang,{day:'numeric',month:'long',year:'numeric'})]:v;return`<div><b>${esc(t('pr.'+p.key,...a))}</b><small>${esc(t('w.'+p.key,...p.why))}</small></div>`}).join('');
 quiz();battle();
}
function web(){const cv=$('web');cv.width=cv.height=1000;const c=cv.getContext('2d');c.textBaseline='alphabetic';drawWeb(c,500,470,360)}

// ---------- guess who
function quiz(){
 const B=$('quiz');
 if($('anon').checked){B.innerHTML='<h3>Guess who said it</h3><p class="dim">Turn off Hide names on the Recap tab to play.</p>';return}
 if(!Q)Q={q:Core.quiz(part),i:0,score:0,pick:null};
 if(!Q.q.length){B.innerHTML='<h3>Guess who said it</h3><p class="dim">This needs two or more people and a few longer messages.</p>';return}
 if(Q.i>=Q.q.length){const s=`${Q.score} out of ${Q.q.length}`,r=Q.score/Q.q.length;B.innerHTML=`<h3>You got ${s}</h3><p>${r>.8?'You read every message. Every single one.':r>.4?'You know your people, mostly.':'Are you sure you are in this group?'}</p><button class="main" id="qa">Play again</button><button id="qc">Copy score</button><p id="qn" class="dim"></p>`;
  $('qa').onclick=()=>{Q=null;quiz()};$('qc').onclick=async()=>{try{await navigator.clipboard.writeText(`I got ${s} on our group's Guess Who quiz. Beat that.`);$('qn').textContent='Copied. Challenge the group.'}catch(e){$('qn').textContent='Copying was blocked here.'}};return}
 const q=Q.q[Q.i],done=Q.pick!==null;
 B.innerHTML=`<h3>Guess who said it${isSample?' (sample)':''}</h3><span class="dim">Round ${Q.i+1} of ${Q.q.length}, score ${Q.score}</span><blockquote>${esc(q.text)}</blockquote><div class="opts">${q.options.map((o,i)=>`<button data-i="${i}" ${done?'disabled':''} class="${done?o===q.who?'yes':o===Q.pick?'no':'':''}">${esc(o)}</button>`).join('')}</div>${done?`<p>${Q.pick===q.who?'Right.':`It was ${esc(q.who)}.`} Sent on ${Text.date(q.t,'en',{day:'numeric',month:'long',year:'numeric'})}.</p><button class="main" id="qn2">${Q.i+1<Q.q.length?'Next message':'See score'}</button>`:''}`;
 B.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{Q.pick=q.options[+b.dataset.i];if(Q.pick===q.who)Q.score++;quiz();$('qn2').focus()});
 if(done)$('qn2').onclick=()=>{Q.i++;Q.pick=null;quiz();$('quiz').querySelector('button')?.focus()};
}

// ---------- battle
function battle(){
 const A=Core.analyse(msgs),R=Core.battle(A,rival.S),a=R.filter(x=>x.win===1).length,b=R.filter(x=>x.win===2).length;
 const L={active:['Most active',v=>`${v.toFixed(1)} a day`],funny:['Funniest',v=>`${v.toFixed(0)}% laughs`],fast:['Fastest replies',v=>v===null?'None':Text.T.en.mins(v)],emoji:['Most emojis',v=>`${v.toFixed(0)} per 100`],night:['Latest nights',v=>`${v.toFixed(0)}% late`]};
 $('batSub').textContent=(a===b?`It is a draw, ${a} all`:`${a>b?name:rival.name} wins ${Math.max(a,b)} to ${Math.min(a,b)}`)+(rival.sample?'. The rival is an invented sample.':'.');
 $('bat').innerHTML=`<div><b>${esc(name)}</b><span class="dim">against</span><b>${esc(rival.name)}</b></div>`+R.map(x=>`<div><b class="${x.win===1?'w':''}">${esc(L[x.key][1](x.a))}</b><span>${L[x.key][0]}</span><b class="${x.win===2?'w':''}">${esc(L[x.key][1](x.b))}</b></div>`).join('');
}

// ---------- loading files
function load(text,smp,title){
 const m=Core.parse(text);if(!m.length)throw Error('none');
 msgs=m;isSample=smp;name=title;at=0;const ys=[...new Set(m.map(x=>new Date(x.t).getFullYear()))].sort((a,b)=>b-a);
 year='all';$('year').innerHTML='<option value="all">All time</option><option value="30">Last 30 days</option>'+ys.map(y=>`<option>${y}</option>`).join('');slice();
}
async function read(f){const buf=await f.arrayBuffer(),sig=new Uint8Array(buf,0,Math.min(2,buf.byteLength));return sig[0]===80&&sig[1]===75?Core.unzipText(buf):new TextDecoder().decode(buf)}
const titleOf=(f,alt)=>/^WhatsApp Chat (?:with|-)\s*(.+?)(?:\s*\(\d+\))?\.(txt|zip)$/i.exec(f.name)?.[1]||alt;
const BAD='No messages found in that file. Use the .txt or .zip that WhatsApp makes with Export chat.';
async function take(f){
 if(!f)return;$('err').hidden=true;$('status').textContent='Reading your chat…';
 try{load(await read(f),false,titleOf(f,'Your chat'))}catch(e){$('err').textContent=BAD;$('err').hidden=false;$('status').textContent='Still showing the previous chat.'}
 $('file').value='';
}
$('rival').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('rerr').hidden=true;try{const m=Core.parse(await read(f));if(!m.length)throw Error('none');rival={S:Core.analyse(m),name:titleOf(f,'Rival chat')};battle()}catch(x){$('rerr').textContent=BAD;$('rerr').hidden=false}e.target.value=''};

// ---------- saving: share sheet on phones, normal download on computers
const solo=!globalThis.claude;
async function out(filename,blob){
 if(downloads)return downloads.save({filename,data:blob});
 const file=new File([blob],filename,{type:blob.type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file]});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
}

// ---------- controls
function go(i,jump){at=Math.max(0,Math.min(cards.length-1,i));const b=$('cards');b.scrollTo({left:at*(b.clientWidth+14),behavior:jump?'instant':'smooth'});pos()}
function pos(){$('pos').textContent=`${at+1} of ${cards.length}`;$('prev').disabled=!at;$('next').disabled=at===cards.length-1}
$('cards').addEventListener('scroll',()=>{const b=$('cards');if(!b.clientWidth)return;const i=Math.round(b.scrollLeft/(b.clientWidth+14));if(i!==at){at=i;pos()}});
$('cards').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(at+d)}};
$('prev').onclick=()=>go(at-1);$('next').onclick=()=>go(at+1);$('file').onchange=e=>take(e.target.files[0]);
const D=$('drop');for(const x of['dragover','dragleave','drop'])D.addEventListener(x,e=>{e.preventDefault();D.classList.toggle('over',x==='dragover');if(x==='drop')take(e.dataTransfer.files[0])});
const keep=()=>{try{localStorage.setItem('cw-prefs',JSON.stringify({lang,roast}))}catch(e){}render()};
$('year').onchange=e=>{year=e.target.value;slice()};$('anon').onchange=render;$('lang').onchange=e=>{lang=e.target.value;keep()};
for(const id of['roast','sweet'])$(id).onclick=()=>{roast=id==='roast';keep()};
$('save').onclick=async()=>{
 const cv=document.createElement('canvas');draw(cv,cards[at],1080);const url=cv.toDataURL('image/png'),blob=new Blob([Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/png'});
 const show=()=>{$('shot').src=url;$('shot').hidden=false;$('note').textContent='Press and hold, or right-click, the image below to save it.'};
 if(!downloads&&!solo)return show();
 try{await out(`chat-wrapped-${at+1}.png`,blob);$('note').textContent='Card ready. Post it to your status or send it to the group.'}catch(e){show()}};
$('copy').onclick=async()=>{const k=cards.at(-1);try{await navigator.clipboard.writeText(k.head+'\n'+k.list.map(x=>x.join(': ')).join('\n'));$('note').textContent='Copied. Paste it in the group.'}catch(e){$('note').textContent='Copying was blocked here. Save the card instead.'}};

// ---------- video: the cards play on a hidden canvas while the browser records it
let film=null;
$('film').onclick=async()=>{
 if(film&&$('film').dataset.ready){try{await out(`chat-wrapped.${film.ext}`,film.blob);$('note').textContent='Video ready to share.'}catch(e){$('note').textContent='Not saved. You can still play it below.'}return}
 if(filming)return;
 const type=['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp9','video/webm'].find(x=>globalThis.MediaRecorder?.isTypeSupported?.(x)),cv=document.createElement('canvas');
 if(!type||!cv.captureStream){$('note').textContent='This browser cannot record video. Try Chrome on a computer or Android.';return}
 filming=true;$('film').disabled=true;cv.width=720;cv.height=1280;const c=cv.getContext('2d'),shots=cards.map(k=>{const x=document.createElement('canvas');draw(x,k,720);return x}),each=2400,slide=420,len=shots.length*each;
 try{
  c.drawImage(shots[0],0,0);const rec=new MediaRecorder(cv.captureStream(30),{mimeType:type,videoBitsPerSecond:4e6}),bits=[];rec.ondataavailable=e=>e.data.size&&bits.push(e.data);
  const end=new Promise((ok,no)=>{rec.onstop=ok;rec.onerror=no});rec.start(500);const t0=performance.now();
  await new Promise(ok=>{const tick=()=>{const x=performance.now()-t0;if(x>=len)return ok();const i=Math.floor(x/each),q=x-i*each,ez=1-Math.pow(1-Math.min(1,q/slide),3),z=1+.03*q/each;
   if(i&&ez<1)c.drawImage(shots[i-1],-720*ez*.35,0);const y=i?(1-ez)*1280:0;c.drawImage(shots[i],360-360*z,y+640-640*z,720*z,1280*z);
   for(let b=0;b<shots.length;b++){const w=(720-48-6*(shots.length-1))/shots.length;c.fillStyle='#ffffff50';c.fillRect(24+b*(w+6),26,w,6);c.fillStyle='#fff';c.fillRect(24+b*(w+6),26,w*(b<i?1:b===i?q/each:0),6)}
   $('note').textContent=`Recording, ${Math.ceil((len-x)/1000)} seconds left. Keep this page open.`;setTimeout(tick,33)};tick()});
  rec.stop();await end;const ext=type.includes('mp4')?'mp4':'webm',blob=new Blob(bits,{type:type.split(';')[0]});if(!blob.size)throw Error('empty');
  if(film)URL.revokeObjectURL(film.url);film={blob,ext,url:URL.createObjectURL(blob)};$('clip').src=film.url;$('clip').hidden=false;
  $('note').textContent=ext==='mp4'?'Your video is below.':'Your video is below. It is a WebM file, which WhatsApp may not accept.';
  if(downloads||solo){$('film').textContent='Save video';$('film').dataset.ready=1}
 }catch(e){$('note').textContent='The video could not be recorded here. Try Chrome on a computer.'}
 filming=false;$('film').disabled=false;
};
new MutationObserver(()=>{if($('clip').hidden){delete $('film').dataset.ready;$('film').textContent='Make video'}}).observe($('clip'),{attributes:true,attributeFilter:['hidden']});

function route(){const v=['home','analytics','members','play','privacy'].find(x=>'#'+x===location.hash)||'home';document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=='v-'+v);document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$('yearBox').hidden=v==='privacy';scrollTo(0,0);if(v==='home'&&cards.length)go(at,1)}
addEventListener('hashchange',route);addEventListener('resize',()=>go(at,1));
const sy=new Date(Date.now()-23*864e5).getFullYear();
rival={S:Core.analyse(Core.parse(Core.sample(sy,true))),name:'Rival group',sample:true};
load(Core.sample(sy-1)+'\n'+Core.sample(sy),true,'Sample chat');route();
Promise.all(['600','800'].flatMap(w=>[document.fonts.load(`${w} 40px "Plus Jakarta Sans"`),document.fonts.load(`${w} 40px "Noto Sans Devanagari"`,'हि')])).then(()=>{[...$('cards').children].forEach((cv,i)=>draw(cv,cards[i],720));web()}).catch(()=>{});
globalThis.claude?.use?.('downloads').then(d=>downloads=d).catch(()=>{});
}

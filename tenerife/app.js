{
const $=i=>document.getElementById(i),KEY='tenerife-v2',OLDKEY='tenerife-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eur=n=>n.toLocaleString('it-IT',{style:'currency',currency:'EUR',useGrouping:'always'});
const num=s=>{s=String(s).trim().replace(/[€\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Number(s)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const at=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const wd=s=>at(s).toLocaleDateString('it-IT',{weekday:'short'}),dn=s=>at(s).getDate();
const maps=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);

// Foto da Wikimedia Commons, con curve di livello come riserva
const purl=(k,w)=>{const f=encodeURIComponent(P[k][0].replace(/ /g,'_')).replace(/%2C/g,',');return`https://upload.wikimedia.org/wikipedia/commons/thumb/${P[k][1]}/${f}/${w}px-${f}`};
const lines=k=>{const a=k.length*37+k.charCodeAt(0)*5;let r='';for(let i=1;i<9;i++){const q=i*46;r+=`<path d="M${200-q} ${170+a%40}C${200-q} ${170-q*.9} ${200+q*.7} ${150-q*.8} ${215+q} ${175-a%30}S${190-q*.5} ${200+q*.9} ${200-q} ${170+a%40}Z"/>`}return`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5">${r}</svg>`};
const pic=(k,w,alt='')=>lines(k)+`<img crossorigin="anonymous" loading="lazy" alt="${esc(alt)}" src="${purl(k,w)}">`;
document.addEventListener('load',e=>{if(e.target.matches?.('.ph img'))e.target.classList.add('ok')},true);
document.addEventListener('error',e=>{if(e.target.matches?.('.ph img'))e.target.remove()},true);

const BOOK=()=>[['Volo di andata'],['Alloggio base sud','Avvisare dell\'arrivo in serata'],['Alloggio a Santa Cruz','Controllare che copra la notte del 5'],['Auto a noleggio'],['Barranco del Infierno, 31 dicembre','16 € a testa, ingresso 8:30-11:30','https://barrancodelinfierno.es/'],['Cena di Capodanno'],['Funivia del Teide, 4 gennaio','Mattina, 43 € a testa','https://www.volcanoteide.com/'],['Permesso per la cima del Teide','15 € a testa, solo se salite in vetta','https://www.tenerifeon.es/'],['Volo di ritorno, 10 gennaio']].map(([t,n='',u=''])=>({id:uid(),t,n,u,d:false}));
const bagSeed=(done=[])=>BAG.flatMap(([c,t,w,o])=>(w=='e'?[0,1]:[2]).map(p=>({id:uid(),c,t,w:p,d:done.includes(o)})));
const seed=()=>({v:6,names:['Eugenio','Viola'],budget:0,exp:[],lists:DAYS.map(()=>[]),
 book:BOOK(),
 pack:DAYPACK.map(t=>({id:uid(),t,d:false})),bag:bagSeed(),tips:[]});
const base=s=>s&&['exp','book','pack','names'].every(k=>Array.isArray(s[k]))&&(s.bag===undefined||Array.isArray(s.bag));
// Aggiorna le prenotazioni proposte, senza toccare quelle spuntate o annotate
const books=s=>{if(s.v>=6)return s;const auto=['','Confermare il check-in di mattina','Da 43 € a testa','15 € a testa tra le 9 e le 17','Da 28 € a testa, 2 ore da Los Gigantes','44 € a testa','Controllare che copra la notte del 5','43 € a testa, andata e ritorno','Da 40,66 € a testa','Circa 15 € a testa','Circa 15 € a testa, 300 ingressi al giorno'],keep=s.book.filter(x=>x.d||!OLDBOOK.includes(x.t)||!auto.includes(x.n||''));return{...s,v:6,book:[...keep,...BOOK().filter(b=>!keep.some(x=>x.t==b.t))]}};
// Divide la vecchia lista unica tra valigia e zaino, tenendo le spunte e le voci aggiunte a mano
const split=s=>{if(!s||Array.isArray(s.bag))return s&&{...s,tips:Array.isArray(s.tips)?s.tips:[]};
 const moved=BAG.map(b=>b[3]).filter(Boolean),done=s.pack.filter(x=>x.d&&moved.includes(x.t)).map(x=>x.t);
 const keep=s.pack.filter(x=>!OLDPACK.includes(x.t)||x.d&&!moved.includes(x.t));
 return{...s,v:6,bag:bagSeed(done),tips:[],pack:[...DAYPACK.filter(t=>!keep.some(x=>x.t==t)).map(t=>({id:uid(),t,d:false})),...keep]}};
const upgrade=s=>{if(!base(s))return null;
 if(Array.isArray(s.lists)&&s.lists.length==DAYS.length&&s.lists.every(Array.isArray))return split(books(s));
 if(!Array.isArray(s.days))return null;
 const n={v:2,names:s.names.map((x,i)=>/^Persona \d$/.test(x)?['Eugenio','Viola'][i]:x),budget:s.budget,exp:s.exp,book:s.book,pack:s.pack,lists:DAYS.map(()=>[])};
 for(const d of s.days){const i=DAYS.findIndex(x=>x.date==d.date);if(i>=0)n.lists[i]=(d.items||[]).filter(x=>x.d||!OLD.includes(x.t))}
 return split(books(n))};
let S,cur=0,sel=5,who=0,undo;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Salvataggio non riuscito: copia i dati')}};
const toast=(m,fn)=>{const t=$('toast');t.firstChild.textContent=m;t.lastChild.hidden=!fn;undo=fn;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,6000)};
$('toast').lastChild.onclick=()=>{undo?.();$('toast').hidden=true};
const list=l=>l[0]=='d'?S.lists[+l.slice(1)]:S[l];
const row=(x,l)=>`<div class="row"><input type="checkbox" data-l="${l}" data-id="${esc(x.id)}" aria-label="${esc(x.t)}" ${x.d?'checked':''}><span contenteditable="true" role="textbox" class="${x.d?'done':''}" data-l="${l}" data-id="${esc(x.id)}">${esc(x.t)}</span><button class="x" data-l="${l}" data-del="${esc(x.id)}" aria-label="Elimina ${esc(x.t)}">×</button></div>`;

// Cielo: mattina, tramonto, notte
$('stars').innerHTML=Array.from({length:90},(_,i)=>`<circle cx="${(i*397)%1200}" cy="${(i*211)%500}" r="${1+(i%4)*.55}"/>`).join('');
const K=[[0,{s0:'#2f9fcb',s1:'#c9eef2',far:'#74b9cc',m1:'#8a4b38',m2:'#5f2e27',snow:'#ffffff',cl:'#ffffff',gr:'#4a231f'}],[.55,{s0:'#8b2f6b',s1:'#ffab63',far:'#c65f61',m1:'#7a2f45',m2:'#4b1a3a',snow:'#ffd9c2',cl:'#ffcbb0',gr:'#321029'}],[1,{s0:'#0d0a2b',s1:'#4a2a72',far:'#2b1b52',m1:'#2b1a45',m2:'#1a0f33',snow:'#a9a4d6',cl:'#6d62a3',gr:'#0f0820'}]];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const sky=v=>{const t=v/100,j=t<.55?0:1,[a,A]=K[j],[b,B]=K[j+1],f=(t-a)/(b-a);for(const k in A){const c=mix(A[k],B[k],f);if(k=='s0'||k=='s1')$(k).setAttribute('stop-color',c);else $(k).setAttribute('fill',c)}
 $('hero').style.background=mix(A.gr,B.gr,f);$('us').setAttribute('fill',t>.8?'#07040f':'#1d0a1b');$('stars').style.opacity=Math.max(0,(t-.6)/.4);
 $('orb').setAttribute('transform',`translate(${430+t*620} ${250+t*t*620})`);
 $('suntxt').textContent=t<.3?'Prima un bagno?':t<.7?'Tramonto sopra le nuvole':'Adesso zitti e guardate su'};
$('sun').oninput=e=>{sky.auto=false;sky(+e.target.value)};
if(matchMedia('(prefers-reduced-motion:reduce)').matches){$('sun').value=55;sky(55)}else{sky(0);sky.auto=true;let t0;const step=t=>{if(!sky.auto)return;t0??=t;const p=Math.min(1,Math.max(0,(t-t0-500)/3200)),v=55*(1-(1-p)**3);$('sun').value=v;sky(v);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

const tick=()=>{const n=new Date(),f=z=>n.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit',timeZone:z});$('c1').textContent=f('Europe/Rome');$('c2').textContent=f('Atlantic/Canary')};tick();setInterval(tick,10000);
const today=iso(new Date()),tidx=DAYS.findIndex(d=>d.date==today),left=Math.round((at(DAYS[0].date)-at(today))/864e5);
$('count').textContent=left>1?`Mancano ${left} giorni`:left==1?'Si parte domani':tidx>=0?`Giorno ${tidx+1} di ${DAYS.length}`:'Già nostalgia';
$('countsub').textContent=left>0?'Dodici giorni, un vulcano e un oceano tutto intorno.':tidx>=0?`${DAYS[tidx].t}: ${DAYS[tidx].s}`:'Dodici giorni da riguardare con calma.';
$('today').textContent=tidx>=0?'Vedi la giornata di oggi':'Apri il primo giorno';$('today').onclick=()=>goDay(Math.max(0,tidx));

const drawProf=()=>{const s=$('psvg'),w=s.clientWidth,h=300;if(!w)return;const c=w/12,b=h-8,y=a=>b-14-(a/3555)*(h-70);s.setAttribute('viewBox',`0 0 ${w} ${h}`);
 s.innerHTML=DAYS.map((d,i)=>{const x=c*i+c/2,r=Math.max(c*.62,c*(.6+d.alt/3555*.75)),t=y(d.alt);return`<path d="M${x-r} ${b}L${x-r*.35} ${t+(b-t)*.32}L${x} ${t}L${x+r*.4} ${t+(b-t)*.38}L${x+r} ${b}Z" fill="${i==sel?'#ef4f35':'#3a1238'}" fill-opacity="${i==sel?1:.72}"/>`}).join('')+(()=>{const d=DAYS[sel],x=c*sel+c/2,a=x<60?'start':x>w-60?'end':'middle';return`<text x="${x}" y="${y(d.alt)-12}" text-anchor="${a}" font-family="Syne,Fig,sans-serif" font-weight="800" font-size="24" fill="#3a1238">${d.alt<20?'mare':(d.alt>=1000?d.alt.toLocaleString('it-IT',{useGrouping:'always'}):d.alt)+' m'}</text>`})()+`<rect y="${b}" width="${w}" height="8" fill="#0a6d86"/>`;
 $('pbtn').innerHTML=DAYS.map((d,i)=>`<button data-p="${i}" aria-pressed="${i==sel}" aria-label="${dn(d.date)} ${wd(d.date)}, ${esc(d.t)}">${dn(d.date)}</button>`).join('');
 $('pinfo').innerHTML=`<p><b class="disp" style="font-size:22px">${DAYS[sel].t}</b><br>${DAYS[sel].alt<20?'Restiamo':'Punto più alto: '+DAYS[sel].top+', quota approssimata.'}${DAYS[sel].alt<20?' al livello del mare.':''}</p><button class="pri" data-go="${sel}">Apri la giornata</button>`};
const ro=new ResizeObserver(drawProf);ro.observe($('psvg'));
$('caps').innerHTML=[['duque','Sud e Capodanno','30 dicembre – 1 gennaio','Barranco, fuochi e rocce gialle',0],['masca','Ovest, lava e vulcano','2 – 4 gennaio','Masca, Garachico e 3.555 metri',3],['bosco','Santa Cruz e Anaga','5 – 10 gennaio','Re Magi, foresta, mercato e charcos',6]].map(([k,t,d,s,i])=>`<button class="ph cap" style="--c:${P[k][4]}" data-go="${i}">${pic(k,960)}<div><h3>${t}</h3><p><b>${d}</b><br>${s}</p></div></button>`).join('');
$('gal').innerHTML=[['teresitas','Il 7 gennaio, in costume, a mandare foto a chi è rimasto a Milano'],['calet','Piscina privata, architetto: un\'eruzione'],['strada','Playlist decisa da chi non guida'],['stelle','Foto venuta mossa, ricordo nitidissimo'],['faro','Il tramonto numero sei. Sempre "l\'ultimo che fotografiamo"'],['puerto','La casa che Viola vuole comprare'],['masca','Secondo Eugenio il navigatore non sbaglia mai']].map(([k,c])=>`<figure><div class="ph" style="--c:${P[k][4]}">${pic(k,960,c)}</div><figcaption>${c}</figcaption></figure>`).join('');
$('gal').onkeydown=e=>{const d=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0;if(d){e.preventDefault();$('gal').scrollBy({left:d*414,behavior:'smooth'})}};
const LIC=l=>'https://creativecommons.org/licenses/'+l.replace('CC ','').toLowerCase().replace(/ /g,'/')+'/';
$('cred').innerHTML='<p>Da Wikimedia Commons, ridimensionate e ritagliate a schermo.</p>'+Object.values(P).map(p=>`<p style="padding-bottom:8px;overflow-wrap:anywhere"><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[0].replace(/ /g,'_'))}" target="_blank" rel="noopener">${esc(p[0].replace(/\.jpg$/i,''))}</a>, ${esc(p[2])}, <a href="${LIC(p[3])}" target="_blank" rel="noopener">${p[3]}</a></p>`).join('');

// Mappa: longitudine e latitudine su un foglio 700 x 560
const X=l=>(l+16.97)*775+15,Y=l=>(28.62-l)*880+10;
const coast=[[-16.923,28.342],[-16.87,28.378],[-16.763,28.38],[-16.72,28.385],[-16.64,28.4],[-16.55,28.42],[-16.44,28.485],[-16.32,28.575],[-16.24,28.57],[-16.185,28.583],[-16.118,28.582],[-16.15,28.527],[-16.19,28.5],[-16.245,28.455],[-16.31,28.41],[-16.365,28.35],[-16.37,28.29],[-16.43,28.165],[-16.46,28.11],[-16.53,28.04],[-16.555,28.018],[-16.64,28.0],[-16.715,28.045],[-16.75,28.085],[-16.785,28.125],[-16.815,28.18],[-16.845,28.243],[-16.875,28.295]].map(([a,b])=>[X(a),Y(b)]);
const shape=()=>{const n=coast.length;let d=`M${coast[0]}`;for(let i=0;i<n;i++){const p=coast[(i-1+n)%n],a=coast[i],b=coast[(i+1)%n],q=coast[(i+2)%n];d+=`C${a[0]+(b[0]-p[0])/7} ${a[1]+(b[1]-p[1])/7} ${b[0]-(q[0]-a[0])/7} ${b[1]-(q[1]-a[1])/7} ${b[0]} ${b[1]}`}return d+'Z'};
let mp=0;const LB={Teide:[0,42,'middle'],'Santa Cruz':[20,14,'start',1],'Las Teresitas':[20,12,'start',1],'Taganana e Benijo':[-8,-24,'middle',1],Chinamada:[-20,-8,'end',1],'La Laguna':[2,34,'middle'],'Los 500 escalones':[-20,-6,'end',1],'Puerto de la Cruz':[-4,-22,'end',1],'San Juan de la Rambla':[-6,-24,'end',1],Garachico:[-22,-4,'end',1],Masca:[22,2,'start'],'Los Gigantes':[-22,14,'end',1],Abama:[-22,10,'end',1],'Costa Adeje':[-22,8,'end',1],'Los Cristianos':[-22,16,'end',1],'Montaña Amarilla':[-6,34,'middle',1],'El Médano':[24,8,'start',1],Vilaflor:[22,5,'start'],'Mirador de Chipeque':[0,34,'middle'],'Playa del Socorro':[22,8,'start',1],'Playa de la Nea':[22,10,'start',1]};
const drawMap=()=>{const tx=X(-16.64),ty=Y(28.272);$('map').innerHTML=`<svg viewBox="-75 -10 850 595" aria-label="Mappa di Tenerife"><path d="${shape()}" fill="#0f84a0" stroke="#0f84a0" stroke-width="34" stroke-linejoin="round"/><path d="${shape()}" fill="#ffe3d8"/><g fill="none" stroke="#ef4f35" stroke-opacity=".35" stroke-width="2">${[95,74,54,36].map(r=>`<ellipse cx="${tx}" cy="${ty}" rx="${r*1.35}" ry="${r}"/>`).join('')}</g>`+PLACES.map((p,i)=>{const x=X(p[1]),y=Y(p[2]),l=LB[p[0]],on=i==mp,out=l[3];return`<g role="button" class="${on?'on':''}" tabindex="0" data-m="${i}" aria-label="${p[0]}"><circle cx="${x}" cy="${y}" r="34" fill="transparent"/><circle class="d" cx="${x}" cy="${y}" r="${on?19:15}" fill="${on?'#ef4f35':p[3].length?'#3a1238':'#75566f'}"/><text class="nm ${p[3].length>1?'l':''}" x="${x}" y="${y+5}" text-anchor="middle" style="fill:${on?'#2a0b28':'#fff'};font-size:${p[3].length>2?11:13}px">${p[3].length?p[3].slice(0,2).join('·'):'–'}</text><text class="lb" x="${x+l[0]}" y="${y+l[1]}" text-anchor="${l[2]}" style="${out?'fill:#fff':''}">${p[0]}</text></g>`}).join('')+'</svg>';
 const p=PLACES[mp];$('minfo').innerHTML=`<h3>${p[0]}</h3><p>${p[4]}</p>${p[5]?`<p class="warn">${p[5]}</p>`:''}<div class="lk"><a href="${maps(p[7])}" target="_blank" rel="noopener">Apri in Maps</a>${p[6]?`<a href="${p[6][1]}" target="_blank" rel="noopener">${p[6][0]}</a>`:''}${p[3].map(n=>{const i=DAYS.findIndex(d=>dn(d.date)==n);return`<button class="sec" data-go="${i}">${n} ${n>20?'dicembre':'gennaio'}</button>`}).join('')}</div>`};
const pickMap=e=>{const g=e.target.closest('[data-m]');if(g){mp=+g.dataset.m;drawMap();$('map').querySelector(`[data-m="${mp}"]`).focus({preventScroll:true})}};$('map').onclick=pickMap;$('map').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pickMap(e)}};drawMap();

function drawDay(){const d=DAYS[cur];
 $('pills').innerHTML=DAYS.map((x,i)=>`<button data-day="${i}" ${i==cur?'aria-current="true"':''} aria-label="${esc(x.t)}">${dn(x.date)}<small>${wd(x.date)}</small></button>`).join('');
 const b=$('pills').children[cur];$('pills').scrollLeft=b.offsetLeft-$('pills').clientWidth/2+26;
 if($('dhead').dataset.i!=cur){$('dhead').dataset.i=cur;$('dhead').style.setProperty('--c',P[d.p][4]);$('dhead').innerHTML=pic(d.p,1280,d.t)+`<div class="in"><p>Giorno ${cur+1}, ${at(d.date).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}</p><h2>${d.t}</h2><p>${d.s}</p></div>`}
 $('dbody').innerHTML=`<div>${d.parts.map(([w,t])=>`<div class="tl"><h3>${w}</h3><p>${t}</p></div>`).join('')}${d.hops.length?`<ul class="hops">${d.hops.map(h=>`<li><span>${h[0]}</span><b>${h[1]}</b></li>`).join('')}</ul>`:''}</div><div>${d.warn?`<div class="bx" style="background:var(--coral);color:#2a0b28"><h3>Da non dimenticare</h3><p>${d.warn}</p>${d.link?`<p><a style="color:#2a0b28;font-weight:700" href="${d.link[1]}" target="_blank" rel="noopener">${d.link[0]}</a></p>`:''}</div>`:''}<div class="bx" style="background:var(--pink)"><h3>Per voi due</h3><p>${d.due}</p></div><div class="bx" style="background:var(--foam)"><h3>Piano B</h3><p>${d.b}</p></div><div class="bx" style="border:1px solid var(--line)"><h3>Le nostre note</h3>${S.lists[cur].map(x=>row(x,'d'+cur)).join('')}<form class="add" data-add="${cur}"><input id="addn" required aria-label="Nuova nota" placeholder="Ristorante, idea, orario..."><button class="sec">Aggiungi</button></form></div></div>`;
 $('prev').style.visibility=cur?'':'hidden';$('next').style.visibility=cur<DAYS.length-1?'':'hidden'}
const goDay=i=>{cur=i;tab('giorni');drawDay();scrollTo(0,0)};
$('prev').onclick=()=>goDay(cur-1);$('next').onclick=()=>goDay(cur+1);
const CATS=['Documenti e soldi','Vestiti','Mare','Teide e sentieri','Bagno e salute','Tecnologia','Per il viaggio'];
const owner=w=>w==2?'In comune':S.names[w];
function drawBag(){
 $('who').innerHTML=[0,1,2].map(w=>{const l=S.bag.filter(x=>x.w==w);return`<button data-who="${w}" aria-pressed="${w==who}">${esc(owner(w))}<small>${l.filter(x=>x.d).length} di ${l.length}</small></button>`}).join('');
 const mine=S.bag.filter(x=>x.w==who),cats=[...CATS,...new Set(mine.map(x=>x.c).filter(c=>!CATS.includes(c)))];
 $('bag').innerHTML=cats.map(c=>{const l=mine.filter(x=>x.c==c);return l.length?`<div class="bc"><h3>${esc(c)}</h3>${l.map(x=>row(x,'bag')).join('')}</div>`:''}).join('')||'<p class="soft">Ancora niente qui. Aggiungi qualcosa sotto.</p>';
 const n=S.bag.filter(x=>x.d).length;$('bagn').textContent=n==S.bag.length&&n?'Tutto dentro. Chiudete le zip.':`${n} di ${S.bag.length} cose già in valigia, in due.`;$('bagbar').style.width=(S.bag.length?n/S.bag.length*100:0)+'%';
 const tips=TIPS.map((t,i)=>[t,i]).filter(([t])=>!S.tips.includes(t[0]));
 $('tips').innerHTML=tips.map(([t,i])=>`<article><h3>${t[0]}</h3><p>${t[1]}</p><p class="soft">${t[2]=='e'?'Uno a testa':'Uno in due'}</p><div class="lk"><button class="pri" data-tip="${i}">Aggiungi</button><button class="sec" data-notip="${i}">Non serve</button></div></article>`).join('')||'<p>Avete valutato tutti i suggerimenti.</p>'}
$('who').onclick=e=>{const b=e.target.closest('[data-who]');if(b){who=+b.dataset.who;drawBag();$('who').children[who].focus()}};
$('tips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const add=b.dataset.tip!=null,t=TIPS[+(add?b.dataset.tip:b.dataset.notip)],ids=[];
 S.tips.push(t[0]);if(add)for(const w of t[2]=='e'?[0,1]:[2]){const id=uid();ids.push(id);S.bag.push({id,c:t[3],t:t[0],w,d:false})}
 save();drawBag();toast(add?(t[2]=='e'?'Aggiunto a tutti e due':'Aggiunto alle cose in comune'):'Suggerimento tolto',()=>{S.tips=S.tips.filter(x=>x!=t[0]);S.bag=S.bag.filter(x=>!ids.includes(x.id));save();drawBag()})};
function draw(){drawDay();drawBag();
 const tot=S.exp.reduce((a,e)=>a+e.a,0),diff=S.exp.filter(e=>e.p==0).reduce((a,e)=>a+e.a,0)-tot/2,b=+S.budget||0;
 $('sum').innerHTML=`<p class="big">${eur(tot)}</p>`+(b?`<div class="bar"><i style="width:${Math.min(100,tot/b*100)}%"></i></div><p>${tot<=b?eur(b-tot)+' ancora disponibili su '+eur(b):eur(tot-b)+' oltre il budget di '+eur(b)}</p>`:'<p style="margin-top:10px">Spesi finora. Imposta un budget per vedere quanto resta.</p>')+`<p style="margin-top:8px;font-size:20px"><b>${Math.abs(diff)<.005?'Siete pari':esc(S.names[diff>0?1:0])+' deve '+eur(Math.abs(diff))+' a '+esc(S.names[diff>0?0:1])}</b></p>`;
 const p=$('sp').value;$('sp').innerHTML=S.names.map((n,i)=>`<option value="${i}">${esc(n)}</option>`).join('');$('sp').value=p||'0';
 $('exps').innerHTML=S.exp.length?S.exp.slice().reverse().map(e=>`<div class="row" style="align-items:center;border-top:1px solid var(--line)"><div style="flex:1"><b>${esc(e.t)}</b><br><span class="soft">${esc(e.c)}, ${esc(S.names[e.p])}, ${at(e.date).toLocaleDateString('it-IT',{day:'numeric',month:'short'})}</span></div><b>${eur(e.a)}</b><button class="x" data-l="exp" data-del="${esc(e.id)}" aria-label="Elimina ${esc(e.t)}">×</button></div>`).join(''):'<p class="soft">Ancora nessuna spesa. Si divide tutto a metà.</p>';
 $('bud').value=b?String(b).replace('.',','):'';
 $('books').innerHTML=S.book.map(x=>`<div class="bk ${x.d?'ok':''}">${row(x,'book')}<label class="soft">Note, codice, orario<input data-l="book" data-id="${esc(x.id)}" data-f="n" value="${esc(x.n)}"></label>${/^https:\/\//.test(x.u||'')?`<div class="lk"><a href="${esc(x.u)}" target="_blank" rel="noopener">Sito ufficiale</a></div>`:''}</div>`).join('');
 $('pack').innerHTML=S.pack.map(x=>row(x,'pack')).join('');const k=S.pack.filter(x=>x.d).length;$('packn').textContent=k==S.pack.length?'Zaino pronto, si esce.':`${k} di ${S.pack.length} cose pronte.`}
const tab=t=>{for(const s of document.querySelectorAll('main>section'))s.hidden=s.id!=t;for(const b of document.querySelectorAll('nav button'))b.dataset.t==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')};
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){tab(b.dataset.t);if(b.dataset.t=='giorni')drawDay();scrollTo(0,0)}};
document.addEventListener('change',e=>{const{l,id,f}=e.target.dataset;if(!l)return;const x=list(l).find(x=>x.id==id);if(!x)return;if(f)x[f]=e.target.value;else x.d=e.target.checked;save();if(!f)draw()});
document.addEventListener('focusout',e=>{const s=e.target;if(!s.isContentEditable)return;const x=list(s.dataset.l).find(x=>x.id==s.dataset.id),v=s.textContent.trim();if(!x)return;if(v)x.t=v;s.textContent=x.t;save()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.isContentEditable){e.preventDefault();e.target.blur()}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-day],[data-p]');if(g){if(g.dataset.p){sel=+g.dataset.p;drawProf();$('pbtn').children[sel].focus()}else goDay(+(g.dataset.go??g.dataset.day));return}
 const b=e.target.closest('[data-del]');if(!b)return;const a=list(b.dataset.l),i=a.findIndex(x=>x.id==b.dataset.del);if(i<0)return;const[x]=a.splice(i,1);save();draw();toast('Eliminato',()=>{a.splice(i,0,x);save();draw()})});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,push=(a,i,o={})=>{const v=$(i).value.trim();if(v){a.push({id:uid(),t:v,d:false,...o});$(i).value=''}};
 if(f.dataset.add)push(S.lists[+f.dataset.add],'addn');if(f.id=='fp')push(S.pack,'pt');if(f.id=='fv')push(S.bag,'vt',{c:$('vc').value,w:who});if(f.id=='fb')push(S.book,'bt',{n:'',u:''});
 if(f.id=='fs'){const a=num($('sa').value);if(!(a>0)){toast('Scrivi un importo valido');return}S.exp.push({id:uid(),t:$('sw').value.trim(),a,c:$('sc').value,p:+$('sp').value,date:iso(new Date())});$('sw').value=$('sa').value=''}
 save();draw()});
$('bud').onchange=e=>{const v=num(e.target.value||0);if(v>=0)S.budget=v;else toast('Budget non valido');save();draw()};
$('exp').onclick=async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);toast('Dati copiati')}catch{$('io').hidden=false;$('iotext').value=t;$('iotext').select();toast('Copia il testo selezionato')}};
$('imp').onclick=()=>{$('io').hidden=false;$('iotext').value='';$('iotext').focus()};
$('ioload').onclick=()=>{let n;try{n=upgrade(JSON.parse($('iotext').value))}catch{}if(!n){toast('Il testo non è una copia valida');return}const old=S;S=n;save();draw();$('io').hidden=true;toast('Dati importati',()=>{S=old;save();draw()})};
if(self!==top||matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
const start=d=>{S=upgrade(d)||upgrade(get(KEY))||upgrade(get(OLDKEY))||seed();cur=Math.max(0,tidx);draw();tab('home')};
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
if('serviceWorker'in navigator&&self===top){const had=navigator.serviceWorker.controller;let done;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload()}});navigator.serviceWorker.register('sw.js').catch(()=>{})}
}

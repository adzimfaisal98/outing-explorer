const I=Object.fromEntries(["bake", "boat", "boil", "botani", "car", "cashier", "che", "chef", "cityview", "cloth", "coin", "deck", "fountain", "gravy", "greet", "group", "helper", "jewel", "keris", "klcc", "mac", "mash", "muz", "oldphoto", "oni", "pea", "perm", "pie", "pot", "roof", "saus", "server", "soft", "touch", "tower118", "towers", "turn", "window"].map(n=>[n,n+'.jpg']));
const app=document.getElementById('app');
/* students: names and progress stay in this device's storage only */
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let students=read('outing.students',[]),sid=read('outing.current','guest');
if(!students.some(s=>s.id===sid))sid='guest';
let S=read('outing.s.'+sid,{});
const save=()=>{if(!write('outing.s.'+sid,S))cheer('⚠️ Not saved')};
const who=()=>students.find(s=>s.id===sid)?.name||'Guest';
function choose(id){sid=id;write('outing.current',id);S=read('outing.s.'+id,{});go('')}
function studentCard(){const name=h('input',{type:'text',maxlength:'30',placeholder:'Student name','aria-label':'Student name',autocomplete:'off'});let armed;
const add=e=>{e.preventDefault();const n=name.value.trim();if(!n)return;const id='s'+Date.now().toString(36);students.push({id,name:n});write('outing.students',students);choose(id)};
return h('section',{class:'card'},h('div',{class:'head'},h('h2',{},'Who is exploring?')),
h('div',{class:'row'},...[{id:'guest',name:'Guest'},...students].map(s=>h('button',{class:s.id===sid?'on':'','aria-pressed':String(s.id===sid),onclick:()=>choose(s.id)},s.name))),
h('form',{class:'add',onsubmit:add},name,h('button',{type:'submit'},'➕ Add')),
sid!=='guest'&&h('button',{onclick:e=>{if(!armed){armed=true;e.target.textContent='Tap again to delete '+who()+' and their progress';return}try{localStorage.removeItem('outing.s.'+sid)}catch(x){}students=students.filter(s=>s.id!==sid);write('outing.students',students);choose('guest')}},'🗑️ Remove this student'))}
function h(t,a={},...k){const e=document.createElement(t);for(const[x,v]of Object.entries(a)){if(x.startsWith('on'))e[x]=v;else if(v!=null&&v!==false)e.setAttribute(x,v)}e.append(...k.filter(x=>x!=null&&x!==false));return e}
function say(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.85;u.lang='en-GB';speechSynthesis.speak(u)}catch(e){}}
let ct;function cheer(t='⭐'){const c=document.getElementById('cheer');c.textContent=t;c.style.opacity=1;clearTimeout(ct);ct=setTimeout(()=>c.style.opacity=0,800)}
function card(title,info,...k){return h('section',{class:'card'},h('div',{class:'head'},h('h2',{},title),h('button',{'aria-label':'Read aloud',onclick:()=>say(title+'. '+info)},'🔊')),h('p',{},info),...k)}
const pic=(k,e)=>k?h('img',{src:I[k],alt:''}):h('span',{class:'e'},e);
/* multi tick: items [id,label,imgKey,emoji] */
function ticks(key,items,cols){const g=h('div',{class:'grid '+(cols==3?'g3':'')}),n=h('p',{});const set=S[key]||(S[key]={});
const count=()=>{const c=items.filter(i=>set[i[0]]).length;n.textContent=c==items.length?'🎉 All '+c+' done!':c+' / '+items.length};
items.forEach(([id,l,k,e])=>{const b=h('button',{class:'tile'+(set[id]?' on':''),'aria-pressed':!!set[id],onclick:()=>{set[id]=!set[id];b.classList.toggle('on',set[id]);b.setAttribute('aria-pressed',set[id]);save();count();if(set[id]){say(l);cheer(items.every(i=>set[i[0]])?'🎉':'⭐')}}},pic(k,e),h('span',{},l));g.append(b)});count();return h('div',{},g,n)}
/* pick one */
function pick(key,opts,cols=3,right){const g=h('div',{class:'grid '+(cols==3?'g3':'')});const bs=opts.map(([l,e,k])=>{const b=h('button',{class:'tile',onclick:()=>{S[key]=l;save();paint();if(!right){say(l);cheer(e||'⭐')}else if(right.includes(l)){say('Yes! '+l);cheer('🎉')}else say('Try again')}},(e||k)?pic(k,e):null,h('span',{},l));g.append(b);return[b,l]});
const paint=()=>bs.forEach(([b,l])=>{b.classList.toggle('on',S[key]==l&&(!right||right.includes(l)));b.classList.toggle('no',S[key]==l&&!!right&&!right.includes(l))});paint();return g}
function order(){const good=['boil','gravy','mash','bake'],lab={bake:'Add cheese and bake.',boil:'Boil macaroni.',gravy:'Make gravy (with sausages and vegetables).',mash:'Add mash potato on top.'};
const g=h('div',{class:'grid'}),m=h('p',{});let done=S.order||0;
const draw=()=>{g.replaceChildren(...['bake','boil','gravy','mash'].map(k=>{const i=good.indexOf(k);return h('button',{class:'tile'+(i<done?' on':''),onclick:()=>{if(i<done)return say(lab[k]);if(i==done){done++;S.order=done;save();say(lab[k]);cheer(done==4?'🥧':'⭐');draw()}else{say('Not yet. What comes first?');m.textContent='Not yet. Which step comes next?'}}},i<done?h('span',{class:'badge'},i+1):null,pic(k),h('span',{},lab[k]))}));m.textContent=done==4?'🎉 Pie is ready!':'Tap step '+(done+1)};
draw();return h('div',{},g,m,h('button',{onclick:()=>{done=S.order=0;save();draw()}},'↺ Again'))}
function stars(key){const d=h('div',{class:'row'});const p=()=>d.replaceChildren(...[1,2,3,4,5].map(i=>h('button',{'aria-label':i+' stars',onclick:()=>{S[key]=i;save();p();cheer('⭐')}},(S[key]>=i)?'⭐':'☆')));p();return d}
function text(key,ph){return h('input',{type:'text',value:S[key]||'',placeholder:ph,'aria-label':ph,oninput:e=>{S[key]=e.target.value;save()}})}
/* drawing */
function pad(key,w,ht,bg,colors=['#22304a','#d33','#2456c7','#1f9d55','#e8a100','#8a3fc4'],after){
const c=h('canvas',{width:w,height:ht}),x=c.getContext('2d'),ink=h('canvas',{width:w,height:ht}),ix=ink.getContext('2d');let col=colors[0],last;
const paint=()=>{x.clearRect(0,0,w,ht);x.fillStyle='#fff';x.fillRect(0,0,w,ht);bg&&bg(x,w,ht);x.drawImage(ink,0,0);after&&after(x,w,ht)};
if(S[key]){const im=new Image;im.onload=()=>{ix.drawImage(im,0,0);paint()};im.src=S[key]}
const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-3)*w/(r.width-6),(e.clientY-r.top-3)*ht/(r.height-6)]};
const line=(a,b)=>{ix.strokeStyle=col;ix.lineWidth=col=='erase'?28:6;ix.globalCompositeOperation=col=='erase'?'destination-out':'source-over';ix.lineCap='round';ix.beginPath();ix.moveTo(...a);ix.lineTo(b[0]+.1,b[1]);ix.stroke();paint()};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);last=at(e);line(last,last)};
c.onpointermove=e=>{if(!last)return;const p=at(e);line(last,p);last=p};
c.onpointerup=c.onpointercancel=()=>{if(last){last=null;S[key]=ink.toDataURL();save()}};
const bar=h('div',{class:'row'},...colors.map(k=>h('button',{'aria-label':'colour',style:'background:'+k,onclick:()=>col=k},' ')),h('button',{onclick:()=>col='erase'},'🧽'),h('button',{onclick:()=>{ix.clearRect(0,0,w,ht);delete S[key];save();paint()}},'🗑️'));
paint();return h('div',{},c,bar)}
const T=new Image;T.onload=()=>go('klcc',true);
function towers(){return pad('towers',440,618,(x,w,ht)=>T.complete&&x.drawImage(T,0,0,w,ht))}
function leaf(x,w,ht){x.save();x.translate(w/2,ht/2);x.strokeStyle='#2e7d32';x.lineWidth=4;x.beginPath();x.moveTo(-200,0);x.quadraticCurveTo(-20,-190,200,0);x.quadraticCurveTo(-20,190,-200,0);x.stroke();x.beginPath();x.moveTo(-230,0);x.lineTo(180,0);for(let i=-130;i<130;i+=55){const a=Math.max(20,75-Math.abs(i)*.3);x.moveTo(i,0);x.lineTo(i+55,-a);x.moveTo(i,0);x.lineTo(i+55,a)}x.stroke();x.restore()}
/* crayon rubbing: veins show only where coloured */
function rubbing(){const w=520,ht=300,v=h('canvas',{width:w,height:ht}),vx=v.getContext('2d');leaf(vx,w,ht);
const t=h('canvas',{width:w,height:ht}),tx=t.getContext('2d');
return pad('rub',w,ht,null,['#7cb342','#f9a825','#ef6c00','#8d6e63'],(x)=>{const d=x.getImageData(0,0,w,ht);tx.clearRect(0,0,w,ht);const m=tx.createImageData(w,ht);for(let i=0;i<d.data.length;i+=4)if(d.data[i]<252||d.data[i+2]<252)m.data[i+3]=255;tx.putImageData(m,0,0);tx.globalCompositeOperation='source-in';tx.drawImage(v,0,0);tx.globalCompositeOperation='source-over';x.drawImage(t,0,0)})}
/* sound map */
function soundMap(){const set=S.sounds||(S.sounds=[]);let now='🐦';const m=h('div',{class:'stage',style:'aspect-ratio:1;border-radius:50%;background:#f2fbec'},h('div',{style:'position:absolute;inset:38%;background:#d5efc3;border-radius:50%;display:grid;place-items:center;font-weight:bold'},'Me 👂'));
const add=([e,x,y])=>m.append(h('span',{class:'st',style:`left:calc(${x}% - 22px);top:calc(${y}% - 30px);cursor:default`},e));set.forEach(add);
m.onclick=ev=>{const r=m.getBoundingClientRect(),s=[now,(ev.clientX-r.left)/r.width*100,(ev.clientY-r.top)/r.height*100];set.push(s);add(s);save()};
const bs=[['🐦','Birds'],['🍃','Leaves'],['💧','Water'],['🗣️','People'],['🐝','Insects']].map(([e,l])=>h('button',{class:'tile'+(e==now?' on':''),onclick:ev=>{now=e;bs.forEach(b=>b.classList.remove('on'));ev.currentTarget.classList.add('on');say(l)}},h('span',{},e),h('small',{},l)));
return h('div',{},h('div',{class:'row'},...bs),h('p',{},'Pick a sound, then tap where you heard it.'),m,h('button',{onclick:()=>{S.sounds=[];save();go('botani',true)}},'↺ Clear'))}
/* photo + stickers: photo is shrunk and saved on this device */
function photo(key,stickers){const pk='photo_'+key,sk='stk_'+key,s=h('div',{class:'stage'}),msg=h('p',{'aria-live':'polite'});
const put=()=>{s.querySelector('img')?.remove();if(S[pk])s.prepend(h('img',{src:S[pk],alt:'Your photo'}))};
const place=item=>{const t=h('span',{class:'st',style:`left:${item[1]}%;top:${item[2]}px`},item[0]);let o;
t.onpointerdown=e=>{t.setPointerCapture(e.pointerId);o=[e.clientX-t.offsetLeft,e.clientY-t.offsetTop]};
t.onpointermove=e=>{if(o){t.style.left=e.clientX-o[0]+'px';t.style.top=e.clientY-o[1]+'px'}};
t.onpointerup=t.onpointercancel=()=>{if(o){o=null;item[1]=t.offsetLeft/s.clientWidth*100;item[2]=t.offsetTop;save()}};s.append(t)};
put();(S[sk]||[]).forEach(place);
const f=h('input',{type:'file',accept:'image/*','aria-label':'Add a photo',onchange:e=>{const file=e.target.files[0];if(!file)return;const url=URL.createObjectURL(file),im=new Image;
im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=h('canvas',{width:Math.round(im.width*k),height:Math.round(im.height*k)});c.getContext('2d').drawImage(im,0,0,c.width,c.height);S[pk]=c.toDataURL('image/jpeg',.75);URL.revokeObjectURL(url);save();put();msg.textContent='';cheer('📸')};
im.onerror=()=>msg.textContent='This picture could not be opened. Try another one.';im.src=url}});
const bar=h('div',{class:'row'},...stickers.map(k=>h('button',{onclick:()=>{const item=[k,20+Math.random()*55,20+Math.random()*100];(S[sk]||(S[sk]=[])).push(item);place(item);save()}},k)));
return h('div',{},h('p',{},f),msg,bar,s)}
const places={
muzium:['Muzium Negara','muz',()=>[
card('Mission 1: Museum Scavenger Hunt','Look around the museum. Tick (✔) when you find each item.',ticks('m1',[['keris','Keris','keris'],['coin','Syiling Lama (Old coins)','coin'],['cloth','Pakaian Tradisional (Traditional clothes)','cloth'],['boat','Perahu (Traditional boat)','boat'],['pho','Gambar Lama (Old photograph)','oldphoto'],['jew','Perhiasan Tradisional (Traditional jewellery)','jewel']])),
card('Mission 2: Museum Social Skills Mission','Practise good behaviour at the museum. Tick (✔) when you do it!',ticks('m2',[['a','Speak softly in the museum.','soft'],['b','Wait for your turn.','turn'],['c','Look at the exhibits without touching.','touch'],['d','Stay with your group.','group'],['e','Greet the museum staff politely.','greet'],['f','Ask for permission before taking photos.','perm']]))]],
cafe:['Shepherd’s Pie','pie',()=>[
card('1. Meet the Ingredients','Look at the ingredients. Tick (✔) the ones we use for Shepherd’s Pie.',ticks('c1',[['mac','Macaroni','mac'],['sau','Sausages','saus'],['car','Carrot','car'],['pea','Peas','pea'],['oni','Onion','oni'],['che','Cheese','che'],['pot','Potato','pot']],3)),
card('2. Cooking Time','Put the steps in order by writing 1, 2, 3, 4 based on how we make Shepherd’s Pie.',order()),
card('3. Be a Café Worker','Tick (✔) the café job you tried today.',ticks('c3',[['chef','Chef (Prepare food)','chef'],['ser','Server (Serve food)','server'],['cas','Cashier (Take order / handle payment)','cashier'],['hel','Café Helper (Clean and tidy)','helper']])),
card('4. My Shepherd’s Pie','Did you enjoy making Shepherd’s Pie?',pick('enjoy',[['Yes','😊'],['No','☹️']],2),h('p',{},'How does it taste?'),pick('taste',[['Delicious','😋'],['Okay','😐'],['Not for me','😕']]),h('p',{},'My rating'),stars('rate'))]],
wizard:['Harry Potter Festive Park',null,()=>[
card('Mission 1: House Sorting Spotter','Circle the house colours or crests you spot!',ticks('spot',[['g','Gryffindor (Red & Gold)',0,'🔴🟡'],['s','Slytherin (Green & Silver)',0,'🟢⚪'],['h','Hufflepuff (Yellow & Black)',0,'🟡⚫'],['r','Ravenclaw (Blue & Bronze)',0,'🔵🟤']]),h('p',{},'Which one did you see most?'),pick('house',[['Gryffindor','🔴🟡'],['Slytherin','🟢⚪'],['Hufflepuff','🟡⚫'],['Ravenclaw','🔵🟤']],2)),
card('Mission 2: Wizard’s Treasure Hunt','Explore the festive park! Find and tick (✔) these magical items.',ticks('w2',[['l','Fairy Lights',0,'✨'],['n','Lantern',0,'🏮'],['b','Magic Books',0,'📚'],['r','Broomstick',0,'🧹']])),
card('Mission 3: Design Your Own Wand or Spell','Draw your own magical wand and create a spell name!',h('p',{},'Choose a wand shape:'),pick('shape',[['Straight','📏'],['Curved','〰️'],['Twisted','🌀']]),h('p',{},'Choose a decoration:'),pick('deco',[['Star','⭐'],['Moon','🌙'],['Gem','💎'],['Vines','🌿']],2),h('p',{},'Think of a spell power:'),pick('power',[['Light','⚡'],['Protect','🛡️'],['Find','🔍'],['Grow','🌱']],2),h('p',{},'My Wand Design'),pad('wand',520,260),h('p',{},'My Spell Name:'),text('spell','My Spell Name')),
card('Mission 4: Group Photo Mission','Find these things and take a group photo!',ticks('w4',[['s','Something sparkly',0,'✨'],['g','Something golden',0,'🪙'],['m','Something that looks magical',0,'🧙']],3),h('p',{},'Our Magical Group Photo'),photo('group',['⭐','✨','🌙','🧹']))]],
klcc:['KLCC','klcc',()=>[
card('Mission 1: Shape Hunt!','Look around KLCC and find these shapes. Tick (✔) when you find them!',ticks('k1',[['c','Circle',0,'🔴'],['t','Triangle',0,'🔺'],['r','Rectangle',0,'🟦']],3),h('p',{},'Examples you might see:'),h('div',{class:'grid g3'},...[['fountain','Circle (Fountain)'],['roof','Triangle (Building roof)'],['window','Rectangle (Window)']].map(([k,l])=>h('div',{class:'tile'},pic(k),h('span',{},l))))),
card('Mission 2: Twin Towers Drawing','Complete the drawing of the Petronas Twin Towers. Use the left side as a guide.',towers()),
card('My KLCC Souvenir Page','Stick a ticket, a sticker, or a leaf from today’s visit here!',photo('klcc',['🎫','🍃','⭐','😊']))]],
view:['The View @ 118','tower118',()=>{const q=(k,t,o,r)=>[h('p',{},h('b',{},t)),pick(k,o.map(x=>[x]),3,r||null)];return[
h('p',{class:'sub'},'Merdeka 118 (The View @ 118) • The View Observation Deck (Level 118)'),h('img',{class:'hero',src:I.deck,alt:'The View Observation Deck'}),
card('Mission 1: The View Experience!','Tick (✓) the correct answer.',
...q('q1','Which floor did we go to at The View 118?',['Level 118','Level 116','Level 115']),
...q('q2','What can you see from The View 118?',['The Kuala Lumpur city skyline','Other tall buildings','Both'],['Both']),
...q('q3','How many floors are there at 118 Mall?',['118 floors','120 floors','108 floors']),
...q('q4','Which is the tallest building in Malaysia?',['KL Tower','Merdeka 118','Petronas Twin Towers'],['Merdeka 118'])),
card('Mission 2: How Do I Feel About the Height?','Circle your feeling.',pick('feel',[['Excited','🤩'],['Amazed','😊'],['Okay','😐'],['Nervous','🙁'],['Scared','😨']])),
card('Mission 3: What Else Can I Notice?','I-Spy from The View! Tick (✓) when you spot it.',h('img',{class:'hero',src:I.cityview,alt:''}),ticks('v3',[['b','A tall building',0,'🏙️'],['h','Hills or mountains',0,'⛰️'],['p','A park or green area',0,'🌳'],['r','A road with cars',0,'🛣️'],['w','A river or lake',0,'🏞️']])),
card('Fun Fact!','Merdeka 118 is the tallest building in Malaysia, with 118 storeys!')]}],
botani:['Taman Botani','botani',()=>[
card('Mission 1: Nature Bingo!','Find these in Taman Botani and tick (✓) when you spot them!',h('p',{},h('b',{},'My Bingo Score:')),ticks('b1',[['t','Tree',0,'🌳'],['l','Leaf',0,'🍃'],['f','Flower',0,'🌺'],['b','Bird',0,'🐦'],['i','Insect',0,'🐜'],['r','Rock',0,'🪨'],['w','Water',0,'💧'],['br','Fallen branch',0,'🪵']])),
card('Mission 2: Leaf Rubbing!','Find a leaf with an interesting shape or texture. Place it under this paper and rub it gently with a crayon.',h('ol',{},h('li',{},'Choose a leaf.'),h('li',{},'Put it under the paper.'),h('li',{},'Rub gently with a crayon.')),rubbing()),
card('Mission 3: Sound Map!','Sit quietly for a few minutes. Listen to the sounds around you and draw or write what you hear in the map.',h('p',{},'Examples of sounds: Birds chirping, Leaves rustling, Water flowing, People talking, Insects buzzing'),h('p',{},h('b',{},'My Sound Map')),soundMap(),text('soundnote','Write what you hear'))]]};
const subs={muzium:'Museum Detective',cafe:'Autism Café • Cooking Activity',wizard:'Magical Activity Mission',klcc:'Kuala Lumpur City Centre',view:'Experience',botani:'Kuala Lumpur • Nature Explorer'};
const keys={muzium:['m1','m2'],cafe:['c1','order','c3','enjoy','taste','rate'],wizard:['spot','house','w2','shape','deco','power','wand','spell','w4','photo_group','stk_group'],klcc:['k1','towers','photo_klcc','stk_klcc'],view:['q1','q2','q3','q4','feel','v3'],botani:['b1','rub','sounds','soundnote']};
const done=k=>keys[k].filter(x=>{const v=S[x];return v&&(typeof v!='object'||Object.values(v).some(Boolean))}).length;
let cur;
function go(id,keep){if(keep&&cur!==id)return;const y=scrollY;cur=id;speechSynthesis?.cancel();
if(!places[id]){app.replaceChildren(h('h1',{},'🔎 Outing Explorer'),studentCard(),h('p',{style:'text-align:center'},'Where are we going today?'),h('div',{class:'grid places'},...Object.entries(places).map(([k,[n,img]])=>h('button',{class:'tile',onclick:()=>{location.hash=k}},img?h('img',{src:I[img],alt:''}):h('span',{class:'e'},'🪄'),h('span',{},n),h('progress',{max:keys[k].length,value:done(k)})))));}
else{const[n,img,f]=places[id];let armed=false;app.replaceChildren(...[h('h1',{},n),h('p',{class:'who'},'👤 '+who()),h('p',{style:'text-align:center;margin:0 0 8px'},subs[id]),img?h('img',{class:'hero',src:I[img],alt:''}):null,...f(),
h('button',{onclick:e=>{if(!armed){armed=true;e.target.textContent='Tap again to clear this place';return}keys[id].forEach(k=>delete S[k]);save();go(id)}},'↺ Start this place again'),h('button',{class:'back',onclick:()=>{location.hash=''}},'🏠 Home')].filter(Boolean))}
scrollTo(0,keep?y:0)}
T.src=I.towers;
onhashchange=()=>go(location.hash.slice(1));go(location.hash.slice(1));
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});


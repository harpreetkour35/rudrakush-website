// Groove lab: drums are built in, visitors drag Afterhours Vol 1 basslines onto the tracks.
{
const BPM=124, STEP=60/BPM/4, STEPS=32;
const LANES=[
  {id:'kick',name:'Kick',c:'#ff3b4e',fixed:true},
  {id:'hats',name:'16th hats',c:'#f5e6e8',fixed:true},
  {id:'offhat',name:'Off hat',c:'#ffd23f',fixed:true},
  {id:'snare',name:'Snare',c:'#ffa53c',fixed:true},
  {id:'bass',name:'Bassline',c:'#ff6f91'}
];
const PACK={name:'Afterhours Vol 1',price:'CA$14.99',url:'https://rudrakush.gumroad.com/l/hvqvvw',blurb:'50 bassline loops for deep house, progressive house, techno and melodic techno. MIDI included.'};
const mf=n=>440*Math.pow(2,(n-69)/12);
let ac,master,delay,noiseBuf,analyser;
// fixed four-on-the-floor drums
const DRUMS={
  kick:{hit:s=>s%4==0,play:(t,s,d)=>{V.kick(t,d,{f:165,e:43,dec:.48,v:1});V.noise(t,d,{f:2500,v:.12,dec:.008});duck(t)}},
  hats:{hit:s=>true,play:(t,s,d)=>V.noise(t,d,{f:8500,v:[.035,.08,.16,.09][s%4],dec:.035})},
  offhat:{hit:s=>s%4==2,play:(t,s,d)=>V.noise(t,d,{f:6500,v:.2,dec:.15})},
  snare:{hit:s=>s%8==4,play:(t,s,d)=>{V.noise(t,d,{type:'bandpass',f:1900,q:.8,v:.4,dec:.17});V.tone(t,d,{f:200,f2:150,v:.25,dec:.09})}}
};
// demo basslines (placeholders until the real loops are added): [name, style, root, pattern of 16 steps per bar: note offset or '.']
const BL=[
  ['Rolling','A minor',33,'.000.000.000.000','.000.000.000.000',[0,0]],
  ['Offbeat','A minor',33,'..0...0...0...0.','..0...0...0...0.',[0,-4]],
  ['Gallop','F minor',29,'.0.0.0.0.0.0.0.0','.0.0.0.0.0.0.0.0',[0,3]],
  ['Driving','G minor',31,'0000000000000000','0000000000000000',[0,0]],
  ['Deep sub','D minor',26,'..0.....0.0.....','..0.....0..3....',[0,0]],
  ['Melodic','A minor',33,'.0.7.0.5.0.3.0.5','.0.7.0.5.0.3.0.2',[0,-2]],
  ['Acid','E minor',28,'.0c0.0.3.0c0.7.0','.0c0.0.3.0c0.5.0',[0,0]],
  ['Pluck','C minor',36,'..0..0..0..3..0.','..0..0..0..5..0.',[0,0]],
  ['Bouncy','F# minor',30,'..0.0...0.0...0.','..0.0...0.0..30.',[0,0]],
  ['Afterhours','B minor',35,'.0..0.0..0..0.0.','.0..0.0..0..3.5.',[0,0]],
  ['Groover','A minor',33,'..0..00...0..00.','..0..00...0..37.',[0,0]],
  ['Hypnotic','D minor',26,'.000.000.000.000','.000.000.000.000',[0,1]]
];
const PATCH={Rolling:{cut:950,end:180,q:7,v:.2},Offbeat:{cut:1300,end:260,q:4,v:.22,len:1.6},Gallop:{cut:1100,end:200,q:6,v:.2},Driving:{cut:700,end:200,q:8,v:.17,len:.7},'Deep sub':{cut:500,end:300,q:1,v:.28,len:3,type:'sine'},Melodic:{cut:1600,end:300,q:5,v:.18},Acid:{cut:2600,end:250,q:14,v:.15,type:'square'},Pluck:{cut:2200,end:300,q:3,v:.2,len:1.2},Bouncy:{cut:1200,end:220,q:5,v:.21,len:1.3},Afterhours:{cut:1000,end:220,q:6,v:.21,len:1.2},Groover:{cut:1400,end:240,q:5,v:.2},Hypnotic:{cut:900,end:170,q:9,v:.19}};
const off=ch=>ch=='c'?12:+ch;
const LOOPS=BL.map(([style,key,root,b1,b2,shift],i)=>{const pat=b1+b2,P=PATCH[style];return{id:'bl'+(i+1),lane:'bass',name:`Bassline ${String(i+1).padStart(2,'0')}`,style,key,
  hit:s=>pat[s]!='.',
  play:(t,s,d)=>{const n=root+12+off(pat[s])+shift[s<16?0:1];V.synth(t,d,{notes:[n],dur:STEP*(P.len||.75),v:P.v,cut:P.cut,cutEnd:P.end,q:P.q,det:5,type:P.type||'sawtooth'})}}});
const byId=Object.fromEntries(LOOPS.map(l=>[l.id,l])), laneOf=Object.fromEntries(LANES.map(l=>[l.id,l]));
function duck(t){const g=laneOf.bass.g,h=laneOf.hats.g;if(!g)return;for(const x of[g,h]){if(x===h&&laneOf.hats.muted)continue;if(x===g&&laneOf.bass.muted)continue;x.gain.setValueAtTime(.3,t);x.gain.linearRampToValueAtTime(1,t+.19)}}

// ---- sound engine ----
const SAT=(()=>{const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(2.2*x)/Math.tanh(2.2)}return c})();
const V={
  env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)},
  kick(t,d,o){const os=ac.createOscillator(),g=ac.createGain(),sh=ac.createWaveShaper();sh.curve=SAT;os.frequency.setValueAtTime(o.f,t);os.frequency.exponentialRampToValueAtTime(o.e,t+.1);V.env(g,t,.002,o.v||.95,o.dec);os.connect(sh);sh.connect(g);g.connect(d);os.start(t);os.stop(t+o.dec+.1)},
  noise(t,d,{type='highpass',f=8000,q=1,a=.001,v=.3,dec=.05}){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;fl.Q.value=q;V.env(g,t,a,v,dec);s.connect(fl);fl.connect(g);g.connect(d);s.start(t,Math.random()*.5);s.stop(t+a+dec+.05)},
  clap(t,d){[0,.011,.022].forEach((o,i)=>V.noise(t+o,d,{type:'bandpass',f:1400,q:1.3,v:i==2?.55:.3,dec:i==2?.16:.015}))},
  tone(t,d,{f,f2,type='sine',v=.4,a=.002,dec=.15}){const os=ac.createOscillator(),g=ac.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+dec);V.env(g,t,a,v,dec);os.connect(g);g.connect(d);os.start(t);os.stop(t+a+dec+.05)},
  synth(t,d,{notes,dur,type='sawtooth',v=.1,cut=1800,cutEnd=400,a=.005,rel=.2,det=8,q=4}){const fl=ac.createBiquadFilter(),g=ac.createGain();fl.type='lowpass';fl.Q.value=q;fl.frequency.setValueAtTime(cut,t);fl.frequency.exponentialRampToValueAtTime(cutEnd,t+Math.max(dur,.05));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(dur,a+.001));g.gain.exponentialRampToValueAtTime(.0001,t+dur+rel);fl.connect(g);g.connect(d);for(const n of notes)for(const dt of[-det,det]){const o=ac.createOscillator();o.type=type;o.frequency.value=mf(n);o.detune.value=dt;o.connect(fl);o.start(t);o.stop(t+dur+rel+.05)}},
  sweep(t,d,len){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;s.loop=true;fl.type='bandpass';fl.Q.value=4;fl.frequency.setValueAtTime(300,t);fl.frequency.exponentialRampToValueAtTime(7000,t+len*.95);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+len*.9);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(fl);fl.connect(g);g.connect(d);s.start(t);s.stop(t+len+.05)}
};
function initAudio(){
  if(ac)return;
  ac=new (window.AudioContext||window.webkitAudioContext)();
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=4;
  master=ac.createGain();master.gain.value=.75;
  analyser=ac.createAnalyser();analyser.fftSize=128;
  master.connect(comp);comp.connect(analyser);analyser.connect(ac.destination);
  delay=ac.createDelay(1);delay.delayTime.value=STEP*3;
  const fb=ac.createGain(),dl=ac.createBiquadFilter();fb.gain.value=.38;dl.type='lowpass';dl.frequency.value=2600;
  delay.connect(dl);dl.connect(fb);fb.connect(delay);dl.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const ch=noiseBuf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  for(const l of LANES){l.g=ac.createGain();l.g.gain.value=l.muted?0:1;l.g.connect(master);const snd=ac.createGain();snd.gain.value={snare:.08}[l.id]||0;l.g.connect(snd);snd.connect(delay)}
}

// ---- state ----
const state={pack:'mt',lanes:{},pending:{}};
let playing=false,step=0,nextT=0,timer=0,queue=[],shownStep=-1;

function schedule(){
  while(nextT<ac.currentTime+.12){
    if(step%16==0)for(const k in state.pending){const v=state.pending[k];if(v)state.lanes[k]=v;else delete state.lanes[k];delete state.pending[k];renderLane(k)}
    for(const l of LANES){if(l.muted)continue;const lp=l.fixed?DRUMS[l.id]:byId[state.lanes[l.id]];if(lp&&lp.hit(step))lp.play(nextT,step,l.g)}
    queue.push([step,nextT]);
    nextT+=STEP;step=(step+1)%STEPS;
  }
}
function start(){
  initAudio();ac.resume&&ac.resume();
  if(playing)return;
  for(const k in state.pending){const v=state.pending[k];if(v)state.lanes[k]=v;else delete state.lanes[k];delete state.pending[k]}
  renderRack();
  playing=true;step=0;queue=[];nextT=ac.currentTime+.06;schedule();timer=setInterval(schedule,25);
  setPlayBtn();
}
function stop(){playing=false;clearInterval(timer);queue=[];shownStep=-1;setPlayBtn();clearNow();drawPos(-1)}
function setPlayBtn(){const b=document.getElementById('play');b.setAttribute('aria-label',playing?'Stop':'Play');b.innerHTML=playing?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>'}

function addLoop(id){
  const lp=byId[id];
  initAudio();ac.resume&&ac.resume();
  if(playing&&state.lanes[lp.lane]){state.pending[lp.lane]=id;renderLane(lp.lane)}
  else{state.lanes[lp.lane]=id;delete state.pending[lp.lane];renderLane(lp.lane)}
  if(!playing)start();
  say(`${lp.name} added`);
  update();
}
function removeLane(k){if(playing&&state.lanes[k])state.pending[k]=null;else{delete state.lanes[k];delete state.pending[k]}renderLane(k);update();say('Bassline removed')}

// ---- UI ----
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(t){let l=$('gllive');if(!l){l=document.createElement('p');l.id='gllive';l.setAttribute('role','status');l.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';document.body.append(l)}l.textContent=t}

function renderPacks(){
  $('packs-tabs').innerHTML=`<div class="pk"><span class="glart"></span><span><b>${esc(PACK.name)}</b><small>50 bassline loops · MIDI · ${PACK.price}</small></span></div>`;
  renderLib();
}
function renderLib(){
  const used=new Set([...Object.values(state.lanes),...Object.values(state.pending)]);
  $('lib').innerHTML=LOOPS.map(l=>`<button type="button" class="chip${used.has(l.id)?' inuse':''}" data-id="${l.id}" style="--c:${laneOf.bass.c}"><i></i>${esc(l.name)}<small>${esc(l.style)} · ${esc(l.key)}</small></button>`).join('')+`<p class="more50">+ 38 more in the pack</p>`;
}
function laneHTML(l){
  const id=state.pending[l.id]||state.lanes[l.id],lp=l.fixed?DRUMS[l.id]:id&&byId[id];
  const cells=Array.from({length:STEPS},(_,s)=>`<span${lp&&lp.hit(s)?' class="h"':''}></span>`).join('');
  return `<b><i></i>${l.name}</b>
   <div class="slot">${l.fixed?`<div class="name">${{kick:'Deep punchy kick',hats:'16th hats, pumping',offhat:'Open hat on the offbeat',snare:'Snare on 2 and 4'}[l.id]}<small>Built in</small></div>`:lp?`<div class="name">${esc(lp.name)}<small>${esc(lp.style)} · ${esc(lp.key)} · ${esc(PACK.name)}</small></div>`:`<div class="empty">Drag a bassline here</div>`}<div class="cells">${cells}</div></div>
   <div class="gltools">${lp?`<button type="button" data-mute="${l.id}" aria-pressed="${!!l.muted}" aria-label="Mute ${l.name}">M</button>${l.fixed?'':`<button type="button" data-del="${l.id}" aria-label="Remove the bassline">✕</button>`}`:''}</div>`;
}
function renderRack(){
  $('rack').innerHTML=LANES.map(l=>`<div class="lane${l.fixed?' fixed':''}${l.muted?' muted':''}${state.pending[l.id]?' pending':''}" id="lane-${l.id}" style="--c:${l.c}">${laneHTML(l)}</div>`).join('');
  renderLib();
}
function renderLane(k){const l=laneOf[k],el=$('lane-'+k);if(!el)return;el.className='lane'+(l.fixed?' fixed':'')+(l.muted?' muted':'')+(state.pending[k]?' pending':'');el.innerHTML=laneHTML(l);renderLib();shownStep=-1;update()}
function update(){
  const id=state.pending.bass||state.lanes.bass,lp=id&&byId[id];
  $('buy').innerHTML=`<p>${lp?`Playing <b>${esc(lp.name)}</b> from <b>${esc(PACK.name)}</b>. Like it? Get all 50 loops with MIDI.`:`Drag a bassline from <b>${esc(PACK.name)}</b> onto the tracks to hear it with the drums.`}</p><div class="glrow"><a class="btn" href="${PACK.url}" target="_blank" rel="noopener">Get ${esc(PACK.name)} · ${PACK.price}</a></div>`;
}
function clearNow(){document.querySelectorAll('.cells .now').forEach(e=>e.classList.remove('now'))}
function drawPos(s){const p=$('pos').children,b=s<0?-1:Math.floor(s/4);for(let i=0;i<p.length;i++)p[i].classList.toggle('glon',i==b)}

// visual loop: step lights and meter
const mc=$('meter'),mx=mc.getContext('2d');
function frame(){
  if(playing&&ac){
    let cur=-1;while(queue.length&&queue[0][1]<=ac.currentTime){cur=queue.shift()[0]}
    if(cur>=0&&cur!==shownStep){shownStep=cur;clearNow();document.querySelectorAll('.cells').forEach(c=>c.children[cur]&&c.children[cur].classList.add('now'));drawPos(cur)}
  }
  mx.clearRect(0,0,mc.width,mc.height);
  const n=24,w=mc.width/n;
  if(analyser&&playing){const d=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(d);for(let i=0;i<n;i++){const v=d[Math.floor(i*1.8)]/255,h=Math.max(3,v*mc.height);mx.fillStyle=v>.75?'#ff4d5a':'#b3121f';mx.fillRect(i*w+1,mc.height-h,w-3,h)}}
  else for(let i=0;i<n;i++){mx.fillStyle='#3a2e30';mx.fillRect(i*w+1,mc.height-3,w-3,3)}
  requestAnimationFrame(frame);
}

// drag and drop (mouse and touch), tap to add
let drag=null,ghost=null;
const rack=$('rack');
function overRack(x,y){const r=rack.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
$('lib').addEventListener('pointerdown',e=>{const b=e.target.closest('.chip');if(!b||e.button>0)return;drag={b,id:b.dataset.id,x:e.clientX,y:e.clientY,moved:false};});
addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
    drag.moved=true;ghost=drag.b.cloneNode(true);ghost.classList.add('ghost');$('lab').append(ghost);document.querySelector('.gl').classList.add('dragging');
    $('lane-'+byId[drag.id].lane).classList.add('target');
  }
  if(drag.moved){ghost.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;rack.classList.toggle('over',overRack(e.clientX,e.clientY))}
});
function endDrag(e,cancel){
  if(!drag)return;const d=drag;drag=null;
  if(ghost){ghost.remove();ghost=null}
  document.querySelector('.gl').classList.remove('dragging');rack.classList.remove('over');document.querySelectorAll('.lane.target').forEach(x=>x.classList.remove('target'));
  if(cancel)return;
  if(!d.moved||overRack(e.clientX,e.clientY))addLoop(d.id);
}
addEventListener('pointerup',e=>endDrag(e,false));
addEventListener('pointercancel',e=>endDrag(e,true));
$('lib').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b&&e.detail===0)addLoop(b.dataset.id)}); // keyboard
rack.addEventListener('click',e=>{
  const m=e.target.closest('[data-mute]'),x=e.target.closest('[data-del]');
  if(m){const l=laneOf[m.dataset.mute];l.muted=!l.muted;if(l.g)l.g.gain.setTargetAtTime(l.muted?0:1,ac.currentTime,.01);renderLane(l.id)}
  if(x)removeLane(x.dataset.del);
});
$('play').addEventListener('click',()=>{if(playing)stop();else start()});
$('clear').addEventListener('click',()=>{if(playing&&state.lanes.bass)state.pending.bass=null;else{delete state.lanes.bass;delete state.pending.bass}renderLane('bass');update();say('Bassline removed')});
function surprise(silent){
  const cur=state.pending.bass||state.lanes.bass,opts=LOOPS.filter(l=>l.id!==cur),id=opts[Math.floor(Math.random()*opts.length)].id;
  if(playing&&state.lanes.bass)state.pending.bass=id;else state.lanes.bass=id;
  renderLane('bass');update();if(!silent)say(byId[id].name+' loaded');
}
$('surprise').addEventListener('click',()=>{initAudio();surprise();start()});
$('cards')&&$('cards').addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(!b)return;document.getElementById('lab').scrollIntoView({behavior:'smooth',block:'start'})});
addEventListener('keydown',e=>{if(e.code=='Space'&&e.target===document.body){e.preventDefault();$('play').click()}});

// start with a groove loaded (not playing) so the lab looks alive
state.lanes={bass:'bl1'};
renderPacks();renderRack();update();requestAnimationFrame(frame);
}

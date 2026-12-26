// Groove lab: drums are built in, visitors drag Afterhours Vol 1 basslines onto the tracks.
{
const BPM=127, STEP=60/BPM/4, STEPS=32, BAR=STEP*16, LOOP_URL='/loops/afterhours/';
const LANES=[
  {id:'bass',name:'Bassline',c:'#FF5425'},
  {id:'kick',name:'Kick',c:'#c9c5bc',fixed:true},
  {id:'hats',name:'16th hats',c:'#c9c5bc',fixed:true},
  {id:'offhat',name:'Off hat',c:'#c9c5bc',fixed:true},
  {id:'snare',name:'Snare',c:'#c9c5bc',fixed:true}
];
const PACK={name:'Afterhours Vol 1',price:'CA$14.99',url:'https://rudrakush.gumroad.com/l/hvqvvw',blurb:'50 bassline loops for deep house, progressive house, techno and melodic techno. MIDI included.'};
const mf=n=>440*Math.pow(2,(n-69)/12);
let ac,master,delay,noiseBuf,analyser;
// fixed four-on-the-floor drums
const DRUMS={
  kick:{hit:s=>s%4==0,play:(t,s,d)=>{if(kickBuf){const k=ac.createBufferSource();k.buffer=kickBuf;k.connect(d);k.start(t)}else{V.kick(t,d,{f:165,e:43,dec:.48,v:1});V.noise(t,d,{f:2500,v:.12,dec:.008})}duck(t)}},
  hats:{hit:s=>true,play:(t,s,d)=>V.noise(t,d,{f:8500,v:[.035,.08,.16,.09][s%4],dec:.035})},
  offhat:{hit:s=>s%4==2,play:(t,s,d)=>V.noise(t,d,{f:6500,v:.2,dec:.15})},
  snare:{hit:s=>s%8==4,play:(t,s,d)=>{if(snareBuf){const k=ac.createBufferSource();k.buffer=snareBuf;k.connect(d);k.start(t)}else{V.noise(t,d,{type:'bandpass',f:1900,q:.8,v:.4,dec:.17});V.tone(t,d,{f:200,f2:150,v:.25,dec:.09})}}}
};
// Afterhours Vol 1: 4-bar previews of the real loops (127 BPM). e = loudness of each 16th, 0-9, for the step lights.
const DATA=[{"id":"abstract","name":"Abstract","key":"Dm","e":"3741945843742945944852944844842742743935651844845752945854944855"},{"id":"algorithmic","name":"Algorithmic","key":"E","e":"7319242332000000921724333262425253182433320000009319233232624252"},{"id":"blunt","name":"Blunt","key":"F#","e":"9429209294192092942920929429209294293093942930939429309394293093"},{"id":"cipher","name":"Cipher","key":"F#","e":"0926319329373293183732731836318327373293283732731735327317363273"},{"id":"coarse","name":"Coarse","key":"A#","e":"9285310927219200927531092721920092753109272182109275310927218210"},{"id":"coded","name":"Coded","key":"F","e":"0818527209275272092752320927527209275262092752720927436209275272"},{"id":"crisp","name":"Crisp","key":"E","e":"2529374927382825274927254924391758282429153928441429264739342904"},{"id":"dissonant","name":"Dissonant","key":"Dm","e":"2491913913919551339191391391955133919138138184413381813803809540"},{"id":"drift","name":"Drift","key":"G","e":"0955295554555555295539555454555529552955555454552955395554545555"},{"id":"dystopian","name":"Dystopian","key":"A","e":"0900900900909660090090090090965009009009009096500900900900909650"},{"id":"ethereal","name":"Ethereal","key":"E","e":"0095408200743062007420830084308200732051007210820064208300743073"},{"id":"fractal","name":"Fractal","key":"A#","e":"5209209209209206520920920920920752092092092092095208209209209209"},{"id":"ghostly","name":"Ghostly","key":"D#","e":"0074408400533084108440541084406410733153109551530095415310744185"},{"id":"harmonic","name":"Harmonic","key":"Gm","e":"5409445546436436440944544543543644094454354354354409444434435424"},{"id":"hollow","name":"Hollow","key":"E","e":"5193095351940954519309535194095451930953519409545193095351940954"},{"id":"horizon","name":"Horizon","key":"F#","e":"0096329532853275328532753285329532753285329532753275329532753275"},{"id":"hypnotic","name":"Hypnotic","key":"B","e":"4445409445428544409445445445544445544184554185544094445554444445"},{"id":"immersive","name":"Immersive","key":"E","e":"4094094850957519509409485095751950940948509575185084084850956519"},{"id":"liminal","name":"Liminal","key":"E","e":"5009609096096096600960909609509650095090960950965009509096095095"},{"id":"linear","name":"Linear","key":"G","e":"7181817272529270837263627292616364637261925162426382707153533252"},{"id":"lucid","name":"Lucid","key":"F","e":"1092083183183183109318318317216332631731731631731093183183173185"},{"id":"mesmeric","name":"Mesmeric","key":"D#","e":"9210936252625210826253526262521083109252535252109352535252626310"},{"id":"minimalistic","name":"Minimalistic","key":"Fm","e":"9507408408418410955442540841843095174084184184109554435418418430"},{"id":"modular","name":"Modular","key":"E","e":"5097607643968167706233993076927243954066326242754075638740979176"},{"id":"nebulous","name":"Nebulous","key":"F#","e":"4355508553550955535550855355095553555085535509555355508553551955"},{"id":"neon","name":"Neon","key":"Gm","e":"2544326150940934328534522254344145463451554343334152644333321342"},{"id":"obscure","name":"Obscure","key":"G#m","e":"0095106210721071009410842094108310942073106210731062107310731093"},{"id":"pounding","name":"Pounding","key":"E","e":"4418408400851095552940840095109555274094008510955527408500851085"},{"id":"primal","name":"Primal","key":"D#","e":"0081006100710071006100617215119320610061007100710051006162151193"},{"id":"pulsing","name":"Pulsing","key":"D#","e":"5292414131506193413051836252217231206041213052705130726263203061"},{"id":"quantum","name":"Quantum","key":"Dm","e":"1094109410842094209430842084118420840084208420841084208421742184"},{"id":"rawcut","name":"Rawcut","key":"G","e":"9318318363173100931831836318310093183183631731735318317454173100"},{"id":"rigid","name":"Rigid","key":"F#","e":"0094109410952095309410942095209530941094209520953094109420952095"},{"id":"rolling","name":"Rolling","key":"C","e":"9519519519519191951951951950909095185185185181818518518518519191"},{"id":"rumble","name":"Rumble","key":"A","e":"4109184462091844620918446209184462091844520917445209174452081744"},{"id":"sleek","name":"Sleek","key":"G","e":"5519109100910919551910951091091955191091009109195519109510910919"},{"id":"sparse","name":"Sparse","key":"C#","e":"5539529549549557509549549549509495495195595395595095495595395194"},{"id":"subsonic","name":"Subsonic","key":"Fm","e":"4209426442634343421942734263434342194263426343334219426342644342"},{"id":"surge","name":"Surge","key":"C#","e":"4109209262082082621720836318208263183183621830837317215363083072"},{"id":"swarm","name":"Swarm","key":"G#","e":"4210931093183173108310825310835543208310831731731083108363173555"},{"id":"synthetic","name":"Synthetic","key":"A","e":"0094009400940094009410941094108410941094109410941094109410941083"},{"id":"tactile","name":"Tactile","key":"F","e":"0093217321732173217321632173218321632163217321732163217321732163"},{"id":"taut","name":"Taut","key":"Gm","e":"2452392391839438445239239183843744524824827483464452482472648345"},{"id":"tenebrous","name":"Tenebrous","key":"D#","e":"5050608150506254419162816160315230505383335132523050527252129443"},{"id":"throbbing","name":"Throbbing","key":"F","e":"6160710708082184445535434324214220607206193744553334753933131021"},{"id":"underground","name":"Underground","key":"Dm","e":"9218415081173141711712517217325082173141811613315307225062064141"},{"id":"veiled","name":"Veiled","key":"F#","e":"4409295554092955540929555409295554092955540929555409295554092955"},{"id":"vein","name":"Vein","key":"A#","e":"4988868766666657666665877877776766656576666666586666667666566657"},{"id":"void","name":"Void","key":"E","e":"5555309429292095555520952939309555553095293930955555309529393095"},{"id":"vortex","name":"Vortex","key":"G","e":"0928209328282093282730932827209328373093282720932837309328272093"}];
const LOOPS=DATA.map(d=>({...d,lane:'bass'}));
const byId=Object.fromEntries(LOOPS.map(l=>[l.id,l])), laneOf=Object.fromEntries(LANES.map(l=>[l.id,l]));
function duck(t){const g=laneOf.bass.g,h=laneOf.hats.g;if(!g)return;for(const x of[g,h]){if(x===h&&laneOf.hats.muted)continue;if(x===g&&laneOf.bass.muted)continue;x.gain.setValueAtTime(x===g?.55:.3,t);x.gain.linearRampToValueAtTime(1,t+.19)}}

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
  analyser=ac.createAnalyser();analyser.fftSize=2048;
  master.connect(comp);comp.connect(analyser);analyser.connect(ac.destination);
  delay=ac.createDelay(1);delay.delayTime.value=STEP*3;
  const fb=ac.createGain(),dl=ac.createBiquadFilter();fb.gain.value=.38;dl.type='lowpass';dl.frequency.value=2600;
  delay.connect(dl);dl.connect(fb);fb.connect(delay);dl.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const ch=noiseBuf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  loadKick();
  for(const l of LANES){l.g=ac.createGain();l.g.gain.value=l.muted?0:1;l.g.connect(master);const snd=ac.createGain();snd.gain.value={snare:.08}[l.id]||0;l.g.connect(snd);snd.connect(delay)}
}

// ---- loop files ----
// the kick and snare are Rudra's own samples (loops/kick.wav, loops/snare.wav); built-in sounds play only until they load
let kickBuf=null,snareBuf=null;
const getWav=u=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),kickRaw=getWav('/loops/kick.wav'),snareRaw=getWav('/loops/snare.wav');
function loadKick(){kickRaw.then(ab=>ab&&ac.decodeAudioData(ab.slice(0),b=>kickBuf=b,()=>{}));snareRaw.then(ab=>ab&&ac.decodeAudioData(ab.slice(0),b=>snareBuf=b,()=>{}))}
const bufs={},loading={};
function fetchLoop(id){if(!loading[id])loading[id]=fetch(LOOP_URL+id+'.mp3').then(r=>{if(!r.ok)throw new Error('missing');return r.arrayBuffer()}).catch(e=>{delete loading[id];throw e});return loading[id]}
async function loadLoop(id){
  if(bufs[id])return bufs[id];
  const ab=await fetchLoop(id);initAudio();
  const buf=await new Promise((res,rej)=>ac.decodeAudioData(ab.slice(0),res,rej));
  // some browsers keep the MP3 encoder's silent start (1105 samples); skip it so the loop stays on the beat
  const off=(buf.duration-5*BAR)>.01?1105/44100:0;
  return bufs[id]={buf,off};
}
let bassSrc=null,bassNow=null,abs=0;
function bassAt(t,id){
  if(bassSrc){try{bassSrc.stop(t)}catch(e){}bassSrc=null}
  bassNow=id||null;if(!id)return;
  const b=bufs[id],s=ac.createBufferSource();
  s.buffer=b.buf;s.loop=true;s.loopStart=b.off;s.loopEnd=b.off+4*BAR;s.connect(laneOf.bass.g);
  s.start(t,b.off+(Math.floor(abs/16)%4)*BAR);bassSrc=s;
}

// ---- state ----
const state={lanes:{},pending:{}};
let playing=false,step=0,nextT=0,timer=0,queue=[],shownStep=-1,half=0;

function schedule(){
  while(nextT<ac.currentTime+.12){
    if(abs%16==0){
      const want='bass' in state.pending?state.pending.bass:(state.lanes.bass||null);
      if(want!==bassNow&&(!want||bufs[want])){
        bassAt(nextT,want);
        if(want)state.lanes.bass=want;else delete state.lanes.bass;
        delete state.pending.bass;setTimeout(()=>renderLane('bass'),Math.max(0,(nextT-ac.currentTime)*1000));
      }else if(want===bassNow&&'bass' in state.pending){delete state.pending.bass;setTimeout(()=>renderLane('bass'),0)}
    }
    for(const l of LANES){if(l.muted||!l.fixed)continue;const lp=DRUMS[l.id];if(lp.hit(step))lp.play(nextT,step,l.g)}
    queue.push([step,nextT,abs]);
    nextT+=STEP;step=(step+1)%STEPS;abs++;
  }
}
function start(){
  initAudio();ac.resume&&ac.resume();
  if(playing)return;
  if('bass' in state.pending){if(state.pending.bass)state.lanes.bass=state.pending.bass;else delete state.lanes.bass;delete state.pending.bass}
  if(state.lanes.bass)loadLoop(state.lanes.bass).catch(()=>say('That loop could not load'));
  renderRack();
  playing=true;step=0;abs=0;bassNow=null;queue=[];nextT=ac.currentTime+.08;schedule();timer=setInterval(schedule,25);
  setPlayBtn();
}
function stop(){playing=false;half=0;clearInterval(timer);if(bassSrc){try{bassSrc.stop()}catch(e){}bassSrc=null}bassNow=null;queue=[];shownStep=-1;setPlayBtn();clearNow();drawPos(-1)}
function setPlayBtn(){const b=document.getElementById('play');b.setAttribute('aria-label',playing?'Stop':'Play');b.innerHTML=playing?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>'}

function addLoop(id){
  const lp=byId[id];
  initAudio();ac.resume&&ac.resume();
  loadLoop(id).catch(()=>{say(lp.name+' could not load');if(state.pending.bass===id){delete state.pending.bass;renderLane('bass')}});
  if(playing)state.pending.bass=id;else{state.lanes.bass=id;delete state.pending.bass}
  renderLane('bass');
  if(!playing)start();
  say(`${lp.name} added`);
  update();
}
function removeLane(k){if(playing)state.pending.bass=null;else{delete state.lanes.bass;delete state.pending.bass}renderLane('bass');update();say('Bassline removed')}

// ---- UI ----
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(t){let l=$('gllive');if(!l){l=document.createElement('p');l.id='gllive';l.setAttribute('role','status');l.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';document.body.append(l)}l.textContent=t}

function renderPacks(){
  $('packs-tabs').innerHTML=`<div class="pk"><img class="glart" src="/img/afterhours.jpg" alt="" width="44" height="44"><span><b>${esc(PACK.name)}</b><small>50 bassline loops · MIDI · ${PACK.price}</small></span></div>`;
  renderLib();
}
function renderLib(){
  const used=new Set([...Object.values(state.lanes),...Object.values(state.pending)]);
  $('lib').innerHTML=LOOPS.map(l=>`<button type="button" class="chip${used.has(l.id)?' inuse':''}" data-id="${l.id}" style="--c:${laneOf.bass.c}"><i></i>${esc(l.name)}<small>Key ${esc(l.key)}</small></button>`).join('');
}
function laneHTML(l){
  const id=state.pending[l.id]||state.lanes[l.id],lp=l.fixed?DRUMS[l.id]:id&&byId[id];
  const cells=Array.from({length:STEPS},(_,s)=>{if(!lp)return '<span></span>';if(l.fixed)return `<span${lp.hit(s)?' class="h"':''}></span>`;const v=+lp.e[half*32+s];return v>=2?`<span class="h" style="opacity:${(.12+v*.085).toFixed(2)}"></span>`:'<span></span>'}).join('');
  return `<b><i></i>${l.name}${l.fixed?'':'<span class="badge">The pack</span>'}</b>
   <div class="slot">${l.fixed?`<div class="name">${{kick:'Signature kick',hats:'16th hats, pumping',offhat:'Open hat on the offbeat',snare:'Progressive snare on 2 and 4'}[l.id]}<small>Built in</small></div>`:lp?`<div class="name">${esc(lp.name)}<small>Key ${esc(lp.key)} · ${esc(PACK.name)}</small></div>`:`<div class="empty">Drag a bassline from the pack here</div>`}<div class="cells">${cells}</div></div>
   <div class="gltools">${lp?`<button type="button" data-mute="${l.id}" aria-pressed="${!!l.muted}" aria-label="Mute ${l.name}">M</button>${l.fixed?'':`<button type="button" data-del="${l.id}" aria-label="Remove the bassline">✕</button>`}`:''}</div>`;
}
function renderRack(){
  $('rack').innerHTML=LANES.map(l=>(l.id=='kick'?`<p class="drumhead"><b>Built-in drums</b><span>The same in every groove. Only the bassline changes.</span></p>`:'')+`<div class="lane${l.fixed?' fixed':''}${l.muted?' muted':''}${state.pending[l.id]?' pending':''}" id="lane-${l.id}" style="--c:${l.c}">${laneHTML(l)}</div>`).join('');
  renderLib();
}
function renderLane(k){const l=laneOf[k],el=$('lane-'+k);if(!el)return;el.className='lane'+(l.fixed?' fixed':'')+(l.muted?' muted':'')+(state.pending[k]?' pending':'');el.innerHTML=laneHTML(l);renderLib();shownStep=-1;update()}

function update(){
  const id=state.pending.bass||state.lanes.bass,lp=id&&byId[id];
  $('buy').innerHTML=`<p>${lp?`Playing <b>${esc(lp.name)}</b> from <b>${esc(PACK.name)}</b>. Like it? Get all 50 loops with MIDI.`:`Drag a bassline from <b>${esc(PACK.name)}</b> onto the tracks to hear it with the drums.`}</p><div class="glrow"><a class="btn" href="${PACK.url}" target="_blank" rel="noopener">Get ${esc(PACK.name)} · ${PACK.price}</a></div>`;
}
function clearNow(){document.querySelectorAll('.cells .now').forEach(e=>e.classList.remove('now'))}
function drawPos(s){const P=$('pos');if(!P)return;const p=P.children,b=s<0?-1:Math.floor(s/4);for(let i=0;i<p.length;i++)p[i].classList.toggle('glon',i==b)}

// visual loop: step lights and meter
const mc=$('meter'),mx=mc.getContext('2d');
function frame(){
  if(playing&&ac){
    let cur=-1,ab=-1;while(queue.length&&queue[0][1]<=ac.currentTime){const q=queue.shift();cur=q[0];ab=q[2]}
    if(ab>=0){const h=Math.floor((ab%64)/32);if(h!==half){half=h;renderLane('bass')}}
    if(cur>=0&&cur!==shownStep){shownStep=cur;clearNow();document.querySelectorAll('.cells').forEach(c=>c.children[cur]&&c.children[cur].classList.add('now'));drawPos(cur)}
  }
  // waveform of what is playing
  const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(mc.clientWidth*dpr),H=Math.round(mc.clientHeight*dpr);
  if(W&&H&&(mc.width!==W||mc.height!==H)){mc.width=W;mc.height=H}
  mx.clearRect(0,0,mc.width,mc.height);
  const mid=mc.height/2;
  mx.lineWidth=2*dpr;mx.lineJoin='round';
  if(analyser&&playing){
    const d=new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(d);
    mx.strokeStyle='#FF5425';mx.shadowColor='rgba(255,84,37,.7)';mx.shadowBlur=8*dpr;mx.beginPath();
    for(let x=0;x<mc.width;x++){const v=(d[Math.floor(x/mc.width*d.length)]-128)/128,y=mid-v*mid*.9;x?mx.lineTo(x,y):mx.moveTo(x,y)}
    mx.stroke();mx.shadowBlur=0;
  }else{mx.strokeStyle='#2f3235';mx.beginPath();mx.moveTo(0,mid);mx.lineTo(mc.width,mid);mx.stroke()}
  requestAnimationFrame(frame);
}

// drag and drop (mouse and touch), tap to add
let drag=null,ghost=null;
const rack=$('rack');
function overRack(x,y){const r=rack.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
$('lib').addEventListener('pointerover',e=>{const b=e.target.closest('.chip');if(b)fetchLoop(b.dataset.id).catch(()=>{})});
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
$('clear')&&$('clear').addEventListener('click',()=>{if(playing&&state.lanes.bass)state.pending.bass=null;else{delete state.lanes.bass;delete state.pending.bass}renderLane('bass');update();say('Bassline removed')});
function surprise(silent){
  const cur=state.pending.bass||state.lanes.bass,opts=LOOPS.filter(l=>l.id!==cur),id=opts[Math.floor(Math.random()*opts.length)].id;
  if(playing&&state.lanes.bass)state.pending.bass=id;else state.lanes.bass=id;
  renderLane('bass');update();if(!silent)say(byId[id].name+' loaded');
}
$('surprise')&&$('surprise').addEventListener('click',()=>{initAudio();surprise();start()});
$('cards')&&$('cards').addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(!b)return;document.getElementById('lab').scrollIntoView({behavior:'smooth',block:'start'})});
addEventListener('keydown',e=>{if(e.code=='Space'&&e.target===document.body){e.preventDefault();$('play').click()}});

// start with a groove loaded (not playing) so the lab looks alive
state.lanes={bass:'hypnotic'};fetchLoop('hypnotic').catch(()=>{});
renderPacks();renderRack();update();requestAnimationFrame(frame);
// the heading fills the full width in one line on computers (phones let it wrap)
function fitTitle(){const h=$('glh1');if(!h)return;h.style.fontSize='';if(innerWidth<=700)return;
  h.style.display='inline-block';const w=h.getBoundingClientRect().width,fs=parseFloat(getComputedStyle(h).fontSize);h.style.display='';
  const room=h.parentElement.clientWidth;if(w>0)h.style.fontSize=Math.min(96,fs*room/w*0.995)+'px'}
fitTitle();document.fonts&&document.fonts.ready.then(fitTitle);addEventListener('resize',fitTitle);
}

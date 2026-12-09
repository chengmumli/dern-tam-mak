{
const VERSION='1.3.1';
const NEWS='อานาปานสติ 16 ขั้น · แยกเมนูย่อยในหน้าศึกษา · เพิ่มวงจรฝ่ายดับ และเส้นทางสู่ความดับทุกข์';
const KEY='dtm-data-v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const TH_D=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
const TH_DF=['วันอาทิตย์','วันจันทร์','วันอังคาร','วันพุธ','วันพฤหัสบดี','วันศุกร์','วันเสาร์'];
const TH_M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const TH_MF=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const short=k=>{const d=parseD(k);return TH_D[d.getDay()]+' '+d.getDate()+' '+TH_M[d.getMonth()]};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// ---------- data ----------
let db={entries:[],sila:{},med:[],reflect:{},settings:{mins:5}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)db=Object.assign(db,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){toast('บันทึกไม่ได้ พื้นที่ในเครื่องอาจเต็ม')}};
const toast=t=>{$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2400)};
const today=()=>dkey(new Date());

// ---------- tabs ----------
const titles=['วันนี้','จดบันทึก','สรุปสัปดาห์','ศึกษา'];
const show=i=>{document.querySelectorAll('.scr').forEach((s,k)=>s.classList.toggle('on',k==i));document.querySelectorAll('.tabs button').forEach((b,k)=>b.classList.toggle('on',k==i));$('ttl').textContent=titles[i];if(i==2)renderWeek();if(i==0)renderToday()};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(+b.dataset.go));

// ---------- today ----------
function renderToday(){
 const d=new Date();
 $('today').textContent=TH_DF[d.getDay()]+' '+d.getDate()+' '+TH_MF[d.getMonth()]+' '+(d.getFullYear()+543);
 const day=Math.floor((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(2026,0,1))/864e5);
 const t=TEACH[((day%TEACH.length)+TEACH.length)%TEACH.length];
 $('teach').innerHTML=`<span class="tag">${esc(t.tag)}</span><h2>${esc(t.title)}</h2><div>${esc(t.body)}</div><div class="try">ลองพิสูจน์เอง: ${esc(t.try)}</div><div class="src">ที่มา: ${esc(t.src)}</div>`;
 const done=db.sila[today()]||[];
 $('sila').innerHTML=SILA.map((s,i)=>`<button data-i="${i}" class="${done.includes(i)?'ok':''}"><span class="dot">✓</span>${esc(s)}</button>`).join('');
 const m=db.med.filter(x=>x.date==today()).reduce((a,x)=>a+x.min,0);
 $('medToday').textContent=m?`วันนี้นั่งแล้ว ${m} นาที`:'';
}
$('sila').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;const a=db.sila[today()]||[];db.sila[today()]=a.includes(i)?a.filter(x=>x!=i):[...a,i];save();b.classList.toggle('ok');if(db.sila[today()].length==5)toast('ศีลครบ 5 ข้อวันนี้ อนุโมทนา')};

// ---------- timer ----------
const MINS=[5,10,15,20,30];
let st=db.settings.anaStep||0;
const grpOf=i=>Math.floor(i/4);
function renderStep(){$('stTxt').innerHTML=`<b>ขั้นที่ ${st+1}/16</b> <span class="mute">หมวด${esc(ANA_G[grpOf(st)][0])}</span><div>${esc(ANA[st][0])}</div><div class="mute">${esc(ANA[st][1])}</div>`;$('stPrev').style.opacity=st?1:.3;$('stNext').style.opacity=st<15?1:.3;if($('anaList'))renderAna()}
const setStep=i=>{st=Math.max(0,Math.min(15,i));db.settings.anaStep=st;save();renderStep()};
$('stPrev').onclick=()=>setStep(st-1);$('stNext').onclick=()=>setStep(st+1);
function renderAna(){const cnt={};db.med.forEach(m=>{if(m.step!=null)cnt[m.step]=(cnt[m.step]||0)+m.min});
 $('anaList').innerHTML=ANA_G.map((g,gi)=>`<div class="ag">หมวด${esc(g[0])} <span>${esc(g[1])}</span></div>`+ANA.slice(gi*4,gi*4+4).map((a,k)=>{const i=gi*4+k;return `<button class="ast${i==st?' on':''}" data-i="${i}"><i>${i+1}</i><span>${esc(a[0])}<span class="mute">${esc(a[1])}</span>${cnt[i]?`<span class="cnt">ฝึกแล้ว ${cnt[i]} นาที</span>`:''}</span></button>`}).join('')).join('')}
$('anaList').onclick=e=>{const b=e.target.closest('.ast');if(b){setStep(+b.dataset.i);toast('เลือกขั้นที่ '+(+b.dataset.i+1)+' แล้ว ไปเริ่มที่หน้าวันนี้ได้เลย')}};
let mins=db.settings.mins||5,left=mins*60,run=null,started=0,elapsed=0,inh=false,lock=null,ac=null;
const fmt=s=>Math.floor(s/60)+':'+pad(s%60);
function renderMins(){$('mins').innerHTML=MINS.map(m=>`<button class="chip${m==mins?' on':''}" data-m="${m}">${m} นาที</button>`).join('');$('tm').textContent=fmt(left)}
$('mins').onclick=e=>{const b=e.target.closest('button');if(!b||run||elapsed)return;mins=+b.dataset.m;db.settings.mins=mins;save();left=mins*60;renderMins()};
function bell(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();[0,1.6].forEach(dl=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=528;o.connect(g);g.connect(ac.destination);const t=ac.currentTime+dl;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.4,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+3);o.start(t);o.stop(t+3)})}catch(e){}}
async function wake(on){try{if(on&&navigator.wakeLock)lock=await navigator.wakeLock.request('screen');else if(lock){lock.release();lock=null}}catch(e){}}
function tick(){const s=elapsed+Math.floor((Date.now()-started)/1000);left=Math.max(0,mins*60-s);$('tm').textContent=fmt(left);
 const phase=Math.floor(s/4)%2==0;if(phase!=inh){inh=phase;$('circ').classList.toggle('in',inh);$('circ').textContent=inh?'หายใจเข้า':'หายใจออก'}
 if(left<=0)finish(true)}
$('go').onclick=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 if(run){clearInterval(run);run=null;elapsed+=Math.floor((Date.now()-started)/1000);$('go').textContent='ทำต่อ';$('circ').textContent='พัก';wake(false);return}
 started=Date.now();run=setInterval(tick,250);$('go').textContent='พัก';$('stop').hidden=false;wake(true);tick()};
$('stop').onclick=()=>finish(false);
document.addEventListener('visibilitychange',()=>{if(run&&document.visibilityState=='visible')wake(true)});
function finish(full){const s=elapsed+(run?Math.floor((Date.now()-started)/1000):0);clearInterval(run);run=null;wake(false);
 const m=Math.round(s/60);if(m>=1){db.med.push({id:uid(),date:today(),min:m,at:Date.now(),step:st});save()}
 if(full)bell();elapsed=0;left=mins*60;$('go').textContent='เริ่ม';$('stop').hidden=true;$('circ').classList.remove('in');$('circ').textContent='พร้อม';inh=false;renderMins();renderToday();renderStep();
 toast(m>=1?`นั่งได้ ${m} นาที ลองจดผลหลังปฏิบัติ`:'ไม่ถึง 1 นาที ยังไม่นับ')}

// ---------- journal ----------
let editId=null;
$('feel').innerHTML=FEELS.map(f=>`<button class="chip" data-f="${esc(f)}">${esc(f)}</button>`).join('');
$('feel').onclick=e=>{const c=e.target.closest('.chip');if(c)c.classList.toggle('on')};
$('calm').oninput=e=>$('cv').textContent=e.target.value;
let mode='n';
const setMode=m=>{mode=m;$('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m==m));$('khBox').hidden=m!='k';$('psBox').hidden=m!='p'};
$('mode').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
$('kDoor').innerHTML=DOORS.map(d=>`<button class="chip" data-v="${esc(d)}">${esc(d)}</button>`).join('');
$('kVed').innerHTML=VEDANA.map(d=>`<button class="chip" data-v="${esc(d)}">${esc(d)}</button>`).join('');
$('kDoor').onclick=e=>{const c=e.target.closest('.chip');if(c)c.classList.toggle('on')};
$('kVed').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;const on=!c.classList.contains('on');$('kVed').querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));c.classList.toggle('on',on)};
$('kSeen').onclick=()=>$('kSeen').classList.toggle('ok');
$('khSrc').textContent='ที่มา: '+KH.src;
const chipsOne=(id,arr)=>{$(id).innerHTML=arr.map(d=>`<button class="chip" data-v="${esc(d)}">${esc(d)}</button>`).join('');$(id).onclick=e=>{const c=e.target.closest('.chip');if(!c)return;const on=!c.classList.contains('on');$(id).querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));c.classList.toggle('on',on)}};
chipsOne('pVed',VEDANA);chipsOne('pTan',TANHA);chipsOne('pCut',CUT);
$('psSrc').textContent='ที่มา: '+PS_SRC;
const one=id=>$(id).querySelector('.on')?.dataset.v||'';
const setOne=(id,v)=>$(id).querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.v==v));
const getPs=()=>{const k={phassa:$('pPh').value.trim(),vedana:one('pVed'),tanha:one('pTan'),tanhaT:$('pTanT').value.trim(),upadana:$('pUpa').value.trim(),bhava:$('pBh').value.trim(),cut:one('pCut')};return Object.values(k).some(Boolean)?k:null};
const setPs=k=>{k=k||{};$('pPh').value=k.phassa||'';$('pTanT').value=k.tanhaT||'';$('pUpa').value=k.upadana||'';$('pBh').value=k.bhava||'';setOne('pVed',k.vedana);setOne('pTan',k.tanha);setOne('pCut',k.cut)};
const psHtml=k=>!k?'':`<div class="khv"><div><b>ตามดูวงจร</b></div>${k.phassa?`<div><b>ผัสสะ</b> ${esc(k.phassa)}</div>`:''}${k.vedana?`<div><b>เวทนา</b> ${esc(k.vedana)}</div>`:''}${k.tanha||k.tanhaT?`<div><b>ตัณหา</b> ${esc([k.tanha,k.tanhaT].filter(Boolean).join(': '))}</div>`:''}${k.upadana?`<div><b>อุปาทาน</b> ${esc(k.upadana)}</div>`:''}${k.bhava?`<div><b>ภพ ชาติ ทุกข์</b> ${esc(k.bhava)}</div>`:''}${k.cut?`<div>✓ ${esc(k.cut)}</div>`:''}</div>`;
const psTxt=k=>' | วงจร: '+[k.phassa&&'ผัสสะ '+k.phassa,k.vedana&&'เวทนา '+k.vedana,(k.tanha||k.tanhaT)&&'ตัณหา '+[k.tanha,k.tanhaT].filter(Boolean).join(': '),k.upadana&&'อุปาทาน '+k.upadana,k.bhava&&'ภพ/ทุกข์ '+k.bhava,k.cut&&'รู้ทัน: '+k.cut].filter(Boolean).join(' / ');
const getKh=()=>{const k={event:$('kEv').value.trim(),door:[...$('kDoor').querySelectorAll('.on')].map(c=>c.dataset.v),rupa:$('kRupa').value.trim(),vedana:$('kVed').querySelector('.on')?.dataset.v||'',sanna:$('kSan').value.trim(),sankhara:$('kSak').value.trim(),seen:$('kSeen').classList.contains('ok')};return(k.event||k.door.length||k.rupa||k.vedana||k.sanna||k.sankhara)?k:null};
const setKh=k=>{k=k||{};$('kEv').value=k.event||'';$('kRupa').value=k.rupa||'';$('kSan').value=k.sanna||'';$('kSak').value=k.sankhara||'';$('kDoor').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',(k.door||[]).includes(c.dataset.v)));$('kVed').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',k.vedana==c.dataset.v));$('kSeen').classList.toggle('ok',!!k.seen)};
const khHtml=k=>!k?'':`<div class="khv">${k.event?`<div><b>เหตุการณ์</b> ${esc(k.event)}</div>`:''}${k.door?.length?`<div><b>วิญญาณ</b> รู้ทาง${esc(k.door.join(' '))}</div>`:''}${k.rupa?`<div><b>รูป</b> ${esc(k.rupa)}</div>`:''}${k.vedana?`<div><b>เวทนา</b> ${esc(k.vedana)}</div>`:''}${k.sanna?`<div><b>สัญญา</b> ${esc(k.sanna)}</div>`:''}${k.sankhara?`<div><b>สังขาร</b> ${esc(k.sankhara)}</div>`:''}${k.seen?'<div>✓ เห็นว่าเกิดแล้วดับ ไม่ใช่ตัวเรา</div>':''}</div>`;
function resetForm(){editId=null;$('q1').value=$('q2').value='';$('calm').value=3;$('cv').textContent=3;$('feel').querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));$('formTitle').textContent='บันทึกใหม่';$('cancel').hidden=true;$('save').textContent='บันทึก';setKh(null);setPs(null);setMode('n')}
$('cancel').onclick=resetForm;
$('save').onclick=()=>{
 const feels=[...$('feel').querySelectorAll('.on')].map(c=>c.dataset.f),q1=$('q1').value.trim(),q2=$('q2').value.trim(),kh=mode=='k'?getKh():null,ps=mode=='p'?getPs():null;
 if(!feels.length&&!q1&&!q2&&!kh&&!ps){toast('ลองเลือกความรู้สึก หรือเขียนสักนิดก่อนนะ');return}
 if(editId){const e=db.entries.find(x=>x.id==editId);Object.assign(e,{feels,thought:q1,result:q2,calm:+$('calm').value,upd:Date.now()});if(mode=='k')e.kh=kh;else delete e.kh;if(mode=='p')e.ps=ps;else delete e.ps}
 else db.entries.unshift(Object.assign({id:uid(),date:today(),at:Date.now(),feels,thought:q1,result:q2,calm:+$('calm').value},kh?{kh}:{},ps?{ps}:{}));
 save();resetForm();renderLog();toast('บันทึกแล้ว อนุโมทนา')};
function renderLog(){
 const es=[...db.entries].sort((a,b)=>b.at-a.at);
 $('log').innerHTML=es.length?es.map(e=>{const t=new Date(e.at);return `<div class="ent"><b>${short(e.date)} ${pad(t.getHours())}:${pad(t.getMinutes())} · ใจสงบ ${e.calm}/5</b>${e.feels.length?`<p>${esc(e.feels.join(', '))}</p>`:''}${khHtml(e.kh)}${psHtml(e.ps)}${e.thought?`<p><span class="mute">คิด:</span> ${esc(e.thought)}</p>`:''}${e.result?`<p><span class="mute">ผล:</span> ${esc(e.result)}</p>`:''}<div class="acts"><button data-e="${e.id}">แก้</button><button data-d="${e.id}">ลบ</button></div></div>`}).join(''):'<div class="empty">ยังไม่มีบันทึก เริ่มจดวันนี้ได้เลย</div>'}
let delAsk=null;
$('log').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.e){const x=db.entries.find(y=>y.id==b.dataset.e);editId=x.id;$('q1').value=x.thought;$('q2').value=x.result;$('calm').value=x.calm;$('cv').textContent=x.calm;$('feel').querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',x.feels.includes(c.dataset.f)));$('formTitle').textContent='แก้บันทึก';setKh(x.kh);setPs(x.ps);setMode(x.kh?'k':x.ps?'p':'n');$('cancel').hidden=false;$('save').textContent='บันทึกการแก้ไข';$('s1').scrollTo({top:0,behavior:'smooth'})}
 if(b.dataset.d){if(delAsk!==b.dataset.d){delAsk=b.dataset.d;b.textContent='แตะอีกครั้งเพื่อลบ';setTimeout(()=>{if(delAsk==b.dataset.d){delAsk=null;b.textContent='ลบ'}},3000);return}
  db.entries=db.entries.filter(y=>y.id!=b.dataset.d);delAsk=null;save();renderLog();toast('ลบแล้ว')}};

// ---------- week ----------
let wOff=0;
const monday=off=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7);return d};
function weekData(off){const m=monday(off);const days=[...Array(7)].map((_,i)=>{const d=new Date(m);d.setDate(m.getDate()+i);return dkey(d)});
 const ent=db.entries.filter(e=>days.includes(e.date)),med=db.med.filter(x=>days.includes(x.date));
 const medDays=new Set(med.map(x=>x.date)),silaFull=days.filter(k=>(db.sila[k]||[]).length==5).length;
 const calmBy=days.map(k=>{const a=ent.filter(e=>e.date==k);return a.length?a.reduce((s,e)=>s+e.calm,0)/a.length:null});
 const fc={};ent.forEach(e=>e.feels.forEach(f=>fc[f]=(fc[f]||0)+1));
 const pss=ent.filter(e=>e.ps).map(e=>e.ps),cutC={};pss.forEach(k=>{if(k.cut)cutC[k.cut]=(cutC[k.cut]||0)+1});
 const khs=ent.filter(e=>e.kh).map(e=>e.kh),vc={};khs.forEach(k=>{if(k.vedana)vc[k.vedana]=(vc[k.vedana]||0)+1});
 const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
 return{days,ent,steps:[...new Set(med.filter(x=>x.step!=null).map(x=>x.step+1))].sort((a,b)=>a-b),psN:pss.length,cutC,khN:khs.length,khSeen:khs.filter(k=>k.seen).length,vc,medDays:medDays.size,mins:med.reduce((s,x)=>s+x.min,0),silaFull,calmBy,fc,
  calmMed:avg(days.map((k,i)=>medDays.has(k)?calmBy[i]:null)),calmNo:avg(days.map((k,i)=>!medDays.has(k)?calmBy[i]:null)),calmAvg:avg(calmBy)}}
const f1=x=>x==null?'-':x.toFixed(1);
function changeText(w,p){
 const out=[];const top=Object.entries(w.fc).sort((a,b)=>b[1]-a[1]).slice(0,3);
 if(!w.ent.length&&!w.mins)return 'ยังไม่มีข้อมูลสัปดาห์นี้ ลองนั่งและจดบันทึกสักวันก่อน';
 if(top.length)out.push('ความรู้สึกที่จดบ่อย: '+top.map(([f,n])=>{const d=n-(p.fc[f]||0);return `<b>${esc(f)}</b> ${n} ครั้ง${p.ent.length?` (${d>0?'มากขึ้น '+d:d<0?'น้อยลง '+(-d):'เท่าเดิม'})`:''}`}).join(', '));
 if(w.calmAvg!=null)out.push(`ใจสงบเฉลี่ย <b>${f1(w.calmAvg)}</b>/5${p.calmAvg!=null?` สัปดาห์ก่อน ${f1(p.calmAvg)}`:''}`);
 if(w.calmMed!=null&&w.calmNo!=null)out.push(`วันที่นั่งสมาธิ ใจสงบเฉลี่ย ${f1(w.calmMed)} วันที่ไม่ได้นั่ง ${f1(w.calmNo)}`);
 if(w.khN)out.push(`แยกขันธ์ 5 ไป <b>${w.khN}</b> ครั้ง${p.khN?` (สัปดาห์ก่อน ${p.khN})`:''} · เวทนา ${VEDANA.map(v=>esc(v)+' '+(w.vc[v]||0)).join(', ')} · เห็นว่าเกิดแล้วดับ ${w.khSeen} ครั้ง`);
 if(w.steps.length)out.push(`อานาปานสติที่ฝึก: ขั้นที่ ${w.steps.join(', ')}`);
 if(w.psN)out.push(`ตามดูวงจร <b>${w.psN}</b> ครั้ง${p.psN?` (สัปดาห์ก่อน ${p.psN})`:''} · ${CUT.filter(c=>w.cutC[c]).map(c=>esc(c)+' '+w.cutC[c]).join(', ')||'ยังไม่ได้เลือกว่ารู้ทันตรงไหน'}`);
 if(p.mins||p.medDays)out.push(`เวลานั่งรวม ${w.mins} นาที (สัปดาห์ก่อน ${p.mins} นาที)`);
 return out.map(s=>`<p style="margin:4px 0">${s}</p>`).join('')}
function renderWeek(){
 const w=weekData(wOff),p=weekData(wOff-1),s=parseD(w.days[0]),e=parseD(w.days[6]);
 $('wkLabel').textContent=wOff==0?'สัปดาห์นี้':`${s.getDate()} ${TH_M[s.getMonth()]} – ${e.getDate()} ${TH_M[e.getMonth()]}`;
 $('nextW').disabled=wOff>=0;$('nextW').style.opacity=wOff>=0?.3:1;
 $('stats').innerHTML=`<div><strong>${w.medDays}/7</strong><span>วันที่นั่ง</span></div><div><strong>${w.mins}</strong><span>นาทีรวม</span></div><div><strong>${w.silaFull}/7</strong><span>วันศีลครบ</span></div>`;
 $('bars').innerHTML=w.days.map((k,i)=>{const c=w.calmBy[i];return `<div class="bar"><span>${TH_D[parseD(k).getDay()]}</span><s><i style="width:${c?c*20:0}%"></i></s><span>${c?f1(c):'-'}</span></div>`}).join('');
 $('change').innerHTML=changeText(w,p);
 $('rq').textContent=REFLECT.q;$('rqs').textContent='ที่มา: '+REFLECT.src;
 $('reflect').value=db.reflect[w.days[0]]||''}
$('reflect').oninput=()=>{db.reflect[weekData(wOff).days[0]]=$('reflect').value;save()};
$('prevW').onclick=()=>{wOff--;renderWeek()};$('nextW').onclick=()=>{if(wOff<0){wOff++;renderWeek()}};
$('copySum').onclick=async()=>{const w=weekData(wOff),p=weekData(wOff-1);
 const tmp=document.createElement('div');tmp.innerHTML=changeText(w,p);
 const txt=`สรุปการปฏิบัติ ${$('wkLabel').textContent} (${w.days[0]} ถึง ${w.days[6]})\n- นั่งสมาธิ ${w.medDays}/7 วัน รวม ${w.mins} นาที\n- ศีลครบ 5 ข้อ ${w.silaFull}/7 วัน\n- ใจสงบรายวัน: ${w.days.map((k,i)=>TH_D[parseD(k).getDay()]+' '+(w.calmBy[i]?f1(w.calmBy[i]):'-')).join(', ')}\n${[...tmp.querySelectorAll('p')].map(x=>'- '+x.textContent).join('\n')}\n\nสิ่งที่เห็นด้วยตัวเอง:\n${$('reflect').value||'-'}\n\nบันทึก:\n${w.ent.slice().sort((a,b)=>a.at-b.at).map(e=>`• ${short(e.date)} สงบ ${e.calm}/5 ${e.feels.join(', ')}${e.thought?' | คิด: '+e.thought:''}${e.kh?' | ขันธ์ 5: '+[e.kh.event&&'เหตุการณ์ '+e.kh.event,e.kh.door?.length&&'วิญญาณ '+e.kh.door.join(' '),e.kh.rupa&&'รูป '+e.kh.rupa,e.kh.vedana&&'เวทนา '+e.kh.vedana,e.kh.sanna&&'สัญญา '+e.kh.sanna,e.kh.sankhara&&'สังขาร '+e.kh.sankhara].filter(Boolean).join(' / ')+(e.kh.seen?' (เห็นเกิดดับ)':''):''}${e.ps?psTxt(e.ps):''}${e.result?' | ผล: '+e.result:''}`).join('\n')||'-'}`;
 try{await navigator.clipboard.writeText(txt);toast('คัดลอกแล้ว วางใน LINE หรือแชทได้เลย')}catch(e){toast('คัดลอกไม่ได้ในเบราว์เซอร์นี้')}};

// ---------- backup (zip แบบไม่บีบอัด) ----------
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function makeZip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 for(const[name,text]of files){const nb=enc.encode(name),data=enc.encode(text),c=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);
  parts.push(h.buffer,nb,data);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x800,true);ch.setUint32(16,c,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
  cen.push(ch.buffer,nb);off+=30+nb.length+data.length}
 const cs=cen.reduce((s,x)=>s+(x.byteLength||x.length),0),e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
function readZip(buf){const v=new DataView(buf),out={};let p=0;const dec=new TextDecoder();
 while(p+30<=buf.byteLength&&v.getUint32(p,true)==0x04034b50){const m=v.getUint16(p+8,true),sz=v.getUint32(p+18,true),nl=v.getUint16(p+26,true),xl=v.getUint16(p+28,true);
  const name=dec.decode(new Uint8Array(buf,p+30,nl));if(m!=0)throw new Error('zip');out[name]=dec.decode(new Uint8Array(buf,p+30+nl+xl,sz));p+=30+nl+xl+sz}
 return out}
const stamp=()=>{const d=new Date();return dkey(d)+'_'+pad(d.getHours())+pad(d.getMinutes())};
function toMd(){return '# บันทึกเดินตามมรรค\n\n'+[...db.entries].sort((a,b)=>a.at-b.at).map(e=>`## ${e.date} · ใจสงบ ${e.calm}/5\n- ความรู้สึก: ${e.feels.join(', ')||'-'}\n- ความคิด: ${e.thought||'-'}\n- ผล: ${e.result||'-'}\n${e.ps?'-'+psTxt(e.ps).slice(2)+'\n':''}${e.kh?`- ขันธ์ 5: เหตุการณ์ ${e.kh.event||'-'} / วิญญาณ ${(e.kh.door||[]).join(' ')||'-'} / รูป ${e.kh.rupa||'-'} / เวทนา ${e.kh.vedana||'-'} / สัญญา ${e.kh.sanna||'-'} / สังขาร ${e.kh.sankhara||'-'}${e.kh.seen?' / เห็นเกิดดับ':''}\n`:''}`).join('\n')}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
const payload=()=>JSON.stringify({app:'dern-tam-mak',version:VERSION,exported:new Date().toISOString(),data:db},null,1);
async function share(blob,name){const f=new File([blob],name,{type:blob.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e.name=='AbortError')return}}
 download(blob,name)}
$('expJson').onclick=()=>{share(new Blob([payload()],{type:'application/json'}),'dern-tam-mak_'+stamp()+'.json');db.settings.lastBackup=Date.now();save()};
$('expZip').onclick=()=>{share(makeZip([['data.json',payload()],['บันทึก.md',toMd()]]),'dern-tam-mak_'+stamp()+'.zip');db.settings.lastBackup=Date.now();save()};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{let txt;if(/\.zip$/i.test(f.name)){const z=readZip(await f.arrayBuffer());txt=z['data.json'];if(!txt)throw 0}else txt=await f.text();
  const inc=JSON.parse(txt).data;if(!inc||!Array.isArray(inc.entries))throw 0;
  const have=new Set(db.entries.map(x=>x.id));let n=0;inc.entries.forEach(x=>{if(!have.has(x.id)){db.entries.push(x);n++}});
  const mh=new Set(db.med.map(x=>x.id));(inc.med||[]).forEach(x=>{if(!mh.has(x.id))db.med.push(x)});
  for(const[k,a]of Object.entries(inc.sila||{}))db.sila[k]=[...new Set([...(db.sila[k]||[]),...a])];
  for(const[k,t]of Object.entries(inc.reflect||{}))if(!db.reflect[k])db.reflect[k]=t;
  save();renderLog();renderToday();renderWeek();toast(`กู้คืนแล้ว เพิ่มบันทึก ${n} รายการ (ไม่ซ้ำของเดิม)`)}
 catch(err){toast('ไฟล์นี้อ่านไม่ได้ ลองใช้ไฟล์ที่สำรองจากแอปนี้')}};

// ---------- version & update ----------
$('ver').textContent='เวอร์ชัน '+VERSION;
function banner(html,btns){const b=$('banner');b.innerHTML='<span>'+html+'</span>'+btns;b.hidden=false}
try{const last=localStorage.getItem('dtm-ver');if(last&&last!=VERSION)banner(`อัปเดตแล้ว (เวอร์ชัน ${VERSION}) ${esc(NEWS)}`,'<button class="x" id="bx">ปิด</button>');localStorage.setItem('dtm-ver',VERSION)}catch(e){}
$('banner').onclick=e=>{if(e.target.id=='bx')$('banner').hidden=true;if(e.target.id=='bu'){navigator.serviceWorker?.getRegistration().then(r=>r?.waiting?.postMessage('skip'));setTimeout(()=>location.reload(),400)}};
async function checkUpdate(){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();if(j.version&&j.version!=VERSION)banner(`มีเวอร์ชันใหม่ (${esc(j.version)})`,'<button id="bu">อัปเดต</button>')}catch(e){}}
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{})}
checkUpdate();document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){checkUpdate();renderToday()}});
if(db.entries.length>=5&&(!db.settings.lastBackup||Date.now()-db.settings.lastBackup>14*864e5))setTimeout(()=>toast('ไม่ได้สำรองข้อมูลมา 2 สัปดาห์แล้ว ไปที่หน้าสรุปเพื่อสำรองได้'),1500);

// ---------- study ----------
let psSel=6,psDir='rise';
const showSub=k=>{$('study').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s==k));document.querySelectorAll('[data-sub]').forEach(d=>d.hidden=d.dataset.sub!=k);$('s3').scrollTo({top:0})};
$('study').onclick=e=>{const b=e.target.closest('button');if(b)showSub(b.dataset.s)};
const setDir=d=>{psDir=d;$('psDir').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.d==d));if(d=='cease')psSel=0;renderWheel()};
$('psDir').onclick=e=>{const b=e.target.closest('button');if(b)setDir(b.dataset.d)};
$('goDab').onclick=()=>{showSub('ps');setDir('cease')};
$('goKh').onclick=()=>{show(1);setMode('k');$('s1').scrollTo({top:0})};
$('anaFlow').innerHTML=FLOW.map(f=>`<div><b>${esc(f[0])}</b>${esc(f[1])}</div>`).join('<i>↓</i>');
function renderWheel(){const n=PS.length,r=40;$('wheel').classList.toggle('cease',psDir=='cease');$('psIntro').textContent=psDir=='rise'?'ทุกข์ไม่ได้เกิดลอยๆ แต่อาศัยกันเกิดขึ้นเป็นลูกโซ่ 12 ข้อ แตะแต่ละข้อเพื่ออ่าน':'เมื่อเหตุดับ ผลก็ดับตามกันเป็นลูกโซ่ เริ่มจากอวิชชาดับ จนกองทุกข์ทั้งหมดดับ แตะแต่ละข้อเพื่ออ่าน';$('psSrc2').textContent='ที่มา: '+(psDir=='rise'?PS_SRC:'เทสนาสูตร สังยุตตนิกาย นิทานวรรค เล่ม 16');
 $('wheel').innerHTML=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--line)" stroke-width="1.2"/>${PS.map((_,i)=>{const a=(i+0.5)/n*2*Math.PI-Math.PI/2;return `<path d="M${50+r*Math.cos(a)} ${50+r*Math.sin(a)} l${-2*Math.cos(a+0.6)} ${-2*Math.sin(a+0.6)}" stroke="var(--robe)" stroke-width="1" fill="none"/>`}).join('')}</svg><div class="mid">${psDir=="rise"?"เกิด<br>เพราะอาศัยกัน":"ดับ<br>เพราะเหตุดับ"}</div>`+
 PS.map((x,i)=>{const a=i/n*2*Math.PI-Math.PI/2;return `<button data-i="${i}" class="${[5,6,7].includes(i)?'key ':''}${i==psSel?'on':''}" style="left:${50+r*Math.cos(a)}%;top:${50+r*Math.sin(a)}%">${esc(x[0])}</button>`}).join('');
 const x=PS[psSel];$('psd').innerHTML=`<b>${psSel+1}. ${esc(x[0])}</b> <span class="mute">${esc(x[1])}</span><div style="margin-top:4px">${esc(x[2])}</div><div class="mute" style="margin-top:6px">ในชีวิตประจำวัน: ${esc(x[3])}</div><div class="mute" style="margin-top:6px;font-size:14px">${psDir=='rise'?(psSel?`เพราะ${esc(PS[psSel-1][0])}เป็นปัจจัย ${esc(x[0])}จึงมี`:'ต้นทางของวงจร'):(psSel?`เพราะ${esc(PS[psSel-1][0])}ดับ ${esc(x[0])}จึงดับ`:'เมื่อวิชชาเกิด อวิชชาดับไม่เหลือ ด้วยการคลายกำหนัดโดยสิ้นเชิง')}</div>`}
$('wheel').onclick=e=>{const b=e.target.closest('button');if(b){psSel=+b.dataset.i;renderWheel()}};
$('goPs').onclick=()=>{show(1);setMode('p');$('s1').scrollTo({top:0})};
renderWheel();
// ---------- theme ----------
const applyTheme=t=>{if(t=='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;try{localStorage.setItem('dtm-theme',t)}catch(e){}
 $('theme').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));
 setTimeout(()=>$('tc').content=getComputedStyle(document.body).backgroundColor,0)};
$('theme').onclick=e=>{const b=e.target.closest('button');if(b)applyTheme(b.dataset.t)};
let th='auto';try{th=localStorage.getItem('dtm-theme')||'auto'}catch(e){}applyTheme(th);
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>applyTheme(document.documentElement.dataset.theme||'auto'));

renderStep();renderMins();renderToday();renderLog();
}

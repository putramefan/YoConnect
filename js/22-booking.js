/* ---------- Pemesanan sesi: jadwal prototype + state ---------- */
const bkWeek=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const bkSlotsList=['09:00','10:00','13:00','15:00','16:00'];
const bkSched={ s2:{days:[1,3,5],onlineOnly:true}, c1:{days:[2,4],onlineOnly:false}, k2:{days:[1,2,4],onlineOnly:true} };
let bkState={id:'',mode:'Online',date:'',time:''};
function bkSchedFor(id){ return bkSched[id]||{days:[1,2,3,4,5],onlineOnly:false}; }
function bkInit(n){ return String(n||'').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase(); }
function bkToday(){ const d=new Date(); d.setHours(0,0,0,0); return d; }
function bkIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function bkDays(id,n){
  const sc=bkSchedFor(id), out=[], base=bkToday(); n=n||14;
  for(let i=0;i<n;i++){ const d=new Date(base); d.setDate(base.getDate()+i); out.push({d,iso:bkIso(d),enabled:sc.days.includes(d.getDay())}); }
  return out;
}
function bkHash(x){ let h=7; for(let i=0;i<x.length;i++) h=(h*31+x.charCodeAt(i))>>>0; return h; }
function bkBooked(id,iso,slot){ if(slot===bkSlotsList[bkHash(id+iso)%bkSlotsList.length]) return true; return bkHash(id+iso+slot)%3===0; }
function bkPaintDates(){
  const box=document.getElementById('bkdates'); if(!box) return;
  box.innerHTML=bkDays(bkState.id,14).map(o=>`<button type="button" class="bk-day" aria-pressed="${bkState.date===o.iso}" ${o.enabled?'':'disabled'} onclick="bkSetDate('${o.iso}')"><span>${bkWeek[o.d.getDay()]}</span><b>${o.d.getDate()}</b></button>`).join('');
}
function bkOpenPicker(){ const el=document.getElementById('bkpick'); if(!el) return; if(el.showPicker){ try{ el.showPicker(); return; }catch(e){} } el.focus(); el.click(); }
function bkPaintTimes(){
  const box=document.getElementById('bktimes'); if(!box) return;
  if(!bkState.date){ box.innerHTML='<p class="bk-empty">Pilih tanggal untuk melihat jam.</p>'; return; }
  const wd=new Date(bkState.date+'T00:00:00').getDay();
  if(!bkSchedFor(bkState.id).days.includes(wd)){ box.innerHTML='<p class="bk-empty">Tidak ada jadwal pada tanggal ini.</p>'; return; }
  box.innerHTML=bkSlotsList.map(s=>{ const booked=bkBooked(bkState.id,bkState.date,s); return `<button type="button" class="bk-time" aria-pressed="${bkState.time===s}" ${booked?'disabled':''} onclick="bkSetTime('${s}')">${s}</button>`; }).join('');
}
function bkPaintMode(){
  const box=document.getElementById('bkmodebox'); if(!box) return;
  [...box.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===bkState.mode)));
}
function bkSync(){
  const d=document.getElementById('bkdate'), t=document.getElementById('bktime'), m=document.getElementById('bkmode'), pay=document.getElementById('bkpay');
  if(d) d.value=bkState.date; if(t) t.value=bkState.time; if(m) m.value=bkState.mode;
  const ok=!!(bkState.date&&bkState.time);
  if(pay){ pay.disabled=!ok; pay.textContent=ok?'Simulasikan pembayaran':'Pilih tanggal & waktu'; }
}
function bkSetMode(v){ bkState.mode=v; bkPaintMode(); bkSync(); }
function bkSetDate(iso){ bkState.date=iso; bkState.time=''; bkPaintDates(); bkPaintTimes(); bkSync(); }
function bkSetTime(s){ bkState.time=s; bkPaintTimes(); bkSync(); }
addEventListener('keydown',e=>{ if(e.key==='Escape' && document.querySelector('.bk-modal')) closeModal(); });

function book(id){
  const t=[...tutors,...state.offers].find(x=>x.id===id);
  if(!t) return;
  const fee=Math.round(t.rate*0.02);
  const sc=bkSchedFor(id);
  const extra=tutorExtra[id]||{};
  const topics=(Array.isArray(extra.skills)&&extra.skills.length?extra.skills:[t.title]).filter(Boolean);
  bkState={id,mode:'Online',date:'',time:''};
  const safeTitle=String(t.title||'').replace(/'/g,"\\'");
  document.getElementById('modalroot').innerHTML=`
  <div class="modalback bk-back" onclick="if(event.target===this)closeModal()">
    <div class="bk-modal" role="dialog" aria-modal="true" aria-labelledby="bktitle">
      <div class="bk-head">
        <h2 id="bktitle">Pesan sesi</h2>
        <button class="bk-close" type="button" onclick="closeModal()" aria-label="Tutup">${icon('close')}</button>
      </div>
      <form class="bk-form" onsubmit="submitBooking(event,'${id}','${safeTitle}','${t.rate}')">
        <input type="hidden" name="mode" id="bkmode" value="Online">
        <input type="hidden" name="date" id="bkdate" value="">
        <input type="hidden" name="time" id="bktime" value="">
        <div class="bk-tutor">
          <div class="bk-av">${esc(t.initial||bkInit(t.name))}</div>
          <div class="bk-tutor-id"><b>${esc(t.name)}</b><span>${esc(t.title)}</span></div>
          <div class="bk-rate"><b>${rupiah(t.rate)}</b><span>per sesi</span></div>
        </div>
        ${sc.onlineOnly?'':`<fieldset class="bk-field">
          <legend>Mode belajar</legend>
          <div class="bk-seg" id="bkmodebox">
            <button type="button" data-mode="Online" aria-pressed="true" onclick="bkSetMode('Online')">Online</button>
            <button type="button" data-mode="Tatap muka" aria-pressed="false" onclick="bkSetMode('Tatap muka')">Tatap muka</button>
          </div>
        </fieldset>`}
        <fieldset class="bk-field">
          <legend>Tanggal sesi</legend>
          <div class="bk-datescroll"><div class="bk-datecells" id="bkdates"></div></div>
          <input type="date" id="bkpick" class="bk-dateinput" min="${bkIso(bkToday())}" aria-label="Pilih tanggal lain" onchange="bkSetDate(this.value)">
          <button type="button" class="bk-more" onclick="bkOpenPicker()" aria-label="Pilih tanggal lain">
            ${icon('calendar')} Tanggal lain
          </button>
        </fieldset>
        <fieldset class="bk-field">
          <legend>Waktu</legend>
          <div class="bk-times" id="bktimes"></div>
        </fieldset>
        <div class="bk-field">
          <label class="bk-label" for="bktopic">Tema pembelajaran</label>
          ${topics.length>1
            ? `<select class="bk-input" id="bktopic" name="topic" required>${topics.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select>`
            : `<input class="bk-input" id="bktopic" name="topic" value="${esc(topics[0]||t.title||'Sesi bimbingan')}" readonly aria-readonly="true">`}
          <p class="bk-hint">Tema ditentukan oleh ${esc(t.name)} sebagai penyedia kelas.</p>
        </div>
        <div class="bk-summary">
          <div class="bk-row"><span>Tarif sesi</span><span>${rupiah(t.rate)}</span></div>
          <div class="bk-row"><span>Biaya YoSecure 2%</span><span>${rupiah(fee)}</span></div>
          <div class="bk-total">
            <div class="bk-total-l"><span>Total</span><b>${rupiah(t.rate+fee)}</b></div>
            <button class="bk-pay" id="bkpay" type="submit" disabled>Pilih tanggal &amp; waktu</button>
          </div>
        </div>
      </form>
    </div>
  </div>`;
  bkPaintDates(); bkPaintTimes(); bkSync();
}

function buy(id){
  mktCheckout(id);
}

function auth(reg=false){
  closeModal();
  showAuthGate(reg?'R':'L');
}


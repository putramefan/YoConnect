/* ---------- Halaman Masuk & Daftar (gaya prototipe) ---------- */
function authGateHTML(){
  const icMail='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
  const icLock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="3"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/></svg>';
  const icUser='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg>';
  const icAt='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>';
  return `<div class="ag-scene">
    <aside class="ag-hero">
      <div class="ag-brand ag-brand-hero"><div class="ag-logo">Yo</div>YoConnect</div>
      <div class="ag-hero-main">
        <h2>Belajar, mengajar, dan berdagang. <em>Satu ekosistem kampus.</em></h2>
        <p>Daftar gratis dan mulai dalam hitungan menit.</p>
        <div class="ag-steps">
          <div><i>1</i><p><b>Buat akun gratis</b><span>Cukup email dan kata sandi.</span></p></div>
          <div><i>2</i><p><b>Jelajahi layanan</b><span>Temukan tutor, mentor, dan peluang.</span></p></div>
          <div><i>3</i><p><b>Verifikasi untuk menawarkan jasa</b><span>Lengkapi YoVerify saat siap mengajar.</span></p></div>
        </div>
      </div>
      <span></span>
    </aside>
    <div class="ag-pane">
    <div class="ag-top">
      <div class="ag-brand"><div class="ag-logo">Yo</div>YoConnect</div>
      <h1 id="agH">Selamat datang kembali</h1>
      <p class="ag-sub" id="agSub">Masuk untuk melanjutkan ke YoConnect.</p>
    </div>
    <div class="ag-sheet"><div class="ag-box">
      <div class="ag-tabs"><button id="agTabL" class="on" type="button" onclick="agSetMode('L')">Masuk</button><button id="agTabR" type="button" onclick="agSetMode('R')">Daftar</button></div>
      <div id="agNote" class="ag-note hide"></div>

      <form id="agFL" novalidate onsubmit="agSubmit(event,false)">
        <div class="ag-f"><label class="ag-lbl" for="agEmail">Email atau username</label>
          <div id="agGEmailL"><div class="ag-in">${icMail}<input id="agEmail" name="email" type="email" autocomplete="email" placeholder="nama@kampus.ac.id" required></div><div class="ag-err"></div></div></div>
        <div class="ag-f"><label class="ag-lbl" for="agPass">Kata sandi</label>
          <div id="agGPassL"><div class="ag-in">${icLock}<input id="agPass" name="password" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi" required><button type="button" class="ag-eye" onclick="agEye('agPass',this)">Lihat</button></div><div class="ag-err"></div></div></div>
        <div class="ag-row"><label><input type="checkbox" id="agRem"> Ingat saya</label><button type="button" class="ag-lnk" onclick="agNote('Reset kata sandi belum tersedia di prototipe ini.')">Lupa kata sandi?</button></div>
        <button class="ag-btn" id="agLoginBtn" type="submit">Masuk</button>
        <div class="ag-or">atau</div>
        <button type="button" class="ag-btn o" onclick="agGoogle()"><i class="ag-gico" aria-hidden="true">G</i>Lanjutkan dengan Google</button>
      </form>

      <form id="agFR" class="hide" novalidate onsubmit="agSubmit(event,true)">
        <div class="ag-f"><label class="ag-lbl" for="agName">Nama lengkap</label>
          <div id="agGName"><div class="ag-in">${icUser}<input id="agName" name="name" autocomplete="name" placeholder="Nama sesuai KTM" required></div><div class="ag-err"></div></div></div>
        <div class="ag-f"><label class="ag-lbl" for="agUser">Username</label>
          <div id="agGUser"><div class="ag-in">${icAt}<input id="agUser" name="username" autocomplete="username" placeholder="Username unik, mis. budi.kampus"></div><div class="ag-err"></div></div></div>
        <div class="ag-f"><label class="ag-lbl" for="agRegEmail">Email</label>
          <div id="agGEmail"><div class="ag-in">${icMail}<input id="agRegEmail" name="email" type="email" autocomplete="email" placeholder="nama@kampus.ac.id" required></div><div class="ag-err"></div></div></div>
        <div class="ag-f"><label class="ag-lbl" for="agRegPass">Kata sandi</label>
          <div id="agGPass"><div class="ag-in">${icLock}<input id="agRegPass" name="password" type="password" autocomplete="new-password" placeholder="Minimal 8 karakter" minlength="8" required><button type="button" class="ag-eye" onclick="agEye('agRegPass',this)">Lihat</button></div>
            <div class="ag-sb" id="agSB" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div class="ag-sbt" id="agStr" aria-live="polite"></div><div class="ag-err"></div></div></div>
        <div id="agConsentWrap" class="ag-f"><label class="ag-chk"><input type="checkbox" id="agConsent"> <span>Saya menyetujui Syarat Layanan dan Kebijakan Privasi</span></label><div class="ag-err"></div></div>
        <button class="ag-btn" id="agRegBtn" type="submit">Buat akun</button>
        <div class="ag-or">atau</div>
        <button type="button" class="ag-btn o" onclick="agGoogle()"><i class="ag-gico" aria-hidden="true">G</i>Daftar dengan Google</button>
      </form>
    </div>
    <div class="ag-legal">Aman lewat <b>YoSecure</b> · Penyedia jasa terverifikasi</div>
    </div>
    </div>
  </div>`;
}
function showAuthGate(mode='L'){
  const root=document.getElementById('authgate'); if(!root) return;
  if(!root.innerHTML) root.innerHTML=authGateHTML();
  root.hidden=false;
  document.body.classList.add('authgate-open');
  agSetMode(mode==='R'?'R':'L');
  const rp=document.getElementById('agRegPass');
  if(rp) rp.oninput=function(){
    const v=this.value; let s=0;
    if(v.length>=8) s++;
    if(/[A-Z]/.test(v)&&/[a-z]/.test(v)) s++;
    if(/\d/.test(v)) s++;
    if(/[^A-Za-z0-9]/.test(v)) s++;
    const seg=document.getElementById('agSB'), el=document.getElementById('agStr');
    const cols=['','#e5484d','#f5a524','#2f6be8','#2dc4a0'];
    if(seg){
      if(!v){ seg.querySelectorAll('i').forEach(x=>x.style.background=''); if(el) el.textContent=''; return; }
      seg.querySelectorAll('i').forEach((x,k)=>{ x.style.background=k<s?cols[Math.max(s,1)]:''; });
    }
    if(el) el.textContent='Kekuatan: '+['','Lemah','Cukup','Kuat','Sangat kuat'][s];
  };
  setTimeout(()=>{ const i=document.getElementById(mode==='R'?'agName':'agEmail'); if(i){ try{ i.focus({preventScroll:true}); }catch(e){} } },60);
}
function hideAuthGate(){
  const root=document.getElementById('authgate');
  if(root){ root.hidden=true; root.innerHTML=''; }
  document.body.classList.remove('authgate-open');
}
function agSetMode(m){
  const L=m!=='R';
  const fl=document.getElementById('agFL'), fr=document.getElementById('agFR');
  if(!fl||!fr) return;
  fl.classList.toggle('hide',!L); fr.classList.toggle('hide',L);
  document.getElementById('agTabL').classList.toggle('on',L);
  document.getElementById('agTabR').classList.toggle('on',!L);
  document.getElementById('agH').textContent=L?'Selamat datang kembali':'Buat akun YoConnect';
  document.getElementById('agSub').textContent=L?'Masuk untuk melanjutkan ke YoConnect.':'Gratis, selesai dalam satu menit.';
  agClearErr(); agNote('');
}
function agNote(t){ const n=document.getElementById('agNote'); if(!n) return; n.textContent=t||''; n.classList.toggle('hide',!t); }
function agClearErr(){
  const r=document.getElementById('authgate'); if(!r) return;
  r.querySelectorAll('.ag-err').forEach(e=>e.textContent='');
  r.querySelectorAll('.ag-has').forEach(e=>e.classList.remove('ag-has'));
}
function agBad(id,msg){
  const g=document.getElementById(id); if(!g) return;
  g.classList.add('ag-has');
  const e=g.querySelector('.ag-err'); if(e) e.textContent=msg;
}
function agEye(id,btn){
  const i=document.getElementById(id); if(!i) return;
  const s=i.type==='password';
  i.type=s?'text':'password';
  if(btn) btn.textContent=s?'Sembunyi':'Lihat';
}
async function agGoogle(){
  agClearErr(); agNote('');
  if(!sbCfg()){ agNote('Masuk dengan Google belum diaktifkan.'); return; }
  const b=event&&event.target?event.target.closest('button'):null;
  const old=b?b.textContent:''; if(b){ b.disabled=true; b.textContent='Mengalihkan…'; }
  try{
    const sb=await sbReady();
    const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}});
    if(error) throw error;
  }catch(err){
    if(b){ b.disabled=false; b.textContent=old; }
    agNote(sbWhere(err).msg);
  }
}
async function agSubmit(e,reg){
  e.preventDefault();
  if(!e.target.checkValidity()){ e.target.reportValidity(); return; }
  agClearErr(); agNote('');
  if(reg&&!(document.getElementById('agConsent')||{}).checked){ agBad('agConsentWrap','Centang persetujuan untuk melanjutkan.'); return; }
  const fd=Object.fromEntries(new FormData(e.target));
  const b=document.getElementById(reg?'agRegBtn':'agLoginBtn');
  const old=b.textContent; b.disabled=true; b.textContent='Memproses…';

  /* Akun nyata: Supabase Auth (sesuai yoc-config.js). */
  if(sbCfg()){
    try{
      const sb=await sbReady();
      let user=null;
      if(reg){
        const un=String(fd.username||'').trim().toLowerCase();
        if(un){
          const u=await sb.rpc('username_tersedia',{u:un});
          const avail=Array.isArray(u.data)?u.data[0]:u.data;
          if(!u.error&&avail===false){ b.disabled=false; b.textContent=old; agBad('agGUser','Username sudah dipakai.'); return; }
        }
        const r=await sb.auth.signUp({email:fd.email,password:fd.password,options:{data:{username:un,nama:String(fd.name||'').trim()}}});
        if(r.error) throw r.error;
        if(!(r.data&&r.data.session)){ b.disabled=false; b.textContent=old; agNote('Akun dibuat. Cek emailmu untuk konfirmasi, lalu masuk.'); return; }
        user=r.data.user;
      }else{
        const r=await sb.auth.signInWithPassword({email:fd.email,password:fd.password});
        if(r.error) throw r.error;
        user=r.data.user;
      }
      await sbEnterApp(user,reg,false);
      return;
    }catch(err){
      b.disabled=false; b.textContent=old;
      const info=sbWhere(err);
      agShowErr(reg,info.where,info.msg);
      return;
    }
  }

  /* Fallback demo lokal bila Supabase belum dikonfigurasi. */
  try{
    const out=await api(reg?'register':'login',fd);
    state={...defaults,...out,guest:false,profile:String(fd.name||'').trim()||'Pengguna Demo'};
    const root=document.getElementById('authgate');
    if(root){ root.hidden=true; root.innerHTML=''; }
    document.body.classList.remove('authgate-open');
    render();
    toast(reg?'Akun dibuat. Selamat bergabung!':'Masuk berhasil. Selamat datang kembali!');
  }catch(err){
    b.disabled=false; b.textContent=old;
    const m=String((err&&err.message)||'Gagal memproses.');
    if(/email/i.test(m)) agBad(reg?'agGEmail':'agGEmailL',m);
    else if(/password|kata sandi|sandi/i.test(m)) agBad(reg?'agGPass':'agGPassL',m);
    else if(/nama/i.test(m)) agBad('agGName',m);
    else if(/username/i.test(m)) agBad('agGUser',m);
    else agNote(m);
  }
}


/* ---------- Supabase Auth ---------- */
const SB_CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
let sbClient=null, sbLoading=null;
function sbCfg(){
  const c=window.YOC_CONFIG||{};
  const u=String(c.SUPABASE_URL||''), k=String(c.SUPABASE_ANON_KEY||'');
  if(!u||!k||u.indexOf('ISI_DI_SINI')>=0||k.indexOf('ISI_DI_SINI')>=0) return null;
  return {url:u,key:k};
}
function sbReady(){
  const cfg=sbCfg();
  if(!cfg) return Promise.reject({code:'config'});
  if(sbClient) return Promise.resolve(sbClient);
  if(!sbLoading){
    sbLoading=new Promise((res,rej)=>{
      const boot=function(){
        try{
          sbClient=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
          res(sbClient);
        }catch(e){ rej({code:'init'}); }
      };
      if(window.supabase&&window.supabase.createClient){ boot(); return; }
      const s=document.createElement('script');
      s.src=SB_CDN; s.async=true; s.onload=boot; s.onerror=function(){ rej({code:'net'}); };
      document.head.appendChild(s);
    });
  }
  return sbLoading;
}
function sbWhere(err){
  const m=String((err&&err.message)||'').toLowerCase();
  if(err&&err.code==='net') return {where:'',msg:'Tidak bisa terhubung ke server. Periksa koneksi internet.'};
  if(err&&(err.code==='config'||err.code==='init')) return {where:'',msg:'Konfigurasi Supabase belum benar.'};
  if(m.indexOf('invalid login credentials')>=0) return {where:'email',msg:'Email atau kata sandi salah.'};
  if(m.indexOf('email not confirmed')>=0) return {where:'email',msg:'Email belum dikonfirmasi. Cek kotak masukmu.'};
  if(m.indexOf('user already registered')>=0||m.indexOf('already been registered')>=0) return {where:'email',msg:'Email sudah terdaftar. Coba masuk.'};
  if(m.indexOf('password')>=0&&(m.indexOf('least')>=0||m.indexOf('6')>=0)) return {where:'password',msg:'Kata sandi minimal 8 karakter.'};
  if(m.indexOf('rate')>=0||m.indexOf('too many')>=0||m.indexOf('security purposes')>=0) return {where:'',msg:'Terlalu banyak percobaan. Coba lagi nanti.'};
  if(m.indexOf('invalid email')>=0) return {where:'email',msg:'Format email tidak valid.'};
  if(m.indexOf('fetch')>=0||m.indexOf('network')>=0||m.indexOf('failed')>=0) return {where:'',msg:'Tidak bisa terhubung ke server. Periksa koneksi internet.'};
  return {where:'',msg:(err&&err.message)||'Terjadi kesalahan. Coba lagi.'};
}
function agShowErr(reg,where,msg){
  const map={email:reg?'agGEmail':'agGEmailL',password:reg?'agGPass':'agGPassL',username:'agGUser',name:'agGName'};
  if(where&&map[where]) agBad(map[where],msg); else agNote(msg);
}
function sbUserState(user,base){
  const m=(user&&user.user_metadata)||{};
  const nama=String(m.nama||m.full_name||m.name||'').trim();
  const uname=String(m.username||'').trim();
  const role=String(m.role||'').trim();
  return {
    ...base,
    guest:false,
    profile:nama||uname||String((user&&user.email)||'Pengguna'),
    campus:m.fakultas?String(m.fakultas):((base&&base.campus)||defaults.campus),
    admin:role==='admin',
    verified:role==='admin'?5:((base&&base.verified)||0),
    plus:role==='admin'?true:!!(base&&base.plus)
  };
}
async function sbEnterApp(user,reg,silent){
  let base={...defaults};
  try{ base={...defaults,...await api('state')}; }catch(e){}
  state=sbUserState(user,base);
  const root=document.getElementById('authgate');
  if(root){ root.hidden=true; root.innerHTML=''; }
  document.body.classList.remove('authgate-open');
  render();
  if(!silent) toast(reg?'Akun dibuat. Selamat bergabung!':'Masuk berhasil. Selamat datang kembali!');
}
function sbRestore(){
  sbReady().then(function(sb){ return sb.auth.getSession(); }).then(function(r){
    const s=r&&r.data&&r.data.session;
    if(s&&s.user) return sbEnterApp(s.user,false,true);
  }).catch(function(){});
}

async function api(a,d){let r=await fetch('/api/'+a,d===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});let out=await r.json();if(!r.ok)throw Error(out.error||'Gagal');return out}
async function applyOut(out){state={...defaults,guest:state.guest,...out};render();}
async function start(){try{applyOut(await api('state'));mktExpireOrders();}catch(e){render();toast('Jalankan lewat server.py')}}
async function refresh(){try{applyOut(await api('state'));toast('Data diperbarui.')}catch(e){toast(e.message)}}
async function logout(){
  try{ if(sbClient&&sbClient.auth) sbClient.auth.signOut().catch(function(){}); }catch(e){}
  state={...defaults,guest:true};reloadPortofolio();render();toast('Keluar.');
}

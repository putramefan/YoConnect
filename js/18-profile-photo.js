/* ---------- Foto profil & sampul (disimpan lokal) ---------- */
const PHOTO_KEY='yoPhotosV1';
function loadPhotos(){
  try {
    const v=JSON.parse(localStorage.getItem(PHOTO_KEY));
    const out={av:{},co:{}};
    if(v&&v.av&&v.co){ if(v.av.me) out.av.me=v.av.me; if(v.co.me) out.co.me=v.co.me; }
    return out;
  } catch(e){ return {av:{},co:{}}; }
}
let photos=loadPhotos();
function savePhotos(){ try { localStorage.setItem(PHOTO_KEY,JSON.stringify(photos)); } catch(e){ toast('Penyimpanan penuh, foto tidak tersimpan.'); } }
function personKey(p){ return p.kind==='tutor'?'t:'+p.id:'me'; }
function avatarOf(p){ return photos.av[personKey(p)]||''; }
function coverOf(p){ return photos.co[personKey(p)]||''; }
function avatarHTML(p){ const src=avatarOf(p); return src?`<img src="${src}" alt="">`:esc(p.initial); }
function selfAvatarHTML(){ const src=photos.av.me; return src?`<img src="${src}" alt="">`:esc((state.profile||'?').slice(0,1)); }
function refreshSelfAvatar(){ const h=document.querySelector('.whoami .portrait'); if(h) h.innerHTML=selfAvatarHTML(); }

function readImage(file,max,cb){
  if(!file||!/^image\//.test(file.type)){ toast('Pilih file gambar.'); return; }
  const fr=new FileReader();
  fr.onload=()=>{
    const img=new Image();
    img.onload=()=>{
      const k=Math.min(1,max/Math.max(img.width,img.height));
      const c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.width*k));
      c.height=Math.max(1,Math.round(img.height*k));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      cb(c.toDataURL('image/jpeg',0.86));
    };
    img.onerror=()=>toast('Gambar tidak bisa dibaca.');
    img.src=fr.result;
  };
  fr.onerror=()=>toast('File tidak bisa dibaca.');
  fr.readAsDataURL(file);
}

function pickPhoto(which){
  const p=sheetPerson();
  if(!p) return;
  if(p.kind!=='me'){ toast('Profil orang lain tidak bisa diubah.'); return; }
  const key=personKey(p);
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/*';
  input.onchange=()=>{
    const file=input.files&&input.files[0];
    if(!file) return;
    readImage(file,which==='cover'?1200:480,url=>{
      (which==='cover'?photos.co:photos.av)[key]=url;
      savePhotos();
      renderSheet();
      refreshSelfAvatar();
      toast(which==='cover'?'Sampul diperbarui.':'Foto profil diperbarui.');
    });
  };
  input.click();
}

function clearPhoto(which){
  const p=sheetPerson();
  if(!p) return;
  if(p.kind!=='me'){ toast('Profil orang lain tidak bisa diubah.'); return; }
  delete (which==='cover'?photos.co:photos.av)[personKey(p)];
  savePhotos();
  renderSheet();
  refreshSelfAvatar();
  toast(which==='cover'?'Sampul dihapus.':'Foto profil dihapus.');
}


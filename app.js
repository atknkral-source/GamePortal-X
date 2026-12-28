// GamePortal X — Supabase bağlantısı README.md içinde anlatılmıştır.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "SUPABASE_URL_BURAYA";
const SUPABASE_ANON_KEY = "SUPABASE_ANON_KEY_BURAYA";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("_BURAYA") && !SUPABASE_ANON_KEY.includes("_BURAYA");
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (id) => document.getElementById(id);
let currentUser = null, isAdmin = false, games = [], authMode = "login";
const money = n => Number(n) === 0 ? "ÜCRETSİZ" : new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"}).format(n);
const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function message(id, text){ $(id).textContent = text; }
function open(id){ $(id).showModal(); }
function closeAll(){ document.querySelectorAll("dialog").forEach(d=>d.close()); }
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeAll));
document.addEventListener("click",e=>{if(e.target.matches("dialog"))e.target.close()});

async function loadSession(){
  if(!db){ currentUser=null; render(); return; }
  const {data:{session}} = await db.auth.getSession();
  currentUser = session?.user ?? null;
  await checkAdmin(); await loadGames();
  db.auth.onAuthStateChange(async (_event, session)=>{currentUser=session?.user??null;await checkAdmin();render();});
}
async function checkAdmin(){
  isAdmin=false;
  if(!db||!currentUser)return;
  const {data}=await db.from("profiles").select("is_admin").eq("id",currentUser.id).maybeSingle();
  isAdmin=!!data?.is_admin;
}
async function loadGames(){
  if(!db){games=[];render();return;}
  const {data,error}=await db.from("games").select("id,name,description,price,cover_path,created_at").eq("published",true).order("created_at",{ascending:false});
  if(error){console.error(error);return;}
  games=data||[];render();
}
function coverUrl(path){
  if(!db||!path)return "";
  return db.storage.from("game-covers").getPublicUrl(path).data.publicUrl;
}
function render(){
  const q=$("searchInput").value.toLocaleLowerCase("tr-TR");
  let list=games.filter(g=>g.name.toLocaleLowerCase("tr-TR").includes(q)||String(g.description||"").toLocaleLowerCase("tr-TR").includes(q));
  const sort=$("sortSelect").value;
  if(sort==="price-low")list.sort((a,b)=>a.price-b.price);
  if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
  if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"tr"));
  $("gameCount").textContent=`${games.length} OYUN`;
  $("accountBtn").textContent=currentUser?"Hesabım":"Giriş Yap";
  $("libraryBtn").textContent="Kütüphanem";
  $("gameGrid").innerHTML=list.length?list.map(g=>`<article class="game-card"><div class="game-cover">${g.cover_path?`<img src="${coverUrl(g.cover_path)}" alt="${safe(g.name)}">`:`<span class="cover-placeholder">GX</span>`}</div><div class="game-info"><h3>${safe(g.name)}</h3><p>${safe(g.description||"GamePortal X kataloğunda.")}</p><div class="game-meta"><span class="price">${money(g.price)}</span><button class="card-btn" data-game="${g.id}">İNCELE ↗</button></div></div></article>`).join(""):`<div class="empty-state">${configured?"Henüz yayınlanmış oyun yok.":"Site bağlantısı henüz yapılmadı. Kurulum için README.md dosyasını takip et."}</div>`;
  document.querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>showGame(b.dataset.game)));
  if(isAdmin && !$("adminDialog").open){$("accountBtn").dataset.admin="true";}else delete $("accountBtn").dataset.admin;
}
async function showGame(id){
  const g=games.find(x=>x.id===id);if(!g)return;
  $("gameDetails").innerHTML=`<div class="eyebrow"><i></i> OYUN DETAYI</div><h3>${safe(g.name)}</h3><p style="color:#aab5c8;line-height:1.7;font-size:13px">${safe(g.description||"Açıklama eklenmemiş.")}</p><p class="price">${money(g.price)}</p><button class="primary-btn full" id="getGameBtn">${Number(g.price)===0?"KÜTÜPHANEYE EKLE":"SATIN ALMA YAKINDA"}</button><p class="notice" id="gameNotice"></p>`;
  open("gameDialog");
  $("getGameBtn").onclick=async()=>{
    if(!currentUser){closeAll();open("accountDialog");message("authMessage","Devam etmek için giriş yap.");return;}
    if(Number(g.price)>0){message("gameNotice","Çevrim içi ödeme sistemi henüz etkinleştirilmedi. Gerçek satış için veli desteği, ödeme sağlayıcısı ve yasal kurulum gerekir.");return;}
    const {error}=await db.from("library").upsert({user_id:currentUser.id,game_id:g.id},{onConflict:"user_id,game_id"});
    message("gameNotice",error?error.message:"Oyun kütüphanene eklendi!");
  };
}
$("searchInput").addEventListener("input",render);$("sortSelect").addEventListener("change",render);
$("accountBtn").addEventListener("click",()=>{if(isAdmin){loadAdmin();open("adminDialog")}else{authMode="login";updateAuthForm();open("accountDialog")}});
$("toggleAuth").addEventListener("click",()=>{authMode=authMode==="login"?"signup":"login";updateAuthForm()});
function updateAuthForm(){$("accountTitle").textContent=authMode==="login"?"GAMEPORTAL X'E GİRİŞ":"HESAP OLUŞTUR";$("authSubmit").textContent=authMode==="login"?"GİRİŞ YAP":"KAYIT OL";$("authSwitch").firstChild.textContent=authMode==="login"?"Hesabın yok mu? ":"Zaten hesabın var mı? ";$("toggleAuth").textContent=authMode==="login"?"Kayıt ol":"Giriş yap";}
$("authForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!db){message("authMessage","Önce Supabase bağlantısı yapılmalı. README.md dosyasına bak.");return;}
  const email=$("email").value,password=$("password").value;
  const result=authMode==="login"?await db.auth.signInWithPassword({email,password}):await db.auth.signUp({email,password});
  message("authMessage",result.error?result.error.message:(authMode==="login"?"Giriş başarılı.":"Kayıt oluşturuldu. E-postanı doğrulaman gerekebilir."));
  if(!result.error&&authMode==="login"){currentUser=result.data.user;await checkAdmin();closeAll();render();}
});
$("libraryBtn").addEventListener("click",async()=>{
  open("libraryDialog");
  if(!currentUser){$("libraryContent").textContent="Kütüphaneni görmek için önce giriş yap.";return;}
  const {data,error}=await db.from("library").select("games(name,description)").order("created_at",{ascending:false});
  $("libraryContent").innerHTML=error?safe(error.message):(data?.length?data.map(x=>`<div class="library-item"><b>${safe(x.games?.name||"Oyun")}</b><span>Kütüphanende</span></div>`).join(""):"Henüz kütüphanende oyun yok.");
});
async function loadAdmin(){
  const {data}=await db.from("games").select("id,name,price").order("created_at",{ascending:false});
  $("adminGames").innerHTML=(data||[]).map(g=>`<div class="admin-item"><span>${safe(g.name)} · ${money(g.price)}</span><button class="danger-btn" data-delete="${g.id}">SİL</button></div>`).join("")||"Henüz oyun eklenmemiş.";
  document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteGame(b.dataset.delete));
}
async function deleteGame(id){
  if(!confirm("Bu oyunu katalogdan kaldırmak istiyor musun?"))return;
  const {error}=await db.from("games").delete().eq("id",id);
  message("adminMessage",error?error.message:"Oyun katalogdan kaldırıldı.");await loadAdmin();await loadGames();
}
$("gameForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!db||!isAdmin){message("adminMessage","Bu işlem için yönetici yetkisi gerekir.");return;}
  const name=$("gameName").value.trim(),price=Number($("gamePrice").value),description=$("gameDescription").value;
  const cover=$("gameCover").files[0],file=$("gameFile").files[0];
  if(!cover||!file)return;
  const id=crypto.randomUUID(),coverPath=`${id}/${cover.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`,filePath=`${id}/${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
  message("adminMessage","Dosyalar yükleniyor...");
  const c=await db.storage.from("game-covers").upload(coverPath,cover,{upsert:false});
  if(c.error){message("adminMessage",c.error.message);return;}
  const f=await db.storage.from("game-files").upload(filePath,file,{upsert:false});
  if(f.error){message("adminMessage",f.error.message);await db.storage.from("game-covers").remove([coverPath]);return;}
  const {error}=await db.from("games").insert({id,name,description,price,cover_path:coverPath,file_path:filePath,published:true});
  if(error){message("adminMessage",error.message);return;}
  e.target.reset();message("adminMessage","Oyun yayınlandı.");await loadAdmin();await loadGames();
});
loadSession();

async function loadPublicSettings(){
  try{
    const r=await fetch("/api/admin?public=settings");
    if(!r.ok) return;
    const d=await r.json();
    if(d.version) document.getElementById("game-version").textContent=d.version;
    if(d.apk_url){
      const a=document.getElementById("apk-link"); a.href=d.apk_url; a.textContent="DOWNLOAD APK"; a.classList.remove("disabled"); a.removeAttribute("aria-disabled");
    }
  }catch(e){console.error(e)}
}
loadPublicSettings();

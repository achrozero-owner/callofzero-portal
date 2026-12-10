async function loadDownloadInfo(){
  const version=document.getElementById("game-version");
  const link=document.getElementById("apk-link");
  if(!version||!link)return;
  try{
    const response=await fetch("/download-info.json",{cache:"no-store"});
    if(!response.ok)throw new Error("No APK configured");
    const data=await response.json();
    if(data.version)version.textContent=data.version;
    if(!data.url)throw new Error("No APK URL configured");
    link.href=data.url;
    link.textContent="DOWNLOAD APK";
    link.classList.remove("disabled");
    link.removeAttribute("aria-disabled");
  }catch{
    link.textContent="APK NOT UPLOADED";
    link.classList.add("disabled");
    link.setAttribute("aria-disabled","true");
  }
}
loadDownloadInfo();

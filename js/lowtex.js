const form=document.getElementById("request-form");
const message=document.getElementById("request-message");
const usernameInput=document.getElementById("username");
const STORAGE_KEY="coz_lowtex_request_v2";
function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showStatus(username,status,note=""){
 const s=String(status||"pending").toLowerCase();
 const label=s==="rejected"?"DENIED":s.toUpperCase();
 const cls=s==="approved"?"approved":s==="rejected"?"denied":"pending";
 message.className="request-result visible";
 message.innerHTML=`<div class="result-username">${esc(username)}</div><div class="result-status ${cls}"><span>Status:</span> ${label}</div>${note?`<p class="result-note">${esc(note)}</p>`:""}`;
}
function showMessage(text,error=false){message.className="request-result visible";if(error)message.classList.add("error");message.textContent=text}
async function restore(){
 let saved;try{saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null")}catch{localStorage.removeItem(STORAGE_KEY);return}
 if(!saved?.requestId||!saved?.lookupCode||!saved?.username)return;
 usernameInput.value=saved.username;showStatus(saved.username,saved.status||"pending");
 try{
  const r=await fetch("/api/requests",{headers:{"x-request-id":saved.requestId,"x-lookup-code":saved.lookupCode},cache:"no-store"});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Status unavailable");
  saved.status=d.status;localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));showStatus(d.username||saved.username,d.status,d.note||"");
 }catch{showMessage("Saved request found. Status refresh is temporarily unavailable.")}
}
form.addEventListener("submit",async e=>{
 e.preventDefault();const username=usernameInput.value.trim();if(!username)return;
 const button=form.querySelector("button");button.disabled=true;button.textContent="SUBMITTING...";showMessage("Submitting your request...");
 try{
  const r=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username})});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed.");
  localStorage.setItem(STORAGE_KEY,JSON.stringify({username,requestId:d.request_id,lookupCode:d.lookup_code,status:"pending"}));
  showStatus(username,"pending");
 }catch(err){showMessage(err.message||"Request failed. Please try again.",true)}
 finally{button.disabled=false;button.textContent="SUBMIT REQUEST"}
});
restore();

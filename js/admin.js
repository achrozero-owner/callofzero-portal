import { supabase } from "./supabase.js";
const $=id=>document.getElementById(id);
let session=null;
async function api(method,body={},query=""){
 const r=await fetch("/api/admin"+query,{method,headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},body:method==="GET"?undefined:JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");return d;
}
async function init(){
 const {data}=await supabase.auth.getSession();session=data.session;
 if(!session){location.href="/login.html";return}
 try{const me=await api("GET",{},"?action=me");$("staff-role").textContent=me.role.toUpperCase();await refresh();await loadSettings()}catch(e){alert(e.message);await supabase.auth.signOut();location.href="/login.html"}
}
async function refresh(){
 const d=await api("GET",{},"?action=requests");
 const rows=d.requests||[];$("pending-count").textContent=rows.filter(x=>x.status==="pending").length;
 $("approved-count").textContent=rows.filter(x=>x.status==="approved").length;$("rejected-count").textContent=rows.filter(x=>x.status==="rejected").length;
 $("requests-body").innerHTML=rows.length?rows.map(x=>`<tr><td>${esc(x.username)}</td><td>${new Date(x.created_at).toLocaleString()}</td><td><span class="status ${x.status}">${x.status.toUpperCase()}</span></td><td>${x.status==="pending"?`<div class="action-row"><button class="button primary mini" data-id="${x.id}" data-action="approve">Approve</button><button class="button danger mini" data-id="${x.id}" data-action="reject">Reject</button></div>`:"—"}</td></tr>`).join(""):'<tr><td colspan="4">No requests yet.</td></tr>';
 $("requests-body").querySelectorAll("button").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;try{await api("POST",{action:b.dataset.action,request_id:b.dataset.id});await refresh();await loadUsers()}catch(e){alert(e.message);b.disabled=false}}));
 await loadUsers();
}
async function loadUsers(){
 try{const d=await api("GET",{},"?action=users");$("approved-list").innerHTML=(d.users||[]).map(u=>`<span class="chip">${esc(u)}</span>`).join("")||"No approved players found."}catch(e){$("approved-list").textContent=e.message}
}
async function loadSettings(){const d=await api("GET",{},"?action=settings");$("version-input").value=d.version||"";$("apk-input").value=d.apk_url||""}
$("refresh-button").addEventListener("click",()=>refresh().catch(e=>alert(e.message)));
$("remove-button").addEventListener("click",async()=>{const username=$("remove-username").value.trim();if(!username)return;if(!confirm(`Remove ${username} from graphics.json?`))return;try{await api("POST",{action:"remove-user",username});$("github-message").className="message success";$("github-message").textContent="Player removed from GitHub."; $("remove-username").value="";await loadUsers()}catch(e){$("github-message").className="message error";$("github-message").textContent=e.message}});
$("save-settings").addEventListener("click",async()=>{try{await api("POST",{action:"save-settings",version:$("version-input").value.trim(),apk_url:$("apk-input").value.trim()});$("settings-message").className="message success";$("settings-message").textContent="Download settings saved."}catch(e){$("settings-message").className="message error";$("settings-message").textContent=e.message}});
$("logout-button").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="/login.html"});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
init();
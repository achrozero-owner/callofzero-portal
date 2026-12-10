import {supabase} from "./supabase.js";
const $=id=>document.getElementById(id);let session=null;
async function api(method,body={},query=""){
 const r=await fetch("/api/admin"+query,{method,headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},body:method==="GET"?undefined:JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed.");return d;
}
async function init(){
 const {data}=await supabase.auth.getSession();session=data.session;
 if(!session){location.replace("/login.html");return}
 try{const me=await api("GET",{},"?action=me");$("staff-role").textContent=me.role.toUpperCase();await refresh()}
 catch(e){alert(e.message);await supabase.auth.signOut();location.replace("/login.html")}
}
async function refresh(){
 const d=await api("GET",{},"?action=requests"),rows=d.requests||[];
 $("pending-count").textContent=rows.filter(x=>x.status==="pending").length;
 $("approved-count").textContent=rows.filter(x=>x.status==="approved").length;
 $("rejected-count").textContent=rows.filter(x=>x.status==="rejected").length;
 $("requests-body").innerHTML=rows.length?rows.map(x=>{
  const status=String(x.status||"").toLowerCase();
  const buttons=status==="pending"
   ?`<div class="action-row"><button class="button primary mini" data-id="${esc(x.id)}" data-action="approve">APPROVE</button><button class="button ghost mini" data-id="${esc(x.id)}" data-action="reject">DENY</button></div>`
   :`<div class="action-row"><button class="button danger mini" data-id="${esc(x.id)}" data-action="delete-request">REMOVE</button></div>`;
  return `<tr><td>${esc(x.username)}</td><td>${new Date(x.created_at).toLocaleString()}</td><td><span class="status ${esc(status)}">${status==="rejected"?"DENIED":esc(status.toUpperCase())}</span></td><td>${buttons}</td></tr>`;
 }).join(""):'<tr><td colspan="4">No requests found.</td></tr>';
 $("requests-body").querySelectorAll("button").forEach(b=>b.addEventListener("click",async()=>{
  const action=b.dataset.action;if(action==="delete-request"&&!confirm("Remove this reviewed request from the list?"))return;
  b.disabled=true;try{await api("POST",{action,request_id:b.dataset.id});await refresh()}catch(e){alert(e.message);b.disabled=false}
 }));
 await loadUsers();
}
async function loadUsers(){
 try{const d=await api("GET",{},"?action=users");$("approved-list").innerHTML=(d.users||[]).map(u=>`<span class="chip">${esc(u)}</span>`).join("")||'<span class="muted small">No approved players found.</span>'}
 catch(e){$("approved-list").textContent=e.message}
}
$("refresh-button").addEventListener("click",()=>refresh().catch(e=>alert(e.message)));
$("remove-button").addEventListener("click",async()=>{
 const username=$("remove-username").value.trim();if(!username)return;if(!confirm(`Remove ${username} from the approved LowTex list?`))return;
 const b=$("remove-button");b.disabled=true;
 try{await api("POST",{action:"remove-user",username});$("github-message").className="message success";$("github-message").textContent="Approved player removed.";$("remove-username").value="";await loadUsers()}
 catch(e){$("github-message").className="message error";$("github-message").textContent=e.message}
 finally{b.disabled=false}
});
$("logout-button").addEventListener("click",async()=>{await supabase.auth.signOut();location.replace("/login.html")});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
init();

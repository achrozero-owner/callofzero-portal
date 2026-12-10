const requestForm=document.getElementById("request-form");
const statusForm=document.getElementById("status-form");
const requestMsg=document.getElementById("request-message");
const statusMsg=document.getElementById("status-message");
requestForm.addEventListener("submit",async e=>{
  e.preventDefault(); requestMsg.className="message"; requestMsg.textContent="Submitting…";
  const username=document.getElementById("username").value.trim();
  try{
    const r=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username})});
    const d=await r.json(); if(!r.ok) throw new Error(d.error||"Request failed.");
    requestMsg.className="message success";
    requestMsg.innerHTML=`Request submitted. Save these details somewhere safe:<br><b>Request ID:</b> ${escapeHtml(d.request_id)}<br><b>Tracking code:</b> ${escapeHtml(d.lookup_code)}<br>Status: PENDING`;
    requestForm.reset();
  }catch(err){requestMsg.className="message error";requestMsg.textContent=err.message}
});
statusForm.addEventListener("submit",async e=>{
  e.preventDefault(); statusMsg.className="message"; statusMsg.textContent="Checking…";
  const id=document.getElementById("request-id").value.trim(), code=document.getElementById("lookup-code").value.trim();
  try{
    const r=await fetch("/api/requests",{method:"GET",headers:{"x-request-id":id,"x-lookup-code":code}});
    const d=await r.json(); if(!r.ok) throw new Error(d.error||"Could not find that request.");
    statusMsg.className="message success"; statusMsg.textContent=`${d.username}: ${d.status.toUpperCase()}${d.note?" — "+d.note:""}`;
  }catch(err){statusMsg.className="message error";statusMsg.textContent=err.message}
});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
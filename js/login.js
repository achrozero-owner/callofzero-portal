import {supabase} from "./supabase.js";
const form=document.getElementById("login-form"),message=document.getElementById("login-message");
async function checkSession(){
 const {data,error}=await supabase.auth.getSession();
 if(error){message.className="message error";message.textContent=error.message;return}
 if(data.session)location.replace("/admin.html");
}
form.addEventListener("submit",async e=>{
 e.preventDefault();const button=form.querySelector("button");button.disabled=true;message.className="message";message.textContent="Signing in...";
 const {error}=await supabase.auth.signInWithPassword({email:document.getElementById("email").value.trim(),password:document.getElementById("password").value});
 if(error){message.className="message error";message.textContent=error.message;button.disabled=false;return}
 location.replace("/admin.html");
});
checkSession();

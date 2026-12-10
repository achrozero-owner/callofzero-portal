import { supabase } from "./supabase.js";
const form=document.getElementById("login-form"), msg=document.getElementById("login-message");
form.addEventListener("submit",async e=>{
 e.preventDefault();msg.className="message";msg.textContent="Signing in…";
 const {error}=await supabase.auth.signInWithPassword({email:document.getElementById("email").value.trim(),password:document.getElementById("password").value});
 if(error){msg.className="message error";msg.textContent=error.message;return}
 location.href="/admin.html";
});
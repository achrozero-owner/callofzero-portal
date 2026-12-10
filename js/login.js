import { supabase } from "./supabase.js";

const form = document.getElementById("login-form");
const message = document.getElementById("login-message");

async function checkExistingSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    message.className = "message error";
    message.textContent = error.message;
    return;
  }

  if (data.session) {
    location.replace("/admin.html");
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const button = form.querySelector("button[type='submit']");
  button.disabled = true;
  message.className = "message";
  message.textContent = "Signing in...";

  const { error } = await supabase.auth.signInWithPassword({
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  });

  if (error) {
    message.className = "message error";
    message.textContent = error.message;
    button.disabled = false;
    return;
  }

  location.replace("/admin.html");
});

checkExistingSession();

const requestForm = document.getElementById("request-form");
const requestMessage = document.getElementById("request-message");
const usernameInput = document.getElementById("username");

const STORAGE_KEY = "coz_lowtex_request_v1";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function displayStatus(username, status, note = "") {
  const normalized = String(status || "pending").toLowerCase();
  const label = normalized === "rejected" ? "DENIED" : normalized.toUpperCase();
  const statusClass = normalized === "approved"
    ? "approved"
    : normalized === "rejected"
      ? "denied"
      : "pending";

  requestMessage.className = "request-result visible";
  requestMessage.innerHTML = `
    <div class="result-username">${escapeHtml(username)}</div>
    <div class="result-status ${statusClass}">
      <span>Status:</span> ${label}
    </div>
    ${note ? `<p class="result-note">${escapeHtml(note)}</p>` : ""}
  `;
}

function displayMessage(message, type = "info") {
  requestMessage.className = `request-result visible ${type}`;
  requestMessage.textContent = message;
}

async function checkSavedRequest() {
  let saved;

  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  if (!saved || !saved.requestId || !saved.lookupCode || !saved.username) return;

  usernameInput.value = saved.username;
  displayStatus(saved.username, saved.status || "pending");

  try {
    const response = await fetch("/api/requests", {
      method: "GET",
      headers: {
        "x-request-id": saved.requestId,
        "x-lookup-code": saved.lookupCode
      },
      cache: "no-store"
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to refresh request status.");

    saved.status = data.status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    displayStatus(data.username || saved.username, data.status, data.note || "");
  } catch (error) {
    displayMessage(
      "Your saved request could not be refreshed right now. Your saved details are still on this device.",
      "info"
    );
  }
}

requestForm.addEventListener("submit", async event => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  if (!username) return;

  const submitButton = requestForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "SUBMITTING...";
  displayMessage("Submitting your request...", "info");

  try {
    const response = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");

    const saved = {
      username,
      requestId: data.request_id,
      lookupCode: data.lookup_code,
      status: "pending"
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    displayStatus(username, "pending");
  } catch (error) {
    displayMessage(error.message || "Request failed. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "SUBMIT REQUEST";
  }
});

checkSavedRequest();

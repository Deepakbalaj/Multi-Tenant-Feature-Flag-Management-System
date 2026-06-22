const sessionKey = "ff_admin_session";
const authPanel = document.querySelector("#authPanel");
const loginPanel = document.querySelector("#loginPanel");
const flagsPanel = document.querySelector("#flagsPanel");
const signupOrg = document.querySelector("#signupOrg");
const signupStatus = document.querySelector("#signupStatus");
const loginStatus = document.querySelector("#loginStatus");
const flagStatus = document.querySelector("#flagStatus");
const flagRows = document.querySelector("#flagRows");

let session = readSession(sessionKey);

function token() {
  return session?.token;
}

async function loadOrganizations() {
  const { organizations } = await api.get("/api/public/organizations");
  signupOrg.innerHTML = organizations.length
    ? organizations.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")
    : '<option value="">Create an organization in Super Admin first</option>';
}

function renderAuth() {
  authPanel.hidden = Boolean(session);
  loginPanel.hidden = Boolean(session);
  flagsPanel.hidden = !session;
  if (session) loadFlags();
}

async function saveSession(payload) {
  session = payload;
  localStorage.setItem(sessionKey, JSON.stringify(session));
  renderAuth();
}

async function loadFlags() {
  const { featureFlags } = await api.get("/api/admin/feature-flags", token());
  flagRows.innerHTML = featureFlags
    .map(
      (flag) => `<tr>
        <td>${flag.featureKey}</td>
        <td><span class="badge ${flag.enabled ? "enabled" : "disabled"}">${flag.enabled ? "Enabled" : "Disabled"}</span></td>
        <td class="row">
          <button class="secondary" data-toggle="${flag.id}" type="button">${flag.enabled ? "Disable" : "Enable"}</button>
          <button class="danger" data-delete="${flag.id}" type="button">Delete</button>
        </td>
      </tr>`
    )
    .join("");
}

document.querySelector("#signupForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  try {
    const payload = await api.post("/api/admin/signup", data);
    setStatus(signupStatus, "Admin account created");
    await saveSession(payload);
  } catch (error) {
    setStatus(signupStatus, error.message, true);
  }
});

document.querySelector("#loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  try {
    const payload = await api.post("/api/admin/login", data);
    setStatus(loginStatus, "Logged in");
    await saveSession(payload);
  } catch (error) {
    setStatus(loginStatus, error.message, true);
  }
});

document.querySelector("#flagForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    await api.post(
      "/api/admin/feature-flags",
      { featureKey: form.get("featureKey"), enabled: form.get("enabled") === "on" },
      token()
    );
    setStatus(flagStatus, "Feature flag created");
    event.currentTarget.reset();
    await loadFlags();
  } catch (error) {
    setStatus(flagStatus, error.message, true);
  }
});

flagRows.addEventListener("click", async (event) => {
  const toggleId = event.target.dataset.toggle;
  const deleteId = event.target.dataset.delete;
  try {
    if (toggleId) {
      const row = event.target.closest("tr");
      const currentlyEnabled = row.querySelector(".badge").textContent === "Enabled";
      await api.patch(`/api/admin/feature-flags/${toggleId}`, { enabled: !currentlyEnabled }, token());
      await loadFlags();
    }
    if (deleteId) {
      await api.delete(`/api/admin/feature-flags/${deleteId}`, token());
      await loadFlags();
    }
  } catch (error) {
    setStatus(flagStatus, error.message, true);
  }
});

document.querySelector("#logoutButton").addEventListener("click", () => {
  localStorage.removeItem(sessionKey);
  session = null;
  renderAuth();
});

loadOrganizations();
renderAuth();

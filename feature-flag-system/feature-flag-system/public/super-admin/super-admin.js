const sessionKey = "ff_super_session";
const loginPanel = document.querySelector("#loginPanel");
const orgPanel = document.querySelector("#orgPanel");
const loginStatus = document.querySelector("#loginStatus");
const orgStatus = document.querySelector("#orgStatus");
const orgRows = document.querySelector("#orgRows");

let session = readSession(sessionKey);

function token() {
  return session?.token;
}

function renderAuth() {
  loginPanel.hidden = Boolean(session);
  orgPanel.hidden = !session;
  if (session) loadOrganizations();
}

async function loadOrganizations() {
  const { organizations } = await api.get("/api/organizations", token());
  orgRows.innerHTML = organizations
    .map((org) => `<tr><td>${org.name}</td><td>${org.id}</td><td>${new Date(org.createdAt).toLocaleString()}</td></tr>`)
    .join("");
}

document.querySelector("#loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    session = await api.post("/api/super/login", Object.fromEntries(form.entries()));
    localStorage.setItem(sessionKey, JSON.stringify(session));
    setStatus(loginStatus, "Logged in");
    renderAuth();
  } catch (error) {
    setStatus(loginStatus, error.message, true);
  }
});

document.querySelector("#orgForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const { organization } = await api.post("/api/organizations", Object.fromEntries(form.entries()), token());
    setStatus(orgStatus, `Created ${organization.name}`);
    event.currentTarget.reset();
    await loadOrganizations();
  } catch (error) {
    setStatus(orgStatus, error.message, true);
  }
});

document.querySelector("#logoutButton").addEventListener("click", () => {
  localStorage.removeItem(sessionKey);
  session = null;
  renderAuth();
});

renderAuth();

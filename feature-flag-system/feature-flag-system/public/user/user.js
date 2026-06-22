const organizationSelect = document.querySelector("#organization");
const result = document.querySelector("#result");

async function loadOrganizations() {
  const { organizations } = await api.get("/api/public/organizations");
  organizationSelect.innerHTML = organizations.length
    ? organizations.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")
    : '<option value="">No organizations yet</option>';
}

document.querySelector("#checkForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  try {
    const payload = await api.post("/api/features/check", data);
    const message = `${payload.featureKey} is ${payload.enabled ? "enabled" : "disabled"} for ${payload.organization.name}`;
    setStatus(result, message, !payload.enabled);
  } catch (error) {
    setStatus(result, error.message, true);
  }
});

loadOrganizations();

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "db.json");
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = process.env.PORT || 4000;

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "super@flags.local";
const SUPER_ADMIN_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || "super123";
const TOKEN_SECRET = process.env.TOKEN_SECRET || "dev-feature-flag-secret";

const app = express();
app.use(express.json());

const initialDb = {
  organizations: [],
  users: [],
  roles: [
    { id: "role_super_admin", key: "super_admin", label: "Super Admin" },
    { id: "role_org_admin", key: "org_admin", label: "Organization Admin" },
    { id: "role_end_user", key: "end_user", label: "End User" }
  ],
  featureFlags: []
};

async function ensureDb() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(initialDb, null, 2));
  }
}

async function readDb() {
  await ensureDb();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2));
}

function id(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = stored.split(":");
  const candidate = hashPassword(password, salt).split(":")[1];
  return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(originalHash, "hex"));
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifyToken(token) {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(body).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  return payload.exp > Date.now() ? payload : null;
}

function auth(requiredRole) {
  return (req, res, next) => {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const user = token ? verifyToken(token) : null;
    if (!user || (requiredRole && user.role !== requiredRole)) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.user = user;
    next();
  };
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => !String(body[field] || "").trim());
  return missing.length ? `${missing.join(", ")} required` : null;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/super/login", (req, res) => {
  const { email, password } = req.body;
  if (email === SUPER_ADMIN_EMAIL && password === SUPER_ADMIN_PASSWORD) {
    return res.json({
      token: signToken({ role: "super_admin", email }),
      user: { email, role: "super_admin" }
    });
  }
  res.status(401).json({ error: "Invalid super admin credentials" });
});

app.get("/api/organizations", auth("super_admin"), async (_req, res) => {
  const db = await readDb();
  res.json({ organizations: db.organizations });
});

app.post("/api/organizations", auth("super_admin"), async (req, res) => {
  const error = requireFields(req.body, ["name"]);
  if (error) return res.status(400).json({ error });

  const db = await readDb();
  const name = req.body.name.trim();
  if (db.organizations.some((org) => org.name.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ error: "Organization already exists" });
  }

  const organization = { id: id("org"), name, createdAt: new Date().toISOString() };
  db.organizations.push(organization);
  await writeDb(db);
  res.status(201).json({ organization });
});

app.get("/api/public/organizations", async (_req, res) => {
  const db = await readDb();
  res.json({ organizations: db.organizations.map(({ id, name }) => ({ id, name })) });
});

app.post("/api/admin/signup", async (req, res) => {
  const error = requireFields(req.body, ["organizationId", "name", "email", "password"]);
  if (error) return res.status(400).json({ error });

  const db = await readDb();
  const organization = db.organizations.find((org) => org.id === req.body.organizationId);
  if (!organization) return res.status(404).json({ error: "Organization not found" });

  const email = req.body.email.trim().toLowerCase();
  if (db.users.some((user) => user.email === email)) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const user = {
    id: id("user"),
    organizationId: organization.id,
    name: req.body.name.trim(),
    email,
    passwordHash: hashPassword(req.body.password),
    role: "org_admin",
    createdAt: new Date().toISOString()
  };
  db.users.push(user);
  await writeDb(db);
  res.status(201).json({
    token: signToken({ id: user.id, role: user.role, organizationId: user.organizationId, email: user.email }),
    user: { id: user.id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId }
  });
});

app.post("/api/admin/login", async (req, res) => {
  const error = requireFields(req.body, ["email", "password"]);
  if (error) return res.status(400).json({ error });

  const db = await readDb();
  const email = req.body.email.trim().toLowerCase();
  const user = db.users.find((candidate) => candidate.email === email && candidate.role === "org_admin");
  if (!user || !verifyPassword(req.body.password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid admin credentials" });
  }

  res.json({
    token: signToken({ id: user.id, role: user.role, organizationId: user.organizationId, email: user.email }),
    user: { id: user.id, name: user.name, email: user.email, role: user.role, organizationId: user.organizationId }
  });
});

app.get("/api/admin/feature-flags", auth("org_admin"), async (req, res) => {
  const db = await readDb();
  const flags = db.featureFlags.filter((flag) => flag.organizationId === req.user.organizationId);
  res.json({ featureFlags: flags });
});

app.post("/api/admin/feature-flags", auth("org_admin"), async (req, res) => {
  const error = requireFields(req.body, ["featureKey"]);
  if (error) return res.status(400).json({ error });

  const db = await readDb();
  const featureKey = req.body.featureKey.trim();
  const exists = db.featureFlags.some(
    (flag) => flag.organizationId === req.user.organizationId && flag.featureKey.toLowerCase() === featureKey.toLowerCase()
  );
  if (exists) return res.status(409).json({ error: "Feature key already exists for this organization" });

  const flag = {
    id: id("flag"),
    organizationId: req.user.organizationId,
    featureKey,
    enabled: Boolean(req.body.enabled),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.featureFlags.push(flag);
  await writeDb(db);
  res.status(201).json({ featureFlag: flag });
});

app.patch("/api/admin/feature-flags/:id", auth("org_admin"), async (req, res) => {
  const db = await readDb();
  const flag = db.featureFlags.find((candidate) => candidate.id === req.params.id && candidate.organizationId === req.user.organizationId);
  if (!flag) return res.status(404).json({ error: "Feature flag not found" });

  if (typeof req.body.featureKey === "string" && req.body.featureKey.trim()) {
    flag.featureKey = req.body.featureKey.trim();
  }
  if (typeof req.body.enabled === "boolean") {
    flag.enabled = req.body.enabled;
  }
  flag.updatedAt = new Date().toISOString();
  await writeDb(db);
  res.json({ featureFlag: flag });
});

app.delete("/api/admin/feature-flags/:id", auth("org_admin"), async (req, res) => {
  const db = await readDb();
  const index = db.featureFlags.findIndex((flag) => flag.id === req.params.id && flag.organizationId === req.user.organizationId);
  if (index === -1) return res.status(404).json({ error: "Feature flag not found" });
  db.featureFlags.splice(index, 1);
  await writeDb(db);
  res.status(204).send();
});

app.post("/api/features/check", async (req, res) => {
  const error = requireFields(req.body, ["organizationId", "featureKey"]);
  if (error) return res.status(400).json({ error });

  const db = await readDb();
  const organization = db.organizations.find((org) => org.id === req.body.organizationId);
  if (!organization) return res.status(404).json({ error: "Organization not found" });

  const featureKey = req.body.featureKey.trim().toLowerCase();
  const flag = db.featureFlags.find(
    (candidate) => candidate.organizationId === organization.id && candidate.featureKey.toLowerCase() === featureKey
  );
  res.json({
    organization: { id: organization.id, name: organization.name },
    featureKey: req.body.featureKey.trim(),
    enabled: Boolean(flag?.enabled)
  });
});

app.use(express.static(PUBLIC_DIR));
app.get("/", (_req, res) => res.redirect("/super-admin"));
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` }));

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Feature flag system running at http://localhost:${PORT}`);
    console.log(`Super admin: ${SUPER_ADMIN_EMAIL} / ${SUPER_ADMIN_PASSWORD}`);
  });
}

export { app, DATA_FILE, initialDb };

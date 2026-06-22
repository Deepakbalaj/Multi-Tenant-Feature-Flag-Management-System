# 🚩 Multi-Tenant Feature Flag Management System

A lightweight SaaS-inspired Feature Flag Management Platform built with **Node.js**, **Express**, and **vanilla JavaScript**. The system supports multiple organizations, enabling organization administrators to manage feature toggles independently while allowing end users to verify feature availability.

---

## 📌 Overview

This project demonstrates a multi-tenant architecture where:

* A **Super Admin** manages organizations.
* Each organization has its own **Admin** who manages feature flags.
* End users can check whether a particular feature is enabled for their organization.

The application consists of:

* **1 Backend Server**
* **3 Independent Frontend Interfaces**
* **JSON-based Persistent Storage**
* **Custom Authentication using Node.js Crypto Module**

---

## ✨ Features

### Super Admin Portal

* Secure login
* Create and manage organizations
* View all registered organizations

### Organization Admin Portal

* Admin signup under an organization
* Secure login
* Create feature flags
* Enable or disable features
* Edit feature names
* Delete feature flags
* Organization-specific isolation

### End User Portal

* Select organization
* Enter feature key
* Check whether a feature is enabled or disabled

### Security

* Custom HMAC-signed authentication tokens
* Password hashing using Node.js `crypto`
* 24-hour token expiration
* Protected admin APIs

### Persistence

* Data stored in `data/db.json`
* Automatic initialization of default super admin account

---

## 🏗 Architecture

```
                ┌──────────────────┐
                │   Super Admin UI │
                └────────┬─────────┘
                         │
                         ▼
               ┌──────────────────┐
               │ Express Backend  │
               └──────────────────┘
                   ▲           ▲
                   │           │
         ┌─────────┘           └─────────┐
         ▼                               ▼
┌────────────────┐             ┌────────────────┐
│ Organization   │             │   End User UI  │
│ Admin Portal   │             │ Feature Lookup │
└────────────────┘             └────────────────┘
                   │
                   ▼
           ┌────────────────┐
           │ data/db.json   │
           └────────────────┘
```

---

## 🛠 Tech Stack

| Layer             | Technology            |
| ----------------- | --------------------- |
| Backend           | Node.js               |
| Framework         | Express.js            |
| Frontend          | HTML, CSS, JavaScript |
| Database          | JSON File Storage     |
| Authentication    | Custom HMAC Tokens    |
| Password Security | Node.js Crypto        |
| Data Persistence  | File System           |

---

## 📂 Project Structure

```
feature-flag-system/
│
├── server.js
├── package.json
├── data/
│   └── db.json
│
├── routes/
│   ├── super.routes.js
│   ├── admin.routes.js
│   └── feature.routes.js
│
├── utils/
│   ├── token.js
│   ├── hash.js
│   └── db.js
│
├── middleware/
│   └── auth.js
│
├── super-admin/
├── admin/
└── user/
```

---

## 🚀 Installation

Clone the repository:

```bash
git clone https://github.com/yourusername/feature-flag-system.git
cd feature-flag-system
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

---

## 🌐 Application URLs

| Module                    | URL                                |
| ------------------------- | ---------------------------------- |
| Super Admin Portal        | http://localhost:4000/super-admin/ |
| Organization Admin Portal | http://localhost:4000/admin/       |
| User Portal               | http://localhost:4000/user/        |

---

## 🔐 Default Credentials

### Super Admin

Email:

```text
super@flags.local
```

Password:

```text
super123
```

---

## ⚙ Environment Variables

```bash
SUPER_ADMIN_EMAIL=owner@example.com
SUPER_ADMIN_PASSWORD=change-me
TOKEN_SECRET=my-secret-key
```

Run:

```bash
SUPER_ADMIN_EMAIL=owner@example.com \
SUPER_ADMIN_PASSWORD=change-me \
TOKEN_SECRET=my-secret-key \
npm start
```

---

## 🔄 Workflow

### Step 1: Login as Super Admin

Use the default credentials to access the Super Admin dashboard.

### Step 2: Create Organization

Example:

* Acme Corp
* TechSoft Ltd
* Demo Company

### Step 3: Register Organization Admin

Navigate to:

```
http://localhost:4000/admin/
```

Create an admin account under the selected organization.

### Step 4: Manage Feature Flags

Examples:

```text
new_dashboard
dark_mode
beta_payment
ai_search
```

Enable or disable features according to requirements.

### Step 5: Verify Features

Open:

```
http://localhost:4000/user/
```

Select the organization and enter a feature key to determine whether the feature is enabled.

---

## 📡 REST APIs

### Super Admin

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/super/login   |
| GET    | /api/organizations |
| POST   | /api/organizations |

### Public

| Method | Endpoint                  |
| ------ | ------------------------- |
| GET    | /api/public/organizations |

### Organization Admin

| Method | Endpoint                     |
| ------ | ---------------------------- |
| POST   | /api/admin/signup            |
| POST   | /api/admin/login             |
| GET    | /api/admin/feature-flags     |
| POST   | /api/admin/feature-flags     |
| PATCH  | /api/admin/feature-flags/:id |
| DELETE | /api/admin/feature-flags/:id |

### End User

| Method | Endpoint            |
| ------ | ------------------- |
| POST   | /api/features/check |

---

## 📖 Example Feature Check Request

```json
{
  "organizationId": "org_1",
  "featureKey": "dark_mode"
}
```

Response:

```json
{
  "enabled": true
}
```

---

## 🔒 Security Considerations

* Passwords are hashed using the Node.js Crypto module.
* Authentication uses HMAC-signed tokens.
* Tokens expire after 24 hours.
* Organization data is isolated to maintain multi-tenancy.
* Protected routes require valid authentication.

---

## 🔮 Future Enhancements

* MongoDB or PostgreSQL integration
* JWT authentication with refresh tokens
* Role-Based Access Control (RBAC)
* Audit logs and activity tracking
* Feature rollout percentages
* User segmentation
* Redis caching
* Docker support
* Unit and integration testing
* CI/CD using GitHub Actions

---

## ⚖ Trade-Offs

* JSON storage is suitable for small projects and assignments but not scalable.
* Custom authentication is implemented for learning purposes; production systems should use industry-standard solutions.
* End users do not maintain accounts, keeping the system simple and focused on feature evaluation.

---

## 🎯 Learning Outcomes

This project demonstrates:

* Multi-tenant application design
* RESTful API development
* Authentication and authorization
* Password hashing and token generation
* CRUD operations
* File-based persistence
* Vanilla JavaScript frontend development
* Separation of concerns and modular architecture

---

## 📜 License

This project is created for educational and assignment purposes.

---

### ⭐ If you found this project useful, consider giving it a star!

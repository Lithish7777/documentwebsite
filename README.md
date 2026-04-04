# DocVerify 🛡️

**DocVerify** is a cloud-native, hash-based document verification platform built with **React**, **Node.js**, and **Supabase**. It provides a secure bridge between document **Issuers** and **Verifiers**, ensuring absolute data integrity through SHA-256 cryptographic proof.

## 🚀 Key Features
- **Hash-Based Verification**: No physical documents are stored in the database for verification; only SHA-256 hashes are used for comparison.
- **Role-Based Portals**:
  - **Issuer**: Uploads documents, generates hashes, and manages issuance history.
  - **Verifier**: Authenticates documents by uploading the original file and comparing its hash against the issuance record.
- **Supabase Integration**: Real-time database management and authentication.
- **Premium UI/UX**: Dark-mode glassmorphism design with smooth Framer Motion animations.

---

## 🏗️ Architecture
- **Frontend**: Vite + React + Lucide Icons + Framer Motion.
- **Backend**: Express.js + Multer (buffer-based hashing).
- **Database**: Supabase (PostgreSQL) + Row Level Security (RLS).
- **Security**: JWT Authentication + Bcrypt password hashing.

---

## 📦 Project Structure
```text
DocVerify/
├── backend/            # Express.js Server & Supabase Integration
│   ├── controllers/    # Request handlers
│   ├── routes/         # API endpoint definitions
│   ├── services/       # Core business logic (Hashing, Database)
│   └── middleware/     # Auth & Error handling
├── frontend/           # Vite + React Application
│   ├── src/components/ # Shared UI & Forms
│   ├── src/pages/      # Role-based dashboards
│   └── src/services/   # API abstraction layer
└── start-all.bat       # Execution script (Windows)
```

---

## 🛠️ Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [Supabase Account](https://supabase.com/)

### 2. Environment Setup
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
SUPABASE_URL=your_project_url
SUPABASE_ANON_KEY=your_anon_key
JWT_SECRET=your_secret_key
```

### 3. Execution
You can start both the backend and frontend simultaneously using the root execution script:
```bash
./start-all.bat
```

*Alternatively, run separately:*
- **Backend**: `cd backend && npm install && node server.js`
- **Frontend**: `cd frontend && npm install && npm run dev`

---

## 🔐 Verification Flow
1. **Issuance**: An **Issuer** uploads a document. The system calculates its SHA-256 hash immediately. The hash and metadata are stored in Supabase.
2. **Pending Queue**: The document appears in the **Verifier's** queue as `pending`.
3. **Verification**: The **Verifier** uploads the physical document. The system recalculates the hash and compares it.
4. **Finality**: If the hashes match, the status becomes `verified`. If they differ, it is marked as `tampered`.

---

## 📄 License
This project is part of a hackathon development. See the [Walkthrough](walkthrough.md) for detailed implementation notes.

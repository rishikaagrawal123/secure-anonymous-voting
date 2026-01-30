# Installing Node.js for Frontend

## Node.js is Not Installed

You need to install Node.js to run the frontend. Here's how:

## Option 1: Install Node.js (Recommended)

### Step 1: Download Node.js
1. Go to: **https://nodejs.org/**
2. Download the **LTS version** (Long Term Support)
3. Choose the **Windows Installer (.msi)** for your system (64-bit recommended)

### Step 2: Install Node.js
1. Run the downloaded installer
2. Click "Next" through the installation wizard
3. **Important:** Check "Add to PATH" option (usually checked by default)
4. Click "Install"
5. Wait for installation to complete
6. Click "Finish"

### Step 3: Verify Installation
**Close and reopen your terminal/PowerShell**, then run:

```powershell
node --version
npm --version
```

You should see version numbers like:
```
v20.x.x
10.x.x
```

### Step 4: Install Frontend Dependencies
```powershell
cd frontend
npm install
```

### Step 5: Start Frontend
```powershell
npm run dev
```

## Option 2: Using Chocolatey (If You Have It)

If you have Chocolatey package manager:

```powershell
choco install nodejs
```

Then restart your terminal and verify with `node --version`.

## Option 3: Using Winget (Windows 11)

```powershell
winget install OpenJS.NodeJS.LTS
```

Then restart your terminal and verify with `node --version`.

## After Installation

1. **Close and reopen your terminal** (important for PATH to update)
2. Navigate to frontend: `cd frontend`
3. Install dependencies: `npm install`
4. Start dev server: `npm run dev`
5. Open browser: http://localhost:3000

## Test Backend Without Frontend (For Now)

While you install Node.js, you can still test the backend:

### 1. Use Swagger UI (Best Option)
Open in browser: **http://127.0.0.1:8000/docs**

This gives you a full interactive interface to test all endpoints!

### 2. Test Endpoints Directly
Open these URLs in your browser:

- **Root:** http://127.0.0.1:8000/
- **Health:** http://127.0.0.1:8000/health
- **Audit:** http://127.0.0.1:8000/audit
- **Swagger UI:** http://127.0.0.1:8000/docs

### 3. Test Registration via Swagger UI

1. Go to http://127.0.0.1:8000/docs
2. Find `POST /register`
3. Click "Try it out"
4. Use this test data:
   ```json
   {
     "aadhaar_number": "123456789012",
     "biometric_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
   }
   ```
5. Click "Execute"
6. Copy the `secret_key` from response

## Quick Summary

1. **Install Node.js** from https://nodejs.org/ (LTS version)
2. **Restart terminal** after installation
3. **Verify:** `node --version` and `npm --version`
4. **Install frontend:** `cd frontend && npm install`
5. **Run frontend:** `npm run dev`

## Troubleshooting

**"npm is not recognized" after installation:**
- Close and reopen your terminal/PowerShell
- Restart VS Code if using integrated terminal
- Check if Node.js is in PATH: `$env:PATH` should contain Node.js path

**Still not working?**
- Try restarting your computer
- Reinstall Node.js and make sure "Add to PATH" is checked
- Manually add Node.js to PATH if needed

## Current Status

✅ Backend is running on port 8000
✅ You can test backend via Swagger UI: http://127.0.0.1:8000/docs
⏳ Frontend needs Node.js installation

You can fully test the backend right now using Swagger UI while you install Node.js!

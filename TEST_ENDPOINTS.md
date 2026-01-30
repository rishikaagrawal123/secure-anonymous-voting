# Quick API Endpoint Tests

## ✅ Backend is Running!

Your backend is successfully running on `http://127.0.0.1:8000`

## Test These Endpoints

### 1. Root Endpoint
**URL:** http://127.0.0.1:8000/
**Expected Response:**
```json
{
  "message": "Secure Anonymous Voting System API",
  "version": "1.0.0",
  "endpoints": {
    "register": "/register",
    "login": "/login",
    "vote": "/vote",
    "audit": "/audit",
    "admin": "/admin"
  }
}
```

### 2. Health Check
**URL:** http://127.0.0.1:8000/health
**Expected Response:**
```json
{
  "status": "healthy"
}
```

### 3. Swagger UI (Interactive API Docs)
**URL:** http://127.0.0.1:8000/docs
**What to do:** Open this in your browser to see all available endpoints and test them interactively!

### 4. Test Registration
**URL:** http://127.0.0.1:8000/register
**Method:** POST
**Body:**
```json
{
  "aadhaar_number": "123456789012",
  "biometric_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
}
```

### 5. Test Audit (Public - No Auth Required)
**URL:** http://127.0.0.1:8000/audit
**Method:** GET
**Expected:** Returns current election status and vote counts

## Next Steps

1. **Open Swagger UI:** Go to http://127.0.0.1:8000/docs
   - This gives you an interactive interface to test all endpoints
   - You can see request/response schemas
   - Test endpoints directly from the browser

2. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Then open http://localhost:3000

3. **Test Complete Flow:**
   - Register → Get secret key
   - Create election (Admin)
   - Login → Verify eligibility
   - Vote → Cast vote
   - View Audit → See results

## Quick Test Commands (PowerShell)

```powershell
# Test root endpoint
Invoke-WebRequest -Uri "http://127.0.0.1:8000/" | Select-Object -ExpandProperty Content

# Test health
Invoke-WebRequest -Uri "http://127.0.0.1:8000/health" | Select-Object -ExpandProperty Content

# Test audit
Invoke-WebRequest -Uri "http://127.0.0.1:8000/audit" | Select-Object -ExpandProperty Content
```

## What to Check

✅ Backend running on port 8000
✅ Can access root endpoint
✅ Can access /docs (Swagger UI)
✅ Can access /health
✅ Can access /audit

If all these work, your backend is fully functional! 🎉

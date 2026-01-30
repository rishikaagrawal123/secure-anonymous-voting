# Testing and Running Guide

## Prerequisites

- Python 3.8+ installed
- Node.js 16+ and npm installed
- Two terminal windows/tabs

## Step 1: Backend Setup

### 1.1 Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

If you encounter issues, try:
```bash
pip3 install -r requirements.txt
```

### 1.2 Start the Backend Server

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### 1.3 Verify Backend is Running

Open your browser and go to:
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

You should see the Swagger UI with all available endpoints.

## Step 2: Frontend Setup

### 2.1 Install Node Dependencies

Open a **new terminal window** (keep backend running):

```bash
cd frontend
npm install
```

### 2.2 Start the Frontend Server

```bash
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### 2.3 Access the Frontend

Open your browser and go to: http://localhost:3000

## Step 3: Testing the System

### Test Flow 1: Complete Voting Process

#### 3.1 Register a Voter

1. Go to http://localhost:3000/register
2. Use test data from `backend/mock_data/aadhaar_db.json`:
   - **Aadhaar Number**: `123456789012`
   - **Biometric Hash**: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
3. Click "Register"
4. **IMPORTANT**: Copy the secret key shown (it won't be shown again!)
5. Save it somewhere safe

#### 3.2 Create an Election (Admin)

1. Go to http://localhost:3000/admin
2. Fill in the form:
   - **Election ID**: `test_election_2024`
   - **Election Name**: `Test Election 2024`
   - **Candidates**:
     - ID: `candidate_001`, Name: `John Smith`
     - ID: `candidate_002`, Name: `Sarah Johnson`
     - ID: `candidate_003`, Name: `Michael Chen`
   - **Start Time**: Select a time (e.g., today 8:00 AM)
   - **End Time**: Select a time (e.g., today 8:00 PM)
3. Click "Create Election"

#### 3.3 Login

1. Go to http://localhost:3000/login
2. Use the same credentials:
   - **Aadhaar Number**: `123456789012`
   - **Biometric Hash**: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
3. Click "Login"
4. You should be redirected to the voting page

#### 3.4 Cast a Vote

1. On the voting page, enter your **secret key** (from registration)
2. Select a candidate (radio button)
3. Click "Cast Vote"
4. You should be redirected to the receipt page

#### 3.5 View Receipt

1. The receipt page shows:
   - Your nullifier
   - Merkle proof
   - Merkle root
2. Try the "Generate Fake Receipt" button to see anti-coercion feature

#### 3.6 View Public Audit

1. Go to http://localhost:3000/audit
2. You should see:
   - Total votes: 1
   - Vote distribution
   - Merkle root
   - All candidates

### Test Flow 2: Multiple Voters

#### Register Multiple Voters

Use different Aadhaar numbers from `aadhaar_db.json`:

**Voter 2:**
- Aadhaar: `234567890123`
- Biometric: `b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7`

**Voter 3:**
- Aadhaar: `345678901234`
- Biometric: `c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8`

Register each, save their secret keys, then vote with each one.

#### Check Audit After Multiple Votes

1. Go to http://localhost:3000/audit
2. You should see the vote count increase
3. Vote distribution should show votes across candidates

### Test Flow 3: Double Voting Prevention

1. Try to vote again with the same secret key
2. You should get an error: "Vote already cast. Nullifier already exists."
3. This demonstrates the double-voting prevention

### Test Flow 4: API Testing (Optional)

You can also test the API directly using the Swagger UI:

1. Go to http://localhost:8000/docs
2. Try the endpoints:
   - POST `/register` - Register a voter
   - POST `/login` - Login
   - POST `/vote` - Cast a vote
   - GET `/audit` - View audit data
   - POST `/admin/create-election` - Create election

## Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
# Find and kill the process
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8000 | xargs kill
```

**Module not found errors:**
```bash
# Make sure you're in the backend directory
cd backend
pip install -r requirements.txt
```

### Frontend Issues

**Port 3000 already in use:**
```bash
# Kill the process or use a different port
# Edit vite.config.js and change port: 3000 to another port
```

**npm install fails:**
```bash
# Clear cache and try again
npm cache clean --force
npm install
```

**API connection errors:**
- Make sure backend is running on port 8000
- Check `frontend/src/api/api.js` - API_BASE_URL should be `http://localhost:8000`
- Check browser console for CORS errors (backend should handle this)

### Common Issues

1. **"No active election" error:**
   - Make sure you created an election via Admin panel first

2. **"Already registered" error:**
   - Each Aadhaar can only register once
   - Use a different Aadhaar number from `aadhaar_db.json`

3. **Secret key not working:**
   - Make sure you copied the entire secret key
   - Secret keys are long - check for truncation

## Quick Test Checklist

- [ ] Backend running on http://localhost:8000
- [ ] Frontend running on http://localhost:3000
- [ ] Can access Swagger UI at /docs
- [ ] Can register a voter
- [ ] Can create an election
- [ ] Can login
- [ ] Can cast a vote
- [ ] Can view receipt
- [ ] Can view public audit
- [ ] Double voting is prevented
- [ ] Multiple voters can vote

## Demo Script for Hackathon

1. **Show Landing Page** - Explain the system features
2. **Register** - Show secret key generation (one-time display)
3. **Admin Panel** - Create an election with 3 candidates
4. **Login** - Verify eligibility
5. **Vote** - Cast a vote using secret key
6. **Receipt** - Show Merkle proof and fake receipt feature
7. **Public Audit** - Show transparency and vote distribution
8. **Multiple Votes** - Register 2-3 more voters and show vote counting
9. **Double Voting** - Try to vote twice, show prevention

## Sample Test Data

All test data is in `backend/mock_data/aadhaar_db.json`:

| Aadhaar Number | Name | Biometric Hash |
|---------------|------|----------------|
| 123456789012 | Alice Johnson | a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6 |
| 234567890123 | Bob Smith | b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7 |
| 345678901234 | Charlie Brown | c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8 |
| 456789012345 | Diana Prince | d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9 |
| 567890123456 | Eve Wilson | e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0 |

And 15 more voters in the file!

## Next Steps

Once everything is working:
1. Test all features thoroughly
2. Try edge cases (invalid inputs, etc.)
3. Prepare your demo script
4. Practice the flow for your presentation

Good luck with your hackathon! 🚀

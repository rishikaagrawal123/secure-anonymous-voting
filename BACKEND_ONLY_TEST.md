# Testing Backend Without Frontend

Since Node.js is not installed yet, you can fully test the backend using Swagger UI!

## ✅ Your Backend is Running!

The backend is successfully running on `http://127.0.0.1:8000`

## 🧪 Complete Backend Testing Guide

### Step 1: Open Swagger UI

Open in your browser: **http://127.0.0.1:8000/docs**

This is an interactive API documentation interface where you can test all endpoints!

### Step 2: Test Registration

1. In Swagger UI, find **`POST /register`**
2. Click **"Try it out"** button
3. In the request body, use:
   ```json
   {
     "aadhaar_number": "123456789012",
     "biometric_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
   }
   ```
4. Click **"Execute"**
5. **IMPORTANT:** Copy the `secret_key` from the response - you'll need it later!

**Expected Response:**
```json
{
  "success": true,
  "secret_key": "your-secret-key-here",
  "message": "Registration successful..."
}
```

### Step 3: Create an Election (Admin)

1. Find **`POST /admin/create-election`**
2. Click **"Try it out"**
3. Use this request body:
   ```json
   {
     "election_id": "test_election_2024",
     "election_name": "Test Election 2024",
     "candidates": [
       {
         "id": "candidate_001",
         "name": "John Smith"
       },
       {
         "id": "candidate_002",
         "name": "Sarah Johnson"
       },
       {
         "id": "candidate_003",
         "name": "Michael Chen"
       }
     ],
     "start_time": "2024-01-15T08:00:00Z",
     "end_time": "2024-01-15T20:00:00Z"
   }
   ```
4. Click **"Execute"**

**Expected Response:**
```json
{
  "success": true,
  "message": "Election 'Test Election 2024' created successfully.",
  "election_id": "test_election_2024"
}
```

### Step 4: Test Login

1. Find **`POST /login`**
2. Click **"Try it out"**
3. Use the same credentials:
   ```json
   {
     "aadhaar_number": "123456789012",
     "biometric_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
   }
   ```
4. Click **"Execute"**

**Expected Response:**
```json
{
  "success": true,
  "eligible": true,
  "election_id": "test_election_2024",
  "election_name": "Test Election 2024",
  "message": "Eligible to vote. Proceed to voting page."
}
```

### Step 5: Cast a Vote

1. Find **`POST /vote`**
2. Click **"Try it out"**
3. Use the secret key from Step 2:
   ```json
   {
     "secret_key": "paste-your-secret-key-here",
     "election_id": "test_election_2024",
     "candidate_id": "candidate_001"
   }
   ```
4. Click **"Execute"**

**Expected Response:**
```json
{
  "success": true,
  "nullifier": "hash-value-here",
  "receipt_id": "receipt-id-here",
  "merkle_proof": [...],
  "merkle_root": "merkle-root-here",
  "message": "Vote cast successfully..."
}
```

### Step 6: View Public Audit

1. Find **`GET /audit`**
2. Click **"Try it out"**
3. Click **"Execute"** (no parameters needed)

**Expected Response:**
```json
{
  "election_id": "test_election_2024",
  "election_name": "Test Election 2024",
  "total_votes": 1,
  "merkle_root": "merkle-root-here",
  "candidates": [...],
  "vote_distribution": {
    "candidate_001": {
      "name": "John Smith",
      "votes": 1
    },
    ...
  }
}
```

### Step 7: Test Double Voting Prevention

1. Try to vote again with the same secret key
2. Use **`POST /vote`** with the same data
3. You should get an error:
   ```json
   {
     "detail": "Vote already cast. Nullifier already exists."
   }
   ```

## 🎯 Test Multiple Voters

Use different Aadhaar numbers from `backend/mock_data/aadhaar_db.json`:

**Voter 2:**
- Aadhaar: `234567890123`
- Biometric: `b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7`

**Voter 3:**
- Aadhaar: `345678901234`
- Biometric: `c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8`

Register each, get their secret keys, and vote with each one. Then check the audit to see vote distribution!

## 📋 Quick Test Checklist

- [ ] Open Swagger UI: http://127.0.0.1:8000/docs
- [ ] Register a voter → Get secret key
- [ ] Create an election
- [ ] Login → Verify eligibility
- [ ] Cast a vote
- [ ] View audit → See results
- [ ] Try double voting → Should fail
- [ ] Register more voters → Test multiple votes

## 🔍 Other Useful Endpoints

- **`GET /health`** - Health check
- **`GET /admin/election-status`** - Check current election
- **`POST /admin/reset-election`** - Reset election (clears votes)
- **`GET /audit/verify-receipt`** - Verify a vote receipt

## 💡 Tips

1. **Swagger UI is your best friend** - You can test everything here!
2. **Save secret keys** - Copy them somewhere safe
3. **Check audit after each vote** - See the vote count increase
4. **Try edge cases** - Invalid inputs, wrong credentials, etc.

## Next Steps

Once you install Node.js (see `INSTALL_NODEJS.md`), you can:
1. Run the frontend: `cd frontend && npm install && npm run dev`
2. Test the full UI at http://localhost:3000
3. Experience the complete voting flow with a beautiful interface!

But for now, you can fully test and demonstrate the backend using Swagger UI! 🚀

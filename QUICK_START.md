# Quick Start Guide

## 🚀 Fast Setup (5 minutes)

### Terminal 1: Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Terminal 2: Frontend

```bash
cd frontend
npm install
npm run dev
```

### Open Browser

- Frontend: http://localhost:3000
- Backend API Docs: http://localhost:8000/docs

## 🧪 Quick Test

1. **Register**: Go to `/register`
   - Aadhaar: `123456789012`
   - Biometric: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
   - **Save the secret key!**

2. **Create Election**: Go to `/admin`
   - Add 2-3 candidates
   - Set times
   - Click "Create Election"

3. **Login**: Go to `/login`
   - Use same Aadhaar/biometric
   - Redirects to vote page

4. **Vote**: Enter secret key, select candidate, submit

5. **View Audit**: Go to `/audit` to see results

## 📝 Test Data

See `backend/mock_data/aadhaar_db.json` for 20 test voters.

## ❌ Common Issues

- **Port in use?** Kill the process or change port in config
- **Module errors?** Run `pip install -r requirements.txt` again
- **API errors?** Make sure backend is running on port 8000

For detailed guide, see `TESTING_GUIDE.md`

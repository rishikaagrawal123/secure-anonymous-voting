# Secure Anonymous Voting System - Backend

## Overview

This is the backend API for a privacy-preserving e-voting system that:
- Enforces one person = one vote using cryptographic nullifiers
- Preserves voter anonymity
- Enables public audit using Merkle trees
- Does NOT use blockchain

## Tech Stack

- **Python 3.8+**
- **FastAPI** - Modern web framework
- **SHA-256** (via hashlib) - Cryptographic hashing
- **JSON files** - Simple data storage for demo

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Registration
- `POST /register` - Register a voter (verify Aadhaar + biometric, issue secret key once)

### Authentication
- `POST /login` - Verify eligibility without linking to votes

### Voting
- `POST /vote` - Submit a vote using secret key
- `POST /vote/fake-receipt` - Generate fake receipt for anti-coercion demo

### Audit
- `GET /audit` - Public audit endpoint (total votes, Merkle root, vote distribution)
- `GET /audit/verify-receipt` - Verify a vote receipt

### Admin
- `POST /admin/create-election` - Create a new election
- `POST /admin/reset-election` - Reset current election
- `GET /admin/election-status` - Get election status

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── routes/              # API route handlers
│   │   ├── register.py
│   │   ├── login.py
│   │   ├── vote.py
│   │   ├── audit.py
│   │   └── admin.py
│   └── utils/               # Utility functions
│       ├── hash_utils.py    # SHA-256 hashing utilities
│       └── merkle.py        # Merkle tree implementation
├── mock_data/               # JSON data files
│   ├── aadhaar_db.json
│   ├── election_config.json
│   ├── votes_db.json
│   ├── nullifiers.json
│   └── sample_receipt.json
└── public/
    └── merkle_root.txt      # Publicly accessible Merkle root
```

## Key Features

### Nullifier-based Double-Voting Prevention
- Each vote generates a nullifier: `hash(secret_key + election_id)`
- Nullifiers are stored to prevent duplicate votes
- Secret keys are never stored, ensuring anonymity

### Merkle Tree Auditability
- All votes are included in a Merkle tree
- Merkle root is published publicly
- Voters receive Merkle proofs to verify their vote

### Privacy Preservation
- Aadhaar numbers are never linked to votes
- Only nullifiers and encrypted vote data are stored
- Secret keys are shown only once during registration

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

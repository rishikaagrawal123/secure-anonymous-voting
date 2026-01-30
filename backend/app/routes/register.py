"""
Registration endpoint for voter registration.
Verifies Aadhaar and biometric, issues secret key once.
"""
import json
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..utils.hash_utils import generate_secret_key

router = APIRouter()

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
AADHAAR_DB_PATH = os.path.join(BASE_DIR, "mock_data", "aadhaar_db.json")


class RegisterRequest(BaseModel):
    aadhaar_number: str
    biometric_hash: str


class RegisterResponse(BaseModel):
    success: bool
    secret_key: str
    message: str


def load_aadhaar_db():
    """Load Aadhaar database from JSON file."""
    try:
        with open(AADHAAR_DB_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def save_aadhaar_db(data: dict):
    """Save Aadhaar database to JSON file."""
    with open(AADHAAR_DB_PATH, 'w') as f:
        json.dump(data, f, indent=2)


@router.post("/register", response_model=RegisterResponse)
async def register_voter(request: RegisterRequest):
    """
    Register a voter by verifying Aadhaar and biometric.
    Issues a secret key that will be shown only once.
    """
    aadhaar_db = load_aadhaar_db()
    
    # Verify Aadhaar number exists
    if request.aadhaar_number not in aadhaar_db:
        raise HTTPException(
            status_code=404,
            detail="Aadhaar number not found in database"
        )
    
    voter_data = aadhaar_db[request.aadhaar_number]
    
    # Check if already registered
    if voter_data.get("registered", False):
        raise HTTPException(
            status_code=400,
            detail="Voter already registered. Secret key was already issued."
        )
    
    # Verify biometric hash
    if voter_data.get("biometric_hash") != request.biometric_hash:
        raise HTTPException(
            status_code=401,
            detail="Biometric verification failed"
        )
    
    # Generate secret key
    secret_key = generate_secret_key()
    
    # Mark as registered (but don't store secret_key!)
    voter_data["registered"] = True
    aadhaar_db[request.aadhaar_number] = voter_data
    save_aadhaar_db(aadhaar_db)
    
    return RegisterResponse(
        success=True,
        secret_key=secret_key,
        message="Registration successful. Save your secret key securely. It will not be shown again."
    )

"""
Login endpoint for eligibility verification.
Verifies voter eligibility without linking to votes.
"""
import json
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
AADHAAR_DB_PATH = os.path.join(BASE_DIR, "mock_data", "aadhaar_db.json")
ELECTION_CONFIG_PATH = os.path.join(BASE_DIR, "mock_data", "election_config.json")


class LoginRequest(BaseModel):
    aadhaar_number: str
    biometric_hash: str


class LoginResponse(BaseModel):
    success: bool
    eligible: bool
    election_id: str
    election_name: str
    message: str


def load_aadhaar_db():
    """Load Aadhaar database from JSON file."""
    try:
        with open(AADHAAR_DB_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def load_election_config():
    """Load election configuration."""
    try:
        with open(ELECTION_CONFIG_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"active": False}


@router.post("/login", response_model=LoginResponse)
async def login_voter(request: LoginRequest):
    """
    Verify voter eligibility without linking identity to votes.
    This endpoint only checks if the voter is registered and eligible.
    """
    aadhaar_db = load_aadhaar_db()
    election_config = load_election_config()
    
    # Verify Aadhaar number exists
    if request.aadhaar_number not in aadhaar_db:
        raise HTTPException(
            status_code=404,
            detail="Aadhaar number not found"
        )
    
    voter_data = aadhaar_db[request.aadhaar_number]
    
    # Verify biometric
    if voter_data.get("biometric_hash") != request.biometric_hash:
        raise HTTPException(
            status_code=401,
            detail="Biometric verification failed"
        )
    
    # Check if registered
    if not voter_data.get("registered", False):
        return LoginResponse(
            success=True,
            eligible=False,
            election_id="",
            election_name="",
            message="Voter not registered. Please register first."
        )
    
    # Check if election is active
    if not election_config.get("active", False):
        return LoginResponse(
            success=True,
            eligible=True,
            election_id="",
            election_name="",
            message="No active election at this time."
        )
    
    return LoginResponse(
        success=True,
        eligible=True,
        election_id=election_config.get("election_id", ""),
        election_name=election_config.get("election_name", ""),
        message="Eligible to vote. Proceed to voting page."
    )

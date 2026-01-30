"""
Admin endpoint for creating and managing elections.
"""
import json
import os
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter()

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
ELECTION_CONFIG_PATH = os.path.join(BASE_DIR, "mock_data", "election_config.json")
VOTES_DB_PATH = os.path.join(BASE_DIR, "mock_data", "votes_db.json")
NULLIFIERS_PATH = os.path.join(BASE_DIR, "mock_data", "nullifiers.json")


class Candidate(BaseModel):
    id: str
    name: str


class CreateElectionRequest(BaseModel):
    election_id: str
    election_name: str
    candidates: List[Candidate]
    start_time: str
    end_time: str


class CreateElectionResponse(BaseModel):
    success: bool
    message: str
    election_id: str


class ResetElectionResponse(BaseModel):
    success: bool
    message: str


def load_election_config():
    """Load election configuration."""
    try:
        with open(ELECTION_CONFIG_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"active": False}


def save_election_config(config: dict):
    """Save election configuration."""
    with open(ELECTION_CONFIG_PATH, 'w') as f:
        json.dump(config, f, indent=2)


def reset_votes():
    """Reset votes database."""
    with open(VOTES_DB_PATH, 'w') as f:
        json.dump([], f, indent=2)
    
    with open(NULLIFIERS_PATH, 'w') as f:
        json.dump([], f, indent=2)


@router.post("/admin/create-election", response_model=CreateElectionResponse)
async def create_election(request: CreateElectionRequest):
    """
    Create a new election context.
    This will reset all previous votes and nullifiers.
    """
    # Validate time format (simple check)
    try:
        datetime.fromisoformat(request.start_time.replace('Z', '+00:00'))
        datetime.fromisoformat(request.end_time.replace('Z', '+00:00'))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid time format. Use ISO 8601 format."
        )
    
    # Check if election_id already exists and is active
    current_config = load_election_config()
    if current_config.get("active", False):
        raise HTTPException(
            status_code=400,
            detail="An election is already active. Reset it first."
        )
    
    # Create election configuration
    election_config = {
        "election_id": request.election_id,
        "election_name": request.election_name,
        "candidates": [{"id": c.id, "name": c.name} for c in request.candidates],
        "start_time": request.start_time,
        "end_time": request.end_time,
        "active": True
    }
    
    save_election_config(election_config)
    
    # Reset votes and nullifiers for new election
    reset_votes()
    
    return CreateElectionResponse(
        success=True,
        message=f"Election '{request.election_name}' created successfully.",
        election_id=request.election_id
    )


@router.post("/admin/reset-election", response_model=ResetElectionResponse)
async def reset_election():
    """
    Reset the current election (deactivate and clear votes).
    """
    election_config = {
        "election_id": "",
        "election_name": "",
        "candidates": [],
        "start_time": "",
        "end_time": "",
        "active": False
    }
    
    save_election_config(election_config)
    reset_votes()
    
    return ResetElectionResponse(
        success=True,
        message="Election reset successfully."
    )


@router.get("/admin/election-status")
async def get_election_status():
    """Get current election status."""
    config = load_election_config()
    return {
        "active": config.get("active", False),
        "election_id": config.get("election_id", ""),
        "election_name": config.get("election_name", ""),
        "candidates": config.get("candidates", []),
        "start_time": config.get("start_time", ""),
        "end_time": config.get("end_time", "")
    }

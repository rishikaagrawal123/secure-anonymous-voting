"""
Voting endpoint with nullifier-based double-voting prevention.
"""
import json
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..utils.hash_utils import generate_nullifier, hash_vote
from ..utils.merkle import MerkleTree

router = APIRouter()

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
ELECTION_CONFIG_PATH = os.path.join(BASE_DIR, "mock_data", "election_config.json")
VOTES_DB_PATH = os.path.join(BASE_DIR, "mock_data", "votes_db.json")
NULLIFIERS_PATH = os.path.join(BASE_DIR, "mock_data", "nullifiers.json")
MERKLE_ROOT_PATH = os.path.join(BASE_DIR, "public", "merkle_root.txt")


class VoteRequest(BaseModel):
    secret_key: str
    election_id: str
    candidate_id: str


class VoteResponse(BaseModel):
    success: bool
    nullifier: str
    receipt_id: str
    merkle_proof: list
    merkle_root: str
    message: str


def load_election_config():
    """Load election configuration."""
    try:
        with open(ELECTION_CONFIG_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"active": False}


def load_votes():
    """Load votes database."""
    try:
        with open(VOTES_DB_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []


def save_votes(votes: list):
    """Save votes database."""
    with open(VOTES_DB_PATH, 'w') as f:
        json.dump(votes, f, indent=2)


def load_nullifiers():
    """Load nullifiers list."""
    try:
        with open(NULLIFIERS_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []


def save_nullifiers(nullifiers: list):
    """Save nullifiers list."""
    with open(NULLIFIERS_PATH, 'w') as f:
        json.dump(nullifiers, f, indent=2)


def save_merkle_root(root: str):
    """Save Merkle root to public file."""
    with open(MERKLE_ROOT_PATH, 'w') as f:
        f.write(root)


def rebuild_merkle_tree(votes: list) -> MerkleTree:
    """Rebuild Merkle tree from all votes."""
    if not votes:
        return MerkleTree([])
    
    # Create leaf hashes from vote data
    leaves = []
    for vote in votes:
        vote_data = f"{vote['nullifier']}:{vote['candidate_id']}:{vote['timestamp']}"
        leaves.append(hash_vote(vote_data))
    
    return MerkleTree(leaves)


@router.post("/vote", response_model=VoteResponse)
async def submit_vote(request: VoteRequest):
    """
    Submit a vote using secret key.
    Generates nullifier to prevent double voting.
    """
    # Load election config
    election_config = load_election_config()
    
    # Check if election is active
    if not election_config.get("active", False):
        raise HTTPException(
            status_code=400,
            detail="No active election"
        )
    
    # Verify election_id matches
    if election_config.get("election_id") != request.election_id:
        raise HTTPException(
            status_code=400,
            detail="Invalid election ID"
        )
    
    # Verify candidate exists
    candidates = election_config.get("candidates", [])
    candidate_ids = [c.get("id") for c in candidates]
    if request.candidate_id not in candidate_ids:
        raise HTTPException(
            status_code=400,
            detail="Invalid candidate ID"
        )
    
    # Generate nullifier
    nullifier = generate_nullifier(request.secret_key, request.election_id)
    
    # Check for double voting
    nullifiers = load_nullifiers()
    if nullifier in nullifiers:
        raise HTTPException(
            status_code=400,
            detail="Vote already cast. Nullifier already exists."
        )
    
    # Add nullifier to prevent future votes
    nullifiers.append(nullifier)
    save_nullifiers(nullifiers)
    
    # Create vote record (encrypted/simplified - just store nullifier + candidate)
    import time
    vote_record = {
        "nullifier": nullifier,
        "candidate_id": request.candidate_id,
        "timestamp": str(time.time())
    }
    
    # Add vote to database
    votes = load_votes()
    votes.append(vote_record)
    save_votes(votes)
    
    # Rebuild Merkle tree
    merkle_tree = rebuild_merkle_tree(votes)
    merkle_root = merkle_tree.get_root()
    
    # Save Merkle root publicly
    save_merkle_root(merkle_root)
    
    # Generate Merkle proof for this vote
    vote_index = len(votes) - 1
    merkle_proof = merkle_tree.generate_proof(vote_index)
    
    # Generate receipt ID (hash of nullifier for lookup)
    receipt_id = hash_vote(nullifier)
    
    return VoteResponse(
        success=True,
        nullifier=nullifier,
        receipt_id=receipt_id,
        merkle_proof=merkle_proof or [],
        merkle_root=merkle_root,
        message="Vote cast successfully. Save your receipt for verification."
    )


@router.post("/vote/fake-receipt")
async def generate_fake_receipt(request: VoteRequest):
    """
    Generate a fake receipt for anti-coercion demonstration.
    This allows voters to generate multiple receipts that look valid
    but only one corresponds to the actual vote.
    """
    election_config = load_election_config()
    
    if not election_config.get("active", False):
        raise HTTPException(
            status_code=400,
            detail="No active election"
        )
    
    # Generate a fake nullifier (different from real one)
    fake_nullifier = generate_nullifier(request.secret_key + "_fake", request.election_id)
    
    # Get current Merkle root
    votes = load_votes()
    merkle_tree = rebuild_merkle_tree(votes)
    merkle_root = merkle_tree.get_root()
    
    # Generate fake proof (empty or random)
    fake_proof = []
    
    receipt_id = hash_vote(fake_nullifier)
    
    return VoteResponse(
        success=True,
        nullifier=fake_nullifier,
        receipt_id=receipt_id,
        merkle_proof=fake_proof,
        merkle_root=merkle_root,
        message="Fake receipt generated. This receipt cannot be used to verify your actual vote."
    )

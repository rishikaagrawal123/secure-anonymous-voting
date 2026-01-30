"""
Public audit endpoint for vote verification and transparency.
"""
import json
import os
from fastapi import APIRouter
from pydantic import BaseModel
from ..utils.merkle import MerkleTree
from ..utils.hash_utils import hash_vote

router = APIRouter()

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
ELECTION_CONFIG_PATH = os.path.join(BASE_DIR, "mock_data", "election_config.json")
VOTES_DB_PATH = os.path.join(BASE_DIR, "mock_data", "votes_db.json")
MERKLE_ROOT_PATH = os.path.join(BASE_DIR, "public", "merkle_root.txt")


class AuditResponse(BaseModel):
    election_id: str
    election_name: str
    total_votes: int
    merkle_root: str
    candidates: list
    vote_distribution: dict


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


def read_merkle_root():
    """Read Merkle root from public file."""
    try:
        with open(MERKLE_ROOT_PATH, 'r') as f:
            return f.read().strip()
    except FileNotFoundError:
        return "No election active yet."


@router.get("/audit", response_model=AuditResponse)
async def get_audit_info():
    """
    Public audit endpoint showing election statistics and Merkle root.
    This allows anyone to verify the integrity of the election.
    """
    election_config = load_election_config()
    votes = load_votes()
    merkle_root = read_merkle_root()
    
    # Calculate vote distribution
    vote_distribution = {}
    candidates = election_config.get("candidates", [])
    
    # Initialize all candidates with 0 votes
    for candidate in candidates:
        vote_distribution[candidate.get("id", "")] = {
            "name": candidate.get("name", ""),
            "votes": 0
        }
    
    # Count votes (without revealing voter identity)
    for vote in votes:
        candidate_id = vote.get("candidate_id", "")
        if candidate_id in vote_distribution:
            vote_distribution[candidate_id]["votes"] += 1
    
    return AuditResponse(
        election_id=election_config.get("election_id", ""),
        election_name=election_config.get("election_name", ""),
        total_votes=len(votes),
        merkle_root=merkle_root,
        candidates=candidates,
        vote_distribution=vote_distribution
    )


@router.get("/audit/verify-receipt")
async def verify_receipt(nullifier: str, candidate_id: str, merkle_proof: str = ""):
    """
    Verify a vote receipt using nullifier and Merkle proof.
    This allows voters to verify their vote was included correctly.
    """
    votes = load_votes()
    election_config = load_election_config()
    
    # Find vote by nullifier
    vote_found = None
    vote_index = -1
    
    for i, vote in enumerate(votes):
        if vote.get("nullifier") == nullifier:
            vote_found = vote
            vote_index = i
            break
    
    if not vote_found:
        return {
            "valid": False,
            "message": "Receipt not found. Vote may not have been cast."
        }
    
    # Verify candidate matches
    if vote_found.get("candidate_id") != candidate_id:
        return {
            "valid": False,
            "message": "Candidate ID does not match receipt."
        }
    
    # Verify Merkle proof if provided
    if merkle_proof:
        try:
            proof_list = json.loads(merkle_proof) if isinstance(merkle_proof, str) else merkle_proof
            merkle_tree = rebuild_merkle_tree(votes)
            merkle_root = merkle_tree.get_root()
            
            # Reconstruct leaf hash
            vote_data = f"{nullifier}:{candidate_id}:{vote_found.get('timestamp', '')}"
            leaf_hash = hash_vote(vote_data)
            
            # Verify proof
            is_valid = MerkleTree.verify_proof(leaf_hash, proof_list, merkle_root)
            
            if is_valid:
                return {
                    "valid": True,
                    "message": "Receipt verified successfully. Your vote is included in the Merkle tree.",
                    "merkle_root": merkle_root
                }
            else:
                return {
                    "valid": False,
                    "message": "Merkle proof verification failed."
                }
        except Exception as e:
            return {
                "valid": False,
                "message": f"Error verifying Merkle proof: {str(e)}"
            }
    
    return {
        "valid": True,
        "message": "Receipt found in database. Vote was cast successfully.",
        "merkle_root": read_merkle_root()
    }


def rebuild_merkle_tree(votes: list) -> MerkleTree:
    """Rebuild Merkle tree from all votes."""
    if not votes:
        return MerkleTree([])
    
    leaves = []
    for vote in votes:
        vote_data = f"{vote['nullifier']}:{vote['candidate_id']}:{vote['timestamp']}"
        leaves.append(hash_vote(vote_data))
    
    return MerkleTree(leaves)

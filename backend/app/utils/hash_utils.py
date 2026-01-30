"""
Hash utilities for cryptographic operations.
Uses SHA-256 for all hashing needs.
"""
import hashlib
import secrets


def sha256(data: str) -> str:
    """Hash a string using SHA-256 and return hex digest."""
    return hashlib.sha256(data.encode('utf-8')).hexdigest()


def generate_secret_key() -> str:
    """Generate a cryptographically secure random secret key."""
    return secrets.token_urlsafe(32)


def generate_nullifier(secret_key: str, election_id: str) -> str:
    """Generate a nullifier for double-voting prevention.
    
    Args:
        secret_key: The voter's secret key
        election_id: The election identifier
        
    Returns:
        SHA-256 hash of (secret_key + election_id)
    """
    return sha256(f"{secret_key}:{election_id}")


def hash_vote(vote_data: str) -> str:
    """Hash vote data for Merkle tree inclusion."""
    return sha256(vote_data)

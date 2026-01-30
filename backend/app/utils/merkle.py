"""
Merkle tree implementation for vote auditability.
"""
from typing import List, Optional
from .hash_utils import sha256


class MerkleTree:
    """Simple Merkle tree implementation for vote verification."""
    
    def __init__(self, leaves: List[str]):
        """Initialize Merkle tree with list of leaf hashes.
        
        Args:
            leaves: List of hashed vote data (leaf nodes)
        """
        if not leaves:
            self.root = sha256("")
            self.leaves = []
            return
            
        self.leaves = leaves.copy()
        self.root = self._build_tree(leaves)
    
    def _build_tree(self, nodes: List[str]) -> str:
        """Recursively build Merkle tree from nodes.
        
        Args:
            nodes: List of node hashes at current level
            
        Returns:
            Root hash of the Merkle tree
        """
        if len(nodes) == 1:
            return nodes[0]
        
        # If odd number of nodes, duplicate the last one
        if len(nodes) % 2 == 1:
            nodes.append(nodes[-1])
        
        # Pair nodes and hash them together
        next_level = []
        for i in range(0, len(nodes), 2):
            combined = f"{nodes[i]}{nodes[i+1]}"
            next_level.append(sha256(combined))
        
        return self._build_tree(next_level)
    
    def get_root(self) -> str:
        """Get the Merkle root hash."""
        return self.root
    
    def generate_proof(self, leaf_index: int) -> Optional[List[str]]:
        """Generate Merkle proof for a leaf at given index.
        
        Args:
            leaf_index: Index of the leaf in the original leaves list
            
        Returns:
            List of sibling hashes needed to verify the leaf, or None if invalid index
        """
        if leaf_index < 0 or leaf_index >= len(self.leaves):
            return None
        
        proof = []
        current_nodes = self.leaves.copy()
        current_index = leaf_index
        
        while len(current_nodes) > 1:
            # Determine sibling index
            if current_index % 2 == 0:
                sibling_index = current_index + 1
            else:
                sibling_index = current_index - 1
            
            # Add sibling to proof (or duplicate if odd number of nodes)
            if sibling_index < len(current_nodes):
                proof.append(current_nodes[sibling_index])
            else:
                proof.append(current_nodes[current_index])  # Duplicate self
            
            # Move to next level
            if len(current_nodes) % 2 == 1:
                current_nodes.append(current_nodes[-1])
            
            next_level = []
            for i in range(0, len(current_nodes), 2):
                combined = f"{current_nodes[i]}{current_nodes[i+1]}"
                next_level.append(sha256(combined))
            
            current_nodes = next_level
            current_index = current_index // 2
        
        return proof
    
    @staticmethod
    def verify_proof(leaf: str, proof: List[str], root: str) -> bool:
        """Verify a Merkle proof.
        
        Args:
            leaf: The leaf hash to verify
            proof: List of sibling hashes
            root: The expected Merkle root
            
        Returns:
            True if proof is valid, False otherwise
        """
        current = leaf
        
        for sibling in proof:
            # Determine order (left or right)
            # Simple heuristic: compare hashes to determine order
            if current < sibling:
                combined = f"{current}{sibling}"
            else:
                combined = f"{sibling}{current}"
            
            current = sha256(combined)
        
        return current == root

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Registration API
export const register = async (aadhaarNumber, biometricHash) => {
  const response = await api.post('/register', {
    aadhaar_number: aadhaarNumber,
    biometric_hash: biometricHash,
  });
  return response.data;
};

// Login API
export const login = async (aadhaarNumber, biometricHash) => {
  const response = await api.post('/login', {
    aadhaar_number: aadhaarNumber,
    biometric_hash: biometricHash,
  });
  return response.data;
};

// Vote API
export const vote = async (secretKey, electionId, candidateId) => {
  const response = await api.post('/vote', {
    secret_key: secretKey,
    election_id: electionId,
    candidate_id: candidateId,
  });
  return response.data;
};

// Generate fake receipt
export const generateFakeReceipt = async (secretKey, electionId, candidateId) => {
  const response = await api.post('/vote/fake-receipt', {
    secret_key: secretKey,
    election_id: electionId,
    candidate_id: candidateId,
  });
  return response.data;
};

// Audit API
export const getAuditInfo = async () => {
  const response = await api.get('/audit');
  return response.data;
};

// Verify receipt
export const verifyReceipt = async (nullifier, candidateId, merkleProof = '') => {
  const response = await api.get('/audit/verify-receipt', {
    params: {
      nullifier,
      candidate_id: candidateId,
      merkle_proof: merkleProof,
    },
  });
  return response.data;
};

// Admin APIs
export const createElection = async (electionData) => {
  const response = await api.post('/admin/create-election', electionData);
  return response.data;
};

export const resetElection = async () => {
  const response = await api.post('/admin/reset-election');
  return response.data;
};

export const getElectionStatus = async () => {
  const response = await api.get('/admin/election-status');
  return response.data;
};

export default api;

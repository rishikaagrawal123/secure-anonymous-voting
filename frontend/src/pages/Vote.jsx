import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { vote, getElectionStatus } from '../api/api';
import './Vote.css';

const Vote = () => {
  const [secretKey, setSecretKey] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [electionId, setElectionId] = useState('');
  const [electionName, setElectionName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Get election info from location state or fetch from API
    if (location.state?.electionId) {
      setElectionId(location.state.electionId);
      setElectionName(location.state.electionName || '');
    }
    
    // Fetch election status to get candidates
    fetchElectionStatus();
  }, [location]);

  const fetchElectionStatus = async () => {
    try {
      const status = await getElectionStatus();
      if (status.active) {
        setElectionId(status.election_id);
        setElectionName(status.election_name);
        setCandidates(status.candidates || []);
      } else {
        setError('No active election. Please wait for an election to be created.');
      }
    } catch (err) {
      setError('Failed to load election information.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!secretKey.trim()) {
      setError('Please enter your secret key.');
      return;
    }

    if (!selectedCandidate) {
      setError('Please select a candidate.');
      return;
    }

    if (!electionId) {
      setError('No active election found.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await vote(secretKey, electionId, selectedCandidate);
      
      // Navigate to receipt page with vote data
      navigate('/receipt', {
        state: {
          receipt: {
            nullifier: response.nullifier,
            receiptId: response.receipt_id,
            merkleProof: response.merkle_proof,
            merkleRoot: response.merkle_root,
            candidateId: selectedCandidate,
            electionId: electionId,
          },
          candidateName: candidates.find(c => c.id === selectedCandidate)?.name || selectedCandidate,
        },
      });
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to cast vote. Please try again.';
      setError(errorMsg);
      
      // Check if already voted
      if (errorMsg.includes('already cast') || errorMsg.includes('Nullifier')) {
        setError('You have already cast your vote. Double voting is prevented.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vote-page">
      <div className="vote-container">
        <h1>Cast Your Vote</h1>
        {electionName && <p className="election-name">{electionName}</p>}

        {error && <div className="error-message">{error}</div>}

        {candidates.length > 0 ? (
          <form onSubmit={handleSubmit} className="vote-form">
            <div className="form-group">
              <label htmlFor="secretKey">Secret Key</label>
              <input
                type="password"
                id="secretKey"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Enter your secret key"
                required
                className="secret-key-input"
              />
              <small>Enter the secret key you received during registration</small>
            </div>

            <div className="form-group">
              <label>Select Candidate</label>
              <div className="candidates-list">
                {candidates.map((candidate) => (
                  <label key={candidate.id} className="candidate-option">
                    <input
                      type="radio"
                      name="candidate"
                      value={candidate.id}
                      checked={selectedCandidate === candidate.id}
                      onChange={(e) => setSelectedCandidate(e.target.value)}
                    />
                    <span className="candidate-name">{candidate.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="warning-box">
              <p>⚠️ <strong>Warning:</strong> Once you submit, your vote cannot be changed.</p>
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Casting Vote...' : 'Cast Vote'}
            </button>
          </form>
        ) : (
          <div className="no-election">
            <p>No active election found. Please check back later.</p>
            <button onClick={fetchElectionStatus} className="btn-refresh">
              Refresh
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vote;

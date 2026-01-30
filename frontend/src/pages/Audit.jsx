import { useState, useEffect } from 'react';
import { getAuditInfo } from '../api/api';
import './Audit.css';

const Audit = () => {
  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuditData();
    // Refresh every 5 seconds
    const interval = setInterval(fetchAuditData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchAuditData = async () => {
    try {
      const data = await getAuditInfo();
      setAuditData(data);
      setError('');
    } catch (err) {
      setError('Failed to load audit data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="audit-page">
        <div className="audit-container">
          <p>Loading audit data...</p>
        </div>
      </div>
    );
  }

  if (error && !auditData) {
    return (
      <div className="audit-page">
        <div className="audit-container">
          <div className="error-message">{error}</div>
          <button onClick={fetchAuditData} className="btn-refresh">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="audit-page">
      <div className="audit-container">
        <h1>Public Audit Dashboard</h1>
        <p className="description">
          Transparent election results and verification data. Anyone can verify the integrity of the election.
        </p>

        {auditData && (
          <>
            <div className="election-info">
              <h2>{auditData.election_name || 'No Active Election'}</h2>
              {auditData.election_id && (
                <p className="election-id">Election ID: <code>{auditData.election_id}</code></p>
              )}
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Votes</div>
                <div className="stat-value">{auditData.total_votes || 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Candidates</div>
                <div className="stat-value">{auditData.candidates?.length || 0}</div>
              </div>
            </div>

            {auditData.merkle_root && auditData.merkle_root !== 'No election active yet.' && (
              <div className="merkle-section">
                <h3>Merkle Root</h3>
                <div className="merkle-root-display">
                  <code>{auditData.merkle_root}</code>
                </div>
                <p className="merkle-explanation">
                  The Merkle root is a cryptographic hash of all votes. Any change to a vote 
                  would result in a different root, ensuring election integrity.
                </p>
              </div>
            )}

            {auditData.candidates && auditData.candidates.length > 0 && (
              <div className="candidates-section">
                <h3>Candidates</h3>
                <div className="candidates-list">
                  {auditData.candidates.map((candidate) => (
                    <div key={candidate.id} className="candidate-card">
                      <div className="candidate-name">{candidate.name}</div>
                      <div className="candidate-id">ID: {candidate.id}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {auditData.vote_distribution && Object.keys(auditData.vote_distribution).length > 0 && (
              <div className="results-section">
                <h3>Vote Distribution</h3>
                <div className="results-list">
                  {Object.entries(auditData.vote_distribution).map(([candidateId, data]) => (
                    <div key={candidateId} className="result-item">
                      <div className="result-header">
                        <span className="result-candidate">{data.name || candidateId}</span>
                        <span className="result-count">{data.votes} votes</span>
                      </div>
                      {auditData.total_votes > 0 && (
                        <div className="result-bar">
                          <div
                            className="result-bar-fill"
                            style={{
                              width: `${(data.votes / auditData.total_votes) * 100}%`,
                            }}
                          ></div>
                        </div>
                      )}
                      {auditData.total_votes > 0 && (
                        <div className="result-percentage">
                          {((data.votes / auditData.total_votes) * 100).toFixed(1)}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="audit-info">
              <h3>About This Audit</h3>
              <ul>
                <li>All votes are cryptographically verified using Merkle trees</li>
                <li>Voter anonymity is preserved - no identity is linked to votes</li>
                <li>Double voting is prevented using cryptographic nullifiers</li>
                <li>Anyone can verify the election integrity using the Merkle root</li>
              </ul>
            </div>

            <button onClick={fetchAuditData} className="btn-refresh">
              Refresh Data
            </button>
          </>
        )}

        {(!auditData || auditData.total_votes === 0) && (
          <div className="no-data">
            <p>No election data available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Audit;

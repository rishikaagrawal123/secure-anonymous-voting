import { useState, useEffect } from 'react';
import { createElection, resetElection, getElectionStatus } from '../api/api';
import './Admin.css';

const Admin = () => {
  const [electionId, setElectionId] = useState('');
  const [electionName, setElectionName] = useState('');
  const [candidates, setCandidates] = useState([{ id: '', name: '' }]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentElection, setCurrentElection] = useState(null);

  useEffect(() => {
    fetchElectionStatus();
  }, []);

  const fetchElectionStatus = async () => {
    try {
      const status = await getElectionStatus();
      setCurrentElection(status);
    } catch (err) {
      console.error('Failed to fetch election status:', err);
    }
  };

  const handleAddCandidate = () => {
    setCandidates([...candidates, { id: '', name: '' }]);
  };

  const handleCandidateChange = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  const handleRemoveCandidate = (index) => {
    if (candidates.length > 1) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  };

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate
    if (!electionId.trim() || !electionName.trim()) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (candidates.some(c => !c.id.trim() || !c.name.trim())) {
      setError('Please fill in all candidate fields.');
      setLoading(false);
      return;
    }

    if (!startTime || !endTime) {
      setError('Please set start and end times.');
      setLoading(false);
      return;
    }

    try {
      const response = await createElection({
        election_id: electionId,
        election_name: electionName,
        candidates: candidates.map(c => ({ id: c.id, name: c.name })),
        start_time: startTime,
        end_time: endTime,
      });

      setSuccess(response.message || 'Election created successfully!');
      setElectionId('');
      setElectionName('');
      setCandidates([{ id: '', name: '' }]);
      setStartTime('');
      setEndTime('');
      fetchElectionStatus();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create election.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetElection = async () => {
    if (!window.confirm('Are you sure you want to reset the current election? This will clear all votes.')) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await resetElection();
      setSuccess(response.message || 'Election reset successfully!');
      fetchElectionStatus();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reset election.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1>Admin Panel</h1>
        <p className="description">Create and manage elections</p>

        {currentElection && currentElection.active && (
          <div className="current-election">
            <h2>Current Election</h2>
            <div className="election-info">
              <p><strong>Name:</strong> {currentElection.election_name}</p>
              <p><strong>ID:</strong> <code>{currentElection.election_id}</code></p>
              <p><strong>Status:</strong> <span className="status-active">Active</span></p>
              <p><strong>Candidates:</strong> {currentElection.candidates?.length || 0}</p>
            </div>
            <button onClick={handleResetElection} className="btn-reset" disabled={loading}>
              Reset Election
            </button>
          </div>
        )}

        <div className="admin-form-container">
          <h2>Create New Election</h2>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleCreateElection} className="admin-form">
            <div className="form-group">
              <label htmlFor="electionId">Election ID *</label>
              <input
                type="text"
                id="electionId"
                value={electionId}
                onChange={(e) => setElectionId(e.target.value)}
                placeholder="e.g., election_2024_presidential"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="electionName">Election Name *</label>
              <input
                type="text"
                id="electionName"
                value={electionName}
                onChange={(e) => setElectionName(e.target.value)}
                placeholder="e.g., 2024 Presidential Election"
                required
              />
            </div>

            <div className="form-group">
              <label>Candidates *</label>
              {candidates.map((candidate, index) => (
                <div key={index} className="candidate-input-group">
                  <input
                    type="text"
                    placeholder="Candidate ID"
                    value={candidate.id}
                    onChange={(e) => handleCandidateChange(index, 'id', e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Candidate Name"
                    value={candidate.name}
                    onChange={(e) => handleCandidateChange(index, 'name', e.target.value)}
                    required
                  />
                  {candidates.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCandidate(index)}
                      className="btn-remove"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddCandidate}
                className="btn-add-candidate"
              >
                + Add Candidate
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="startTime">Start Time *</label>
              <input
                type="datetime-local"
                id="startTime"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">End Time *</label>
              <input
                type="datetime-local"
                id="endTime"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Election'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Admin;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/api';
import './Login.css';

const Login = () => {
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [biometricHash, setBiometricHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await login(aadhaarNumber, biometricHash);
      
      if (!response.eligible) {
        setError(response.message || 'You are not eligible to vote.');
        return;
      }

      if (!response.election_id) {
        setMessage(response.message || 'No active election at this time.');
        return;
      }

      // Eligible and election active - redirect to vote
      setMessage('Login successful! Redirecting to voting page...');
      setTimeout(() => {
        navigate('/vote', { 
          state: { 
            electionId: response.election_id,
            electionName: response.election_name 
          } 
        });
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Voter Login</h1>
        <p className="description">
          Verify your eligibility to vote. Your identity will not be linked to your vote.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="aadhaar">Aadhaar Number</label>
            <input
              type="text"
              id="aadhaar"
              value={aadhaarNumber}
              onChange={(e) => setAadhaarNumber(e.target.value)}
              placeholder="Enter 12-digit Aadhaar number"
              required
              maxLength={12}
              pattern="[0-9]{12}"
            />
          </div>

          <div className="form-group">
            <label htmlFor="biometric">Biometric Hash</label>
            <input
              type="text"
              id="biometric"
              value={biometricHash}
              onChange={(e) => setBiometricHash(e.target.value)}
              placeholder="Enter biometric hash"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Verifying...' : 'Login'}
          </button>
        </form>

        <div className="info-box">
          <p>ℹ️ <strong>Note:</strong> This login only verifies your eligibility. 
          Your vote remains completely anonymous.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;

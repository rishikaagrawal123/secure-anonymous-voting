import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/api';
import './Register.css';

const Register = () => {
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [biometricHash, setBiometricHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    setSecretKey('');

    try {
      const response = await register(aadhaarNumber, biometricHash);
      setSecretKey(response.secret_key);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <h1>Voter Registration</h1>
        <p className="description">
          Register to vote by verifying your Aadhaar number and biometric data.
          You will receive a secret key that you must save securely.
        </p>

        {!success ? (
          <form onSubmit={handleSubmit} className="register-form">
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
              <small>Example: 123456789012</small>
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
              <small>Example: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6</small>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
        ) : (
          <div className="success-container">
            <div className="success-icon">✅</div>
            <h2>Registration Successful!</h2>
            <div className="warning-box">
              <p className="warning-text">
                ⚠️ <strong>IMPORTANT:</strong> Save this secret key immediately. 
                It will NOT be shown again. If you lose it, you cannot vote.
              </p>
            </div>
            <div className="secret-key-container">
              <label>Your Secret Key:</label>
              <div className="secret-key-display">
                <code>{secretKey}</code>
                <button
                  className="btn-copy"
                  onClick={() => {
                    navigator.clipboard.writeText(secretKey);
                    alert('Secret key copied to clipboard!');
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
            <div className="action-buttons">
              <button
                className="btn-primary"
                onClick={() => {
                  setSuccess(false);
                  setSecretKey('');
                  setAadhaarNumber('');
                  setBiometricHash('');
                }}
              >
                Register Another
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate('/login')}
              >
                Proceed to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;

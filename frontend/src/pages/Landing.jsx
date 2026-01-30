import { Link } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing">
      <div className="landing-container">
        <h1>Secure Anonymous Voting System</h1>
        <p className="subtitle">Privacy-preserving e-voting with cryptographic guarantees</p>

        <div className="features">
          <h2>Key Features</h2>
          <ul className="feature-list">
            <li>✅ <strong>One Person, One Vote:</strong> Cryptographic nullifiers prevent double voting</li>
            <li>🔒 <strong>Complete Anonymity:</strong> Your identity is never linked to your vote</li>
            <li>🌳 <strong>Public Auditability:</strong> Merkle tree enables transparent verification</li>
            <li>🛡️ <strong>Anti-Coercion:</strong> Generate fake receipts to protect against coercion</li>
            <li>🔐 <strong>No Blockchain:</strong> Simple, efficient, and hackathon-friendly</li>
          </ul>
        </div>

        <div className="how-it-works">
          <h2>How It Works</h2>
          <ol className="steps-list">
            <li><strong>Register:</strong> Verify your Aadhaar and biometric to get a secret key</li>
            <li><strong>Login:</strong> Verify eligibility without revealing your identity</li>
            <li><strong>Vote:</strong> Use your secret key to cast an anonymous vote</li>
            <li><strong>Verify:</strong> Check your receipt and verify it in the public audit</li>
          </ol>
        </div>

        <div className="cta-buttons">
          <Link to="/register" className="btn btn-primary">Register to Vote</Link>
          <Link to="/login" className="btn btn-secondary">Login</Link>
          <Link to="/vote" className="btn btn-secondary">Vote</Link>
          <Link to="/audit" className="btn btn-outline">Public Audit</Link>
        </div>

        <div className="security-note">
          <p>⚠️ <strong>Important:</strong> Save your secret key securely. It will only be shown once during registration.</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;

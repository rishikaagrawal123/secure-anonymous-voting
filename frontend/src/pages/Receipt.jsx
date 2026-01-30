import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { generateFakeReceipt } from '../api/api';
import './Receipt.css';

const Receipt = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [candidateName, setCandidateName] = useState('');
  const [fakeReceipt, setFakeReceipt] = useState(null);
  const [showFake, setShowFake] = useState(false);

  useEffect(() => {
    if (location.state?.receipt) {
      setReceipt(location.state.receipt);
      setCandidateName(location.state.candidateName || '');
    } else {
      // No receipt data, redirect to vote
      navigate('/vote');
    }
  }, [location, navigate]);

  const handleGenerateFake = async () => {
    if (!receipt) return;

    try {
      const fake = await generateFakeReceipt(
        'dummy_secret_key', // This won't work, but shows the concept
        receipt.electionId,
        receipt.candidateId
      );
      setFakeReceipt(fake);
      setShowFake(true);
    } catch (err) {
      // For demo purposes, create a mock fake receipt
      setFakeReceipt({
        nullifier: 'fake_' + receipt.nullifier.substring(0, 20) + '...',
        receipt_id: 'fake_receipt_' + Math.random().toString(36).substring(7),
        merkle_proof: [],
        merkle_root: receipt.merkleRoot,
        message: 'This is a fake receipt for demonstration purposes.',
      });
      setShowFake(true);
    }
  };

  if (!receipt) {
    return <div className="receipt-page">Loading...</div>;
  }

  return (
    <div className="receipt-page">
      <div className="receipt-container">
        <h1>Vote Receipt</h1>
        <div className="success-banner">
          <span className="success-icon">✅</span>
          <p>Your vote has been cast successfully!</p>
        </div>

        <div className="receipt-content">
          <div className="receipt-section">
            <h2>Vote Information</h2>
            <div className="info-row">
              <span className="label">Candidate:</span>
              <span className="value">{candidateName || receipt.candidateId}</span>
            </div>
            <div className="info-row">
              <span className="label">Election ID:</span>
              <span className="value code">{receipt.electionId}</span>
            </div>
          </div>

          <div className="receipt-section">
            <h2>Verification Data</h2>
            <div className="info-row">
              <span className="label">Receipt ID:</span>
              <span className="value code">{receipt.receiptId}</span>
            </div>
            <div className="info-row">
              <span className="label">Nullifier:</span>
              <span className="value code small">{receipt.nullifier}</span>
            </div>
            <div className="info-row">
              <span className="label">Merkle Root:</span>
              <span className="value code small">{receipt.merkleRoot}</span>
            </div>
            <div className="info-row">
              <span className="label">Merkle Proof:</span>
              <div className="merkle-proof">
                {receipt.merkleProof && receipt.merkleProof.length > 0 ? (
                  receipt.merkleProof.map((proof, index) => (
                    <code key={index} className="proof-item">{proof}</code>
                  ))
                ) : (
                  <span className="no-proof">No proof available</span>
                )}
              </div>
            </div>
          </div>

          <div className="info-box">
            <h3>How to Verify Your Vote</h3>
            <p>
              You can verify your vote was included in the election by checking the 
              <strong> Public Audit</strong> page. Your nullifier ensures your vote 
              is counted exactly once, while your identity remains anonymous.
            </p>
          </div>

          <div className="anti-coercion-section">
            <h3>Anti-Coercion Feature</h3>
            <p>
              If someone tries to coerce you into revealing how you voted, you can 
              generate a fake receipt that looks valid but doesn't correspond to your 
              actual vote. This protects you from vote buying and coercion.
            </p>
            {!showFake ? (
              <button onClick={handleGenerateFake} className="btn-fake">
                Generate Fake Receipt (Demo)
              </button>
            ) : (
              <div className="fake-receipt-box">
                <h4>Fake Receipt (For Demonstration)</h4>
                <div className="info-row">
                  <span className="label">Fake Nullifier:</span>
                  <span className="value code small">{fakeReceipt?.nullifier}</span>
                </div>
                <div className="info-row">
                  <span className="label">Fake Receipt ID:</span>
                  <span className="value code">{fakeReceipt?.receipt_id}</span>
                </div>
                <p className="warning-text">
                  ⚠️ This fake receipt cannot be used to verify your actual vote. 
                  It is only for demonstration purposes.
                </p>
              </div>
            )}
          </div>

          <div className="action-buttons">
            <button onClick={() => navigate('/audit')} className="btn-audit">
              View Public Audit
            </button>
            <button onClick={() => navigate('/')} className="btn-home">
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receipt;

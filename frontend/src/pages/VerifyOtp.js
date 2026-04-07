import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { verifyOtp } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";

const VerifyOtp = () => {
  const { patientId } = useParams();
  const { hospital }  = useAuth();
  const navigate      = useNavigate();

  const [otp,     setOtp]     = useState("");
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await verifyOtp({ patientId, hospitalId: hospital.id, otp });
      setSuccess("✅ Access approved! Redirecting to patient records...");
      setTimeout(() => navigate(`/patient/${patientId}`), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Back</button>
        <h2 style={styles.title}>🔑 Enter OTP</h2>
        <p style={styles.sub}>
          Ask the patient to check their phone or email and share the OTP with you.
          Enter it below to gain access to their records.
        </p>

        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>6-Digit OTP</label>
          <input
            style={styles.otpInput}
            type="text"
            inputMode="numeric"
            placeholder="• • • • • •"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            maxLength={6}
            required
          />
          <p style={styles.hint}>OTP expires in 5 minutes from the time of request.</p>
          <button style={styles.btn} disabled={loading || otp.length < 6 || !!success}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  wrapper:   { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh", padding: "24px" },
  card:      { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "420px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  back:      { background: "none", border: "none", color: "#1a73e8", cursor: "pointer", padding: "0 0 16px", fontSize: "0.9rem" },
  title:     { margin: "0 0 8px", fontSize: "1.4rem", color: "#1a1a2e" },
  sub:       { margin: "0 0 24px", color: "#666", fontSize: "0.9rem", lineHeight: 1.5 },
  label:     { display: "block", marginBottom: "10px", fontWeight: 600, fontSize: "0.9rem", color: "#444" },
  otpInput:  { width: "100%", padding: "16px", borderRadius: "8px", border: "2px solid #ddd", fontSize: "1.8rem", letterSpacing: "0.5em", textAlign: "center", boxSizing: "border-box", marginBottom: "8px", fontFamily: "monospace" },
  hint:      { fontSize: "0.82rem", color: "#999", margin: "0 0 20px" },
  btn:       { width: "100%", padding: "12px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
};

export default VerifyOtp;

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { requestAccess } from "../services/api";
import Alert from "../components/Alert";

const RequestAccess = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [otpMethod, setOtpMethod] = useState("phone");
  const [error,     setError]     = useState("");
  const [success,   setSuccess]   = useState("");
  const [loading,   setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      await requestAccess({ patientId, otpMethod });
      setSuccess(`OTP sent to patient's ${otpMethod}. Share the OTP entry link with the patient.`);
      // Navigate to OTP verify page after short delay
      setTimeout(() => navigate(`/verify-otp/${patientId}`), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Back</button>
        <h2 style={styles.title}>🔐 Request Patient Access</h2>
        <p style={styles.sub}>
          An OTP will be sent to the patient via the selected method.
          The patient must enter it to grant you access.
        </p>

        <div style={styles.idBox}>
          <span style={styles.idLabel}>Patient ID</span>
          <code style={styles.idCode}>{patientId}</code>
        </div>

        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Select OTP Delivery Method</label>
          <div style={styles.methodRow}>
            {[
              { value: "phone", icon: "📱", label: "Phone (SMS)" },
              { value: "email", icon: "📧", label: "Email" },
            ].map((m) => (
              <div key={m.value}
                onClick={() => setOtpMethod(m.value)}
                style={{
                  ...styles.methodCard,
                  ...(otpMethod === m.value ? styles.methodActive : {}),
                }}>
                <span style={styles.methodIcon}>{m.icon}</span>
                <span style={styles.methodLabel}>{m.label}</span>
                {otpMethod === m.value && <span style={styles.tick}>✓</span>}
              </div>
            ))}
          </div>

          <button style={styles.btn} disabled={loading || !!success}>
            {loading ? "Sending OTP..." : "Send OTP to Patient"}
          </button>
        </form>

        {success && (
          <button style={styles.verifyBtn} onClick={() => navigate(`/verify-otp/${patientId}`)}>
            Proceed to OTP Verification →
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  wrapper:      { display: "flex", justifyContent: "center", padding: "40px 24px" },
  card:         { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "480px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  back:         { background: "none", border: "none", color: "#1a73e8", cursor: "pointer", padding: "0 0 16px", fontSize: "0.9rem" },
  title:        { margin: "0 0 8px", fontSize: "1.4rem", color: "#1a1a2e" },
  sub:          { margin: "0 0 24px", color: "#666", fontSize: "0.9rem", lineHeight: 1.5 },
  idBox:        { background: "#f5f5f5", borderRadius: "8px", padding: "12px 16px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px" },
  idLabel:      { fontSize: "0.8rem", color: "#888", fontWeight: 600 },
  idCode:       { fontFamily: "monospace", fontSize: "0.85rem", color: "#333", wordBreak: "break-all" },
  label:        { display: "block", marginBottom: "12px", fontWeight: 600, fontSize: "0.9rem", color: "#444" },
  methodRow:    { display: "flex", gap: "12px", marginBottom: "24px" },
  methodCard:   { flex: 1, border: "2px solid #e0e0e0", borderRadius: "10px", padding: "16px", textAlign: "center", cursor: "pointer", position: "relative", transition: "all 0.15s" },
  methodActive: { borderColor: "#1a73e8", background: "#e8f0fe" },
  methodIcon:   { display: "block", fontSize: "1.6rem", marginBottom: "6px" },
  methodLabel:  { fontSize: "0.88rem", fontWeight: 600, color: "#333" },
  tick:         { position: "absolute", top: "8px", right: "10px", color: "#1a73e8", fontWeight: 700 },
  btn:          { width: "100%", padding: "12px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
  verifyBtn:    { width: "100%", marginTop: "12px", padding: "12px", background: "#4caf50", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
};

export default RequestAccess;

import { useState } from "react";
import { emergencyAccess } from "../services/api";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

const EmergencyAccess = () => {
  const [patientId, setPatientId] = useState("");
  const [data,      setData]      = useState(null);
  const [error,     setError]     = useState("");
  const [loading,   setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setData(null);
    setLoading(true);
    try {
      const res = await emergencyAccess(patientId.trim());
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Patient not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.alertBanner}>🚨 Emergency Mode — No Authentication Required</div>
        <h2 style={styles.title}>Emergency Patient Lookup</h2>
        <p style={styles.sub}>
          Instantly access critical patient information in emergencies.
          Only blood group, allergies, and conditions are shown.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Patient ID</label>
          <input
            style={styles.input} placeholder="Enter Patient ID"
            value={patientId} onChange={(e) => setPatientId(e.target.value)} required
          />
          <button style={styles.btn} disabled={loading}>
            {loading ? "Looking up..." : "🔍 Get Emergency Info"}
          </button>
        </form>

        {loading && <Spinner text="Fetching critical data..." />}
        <Alert type="error" message={error} />

        {data && (
          <div style={styles.result}>
            <h3 style={styles.resultName}>{data.name}</h3>
            <div style={styles.criticalGrid}>
              <CriticalField icon="🩸" label="Blood Group" value={data.bloodGroup} highlight />
              <CriticalField icon="⚠️" label="Allergies"
                value={data.allergies?.length > 0 ? data.allergies.join(", ") : "None"} />
              <CriticalField icon="🦠" label="Existing Conditions"
                value={data.diseases?.length > 0 ? data.diseases.join(", ") : "None"} />
            </div>
            <p style={styles.disclaimer}>
              ⚠️ This data is for emergency medical use only. Full records require OTP-based access.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const CriticalField = ({ icon, label, value, highlight }) => (
  <div style={{ ...styles.field, ...(highlight ? styles.fieldHighlight : {}) }}>
    <span style={styles.fieldIcon}>{icon}</span>
    <div>
      <p style={styles.fieldLabel}>{label}</p>
      <p style={styles.fieldValue}>{value}</p>
    </div>
  </div>
);

const styles = {
  wrapper:        { display: "flex", justifyContent: "center", padding: "40px 24px" },
  card:           { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "500px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  alertBanner:    { background: "#ffebee", color: "#c62828", border: "1px solid #ef9a9a", borderRadius: "8px", padding: "10px 16px", marginBottom: "20px", fontWeight: 600, fontSize: "0.9rem", textAlign: "center" },
  title:          { margin: "0 0 8px", fontSize: "1.4rem", color: "#1a1a2e" },
  sub:            { margin: "0 0 24px", color: "#666", fontSize: "0.9rem", lineHeight: 1.5 },
  label:          { display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "0.88rem", color: "#444" },
  input:          { width: "100%", padding: "10px 12px", borderRadius: "7px", border: "1px solid #ddd", fontSize: "0.95rem", boxSizing: "border-box", marginBottom: "14px" },
  btn:            { width: "100%", padding: "12px", background: "#e53935", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
  result:         { marginTop: "24px", borderTop: "1px solid #eee", paddingTop: "20px" },
  resultName:     { margin: "0 0 16px", fontSize: "1.2rem", color: "#1a1a2e" },
  criticalGrid:   { display: "flex", flexDirection: "column", gap: "12px" },
  field:          { display: "flex", gap: "14px", alignItems: "flex-start", background: "#f9f9f9", borderRadius: "8px", padding: "14px 16px" },
  fieldHighlight: { background: "#ffebee", border: "1px solid #ef9a9a" },
  fieldIcon:      { fontSize: "1.4rem", flexShrink: 0 },
  fieldLabel:     { margin: "0 0 2px", fontSize: "0.78rem", color: "#999", fontWeight: 600, textTransform: "uppercase" },
  fieldValue:     { margin: 0, fontSize: "1rem", fontWeight: 700, color: "#1a1a2e" },
  disclaimer:     { marginTop: "16px", fontSize: "0.82rem", color: "#999", borderTop: "1px dashed #ddd", paddingTop: "12px" },
};

export default EmergencyAccess;

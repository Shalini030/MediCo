import { useState } from "react";
import { Link } from "react-router-dom";
import { registerPatient } from "../services/api";
import Alert from "../components/Alert";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const PatientRegister = () => {
  const [form, setForm] = useState({
    name: "", age: "", phone: "", email: "",
    bloodGroup: "", diseases: "", allergies: "",
  });
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [patientId, setPatientId] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      // Convert comma-separated strings → arrays
      const payload = {
        ...form,
        age:      Number(form.age),
        diseases: form.diseases ? form.diseases.split(",").map((s) => s.trim()).filter(Boolean) : [],
        allergies: form.allergies ? form.allergies.split(",").map((s) => s.trim()).filter(Boolean) : [],
      };
      const res = await registerPatient(payload);
      setPatientId(res.data.data.id);
      setSuccess("Patient registered successfully!");
      setForm({ name: "", age: "", phone: "", email: "", bloodGroup: "", diseases: "", allergies: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>🧑‍⚕️ Patient Registration</h2>
        <p style={styles.sub}>Create your health profile</p>

        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        {patientId && (
          <div style={styles.idBox}>
            <strong>Your Patient ID:</strong>
            <code style={styles.idCode}>{patientId}</code>
            <p style={styles.idNote}>Save this ID — hospitals will use it to look you up.</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Row: Name + Age */}
          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Full Name *</label>
              <input style={styles.input} name="name" placeholder="Riya Sharma" value={form.name} onChange={handleChange} required />
            </div>
            <div style={{ ...styles.col, maxWidth: "110px" }}>
              <label style={styles.label}>Age *</label>
              <input style={styles.input} name="age" type="number" placeholder="28" value={form.age} onChange={handleChange} required min={0} max={150} />
            </div>
          </div>

          {/* Row: Phone + Blood Group */}
          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Phone * (10 digits)</label>
              <input style={styles.input} name="phone" placeholder="9876543210" value={form.phone} onChange={handleChange} required pattern="\d{10}" />
            </div>
            <div style={styles.col}>
              <label style={styles.label}>Blood Group *</label>
              <select style={styles.input} name="bloodGroup" value={form.bloodGroup} onChange={handleChange} required>
                <option value="">Select</option>
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
          </div>

          <label style={styles.label}>Email (optional)</label>
          <input style={styles.input} name="email" type="email" placeholder="riya@gmail.com" value={form.email} onChange={handleChange} />

          <label style={styles.label}>Existing Diseases (comma-separated)</label>
          <input style={styles.input} name="diseases" placeholder="Diabetes, Hypertension" value={form.diseases} onChange={handleChange} />

          <label style={styles.label}>Allergies (comma-separated)</label>
          <input style={styles.input} name="allergies" placeholder="Penicillin, Dust" value={form.allergies} onChange={handleChange} />

          <button style={styles.btn} disabled={loading}>
            {loading ? "Registering..." : "Register Patient"}
          </button>
        </form>

        <p style={styles.footer}>
          Are you a hospital? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  wrapper:  { display: "flex", justifyContent: "center", padding: "40px 24px" },
  card:     { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "560px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  title:    { margin: "0 0 4px", fontSize: "1.5rem", color: "#1a1a2e" },
  sub:      { margin: "0 0 24px", color: "#777", fontSize: "0.9rem" },
  row:      { display: "flex", gap: "12px" },
  col:      { flex: 1 },
  label:    { display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "0.88rem", color: "#444" },
  input:    { width: "100%", padding: "10px 12px", borderRadius: "7px", border: "1px solid #ddd", marginBottom: "16px", fontSize: "0.95rem", boxSizing: "border-box" },
  btn:      { width: "100%", padding: "12px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer", marginTop: "4px" },
  idBox:    { background: "#e8f5e9", border: "1px solid #4caf50", borderRadius: "8px", padding: "16px", marginBottom: "20px" },
  idCode:   { display: "block", fontFamily: "monospace", fontSize: "0.85rem", wordBreak: "break-all", margin: "8px 0", color: "#2e7d32" },
  idNote:   { margin: "8px 0 0", fontSize: "0.82rem", color: "#555" },
  footer:   { textAlign: "center", marginTop: "20px", fontSize: "0.9rem", color: "#666" },
};

export default PatientRegister;

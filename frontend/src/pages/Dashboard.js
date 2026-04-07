import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchPatient } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

const Dashboard = () => {
  const { hospital, logout } = useAuth();
  const navigate = useNavigate();

  const [searchType,   setSearchType]   = useState("phone"); // "phone" | "id"
  const [searchValue,  setSearchValue]  = useState("");
  const [result,       setResult]       = useState(null);
  const [error,        setError]        = useState("");
  const [loading,      setLoading]      = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchValue.trim()) return;
    setError(""); setResult(null);
    setLoading(true);
    try {
      const params = searchType === "phone"
        ? { phone: searchValue.trim() }
        : { patientId: searchValue.trim() };
      const res = await searchPatient(params);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Patient not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>🏥 Hospital Dashboard</h2>
          <p style={styles.sub}>Welcome, <strong>{hospital?.name}</strong></p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      {/* Quick Actions */}
      <div style={styles.actions}>
        {[
          { label: "🚨 Emergency Access", path: "/emergency",    color: "#e53935" },
          { label: "📤 Upload Report",    path: "/upload-report", color: "#1a73e8" },
        ].map((a) => (
          <button key={a.path} onClick={() => navigate(a.path)}
            style={{ ...styles.actionBtn, background: a.color }}>
            {a.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>🔍 Search Patient</h3>
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.toggleRow}>
            {["phone", "id"].map((t) => (
              <button key={t} type="button"
                onClick={() => { setSearchType(t); setSearchValue(""); setResult(null); setError(""); }}
                style={{ ...styles.toggleBtn, ...(searchType === t ? styles.toggleActive : {}) }}>
                {t === "phone" ? "📱 By Phone" : "🆔 By Patient ID"}
              </button>
            ))}
          </div>
          <div style={styles.inputRow}>
            <input
              style={styles.input}
              placeholder={searchType === "phone" ? "Enter 10-digit phone number" : "Enter Patient ID"}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              required
            />
            <button style={styles.searchBtn} disabled={loading}>
              {loading ? "..." : "Search"}
            </button>
          </div>
        </form>

        {loading && <Spinner text="Searching..." />}
        <Alert type="error" message={error} />

        {/* Search Result */}
        {result && (
          <div style={styles.result}>
            <div style={styles.resultHeader}>
              <span style={{
                ...styles.badge,
                background: result.accessStatus === "approved" ? "#e8f5e9" : "#fff3e0",
                color:      result.accessStatus === "approved" ? "#2e7d32" : "#e65100",
                border:     `1px solid ${result.accessStatus === "approved" ? "#4caf50" : "#ff9800"}`,
              }}>
                {result.accessStatus === "approved" ? "✅ Access Approved" : "⏳ Access Pending"}
              </span>
            </div>

            <div style={styles.patientInfo}>
              <p><strong>Name:</strong> {result.data.name}</p>
              <p><strong>Age:</strong> {result.data.age}</p>
              <p><strong>Blood Group:</strong> {result.data.bloodGroup}</p>
              <p><strong>Phone:</strong> {result.data.phone}</p>
            </div>

            <div style={styles.resultActions}>
              {result.accessStatus === "approved" ? (
                <button style={styles.btnGreen}
                  onClick={() => navigate(`/patient/${result.data._id || result.data.id}`)}>
                  📋 View Full Records
                </button>
              ) : (
                <button style={styles.btnOrange}
                  onClick={() => navigate(`/request-access/${result.data._id || result.data.id}`)}>
                  🔐 Request Access
                </button>
              )}
            </div>

            {result.message && (
              <Alert type="info" message={result.message} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  wrapper:       { maxWidth: "720px", margin: "0 auto", padding: "32px 24px" },
  header:        { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" },
  title:         { margin: "0 0 4px", fontSize: "1.5rem", color: "#1a1a2e" },
  sub:           { margin: 0, color: "#666", fontSize: "0.9rem" },
  logoutBtn:     { background: "#fff", border: "1px solid #ddd", padding: "8px 16px", borderRadius: "7px", cursor: "pointer", fontSize: "0.9rem" },
  actions:       { display: "flex", gap: "12px", marginBottom: "24px" },
  actionBtn:     { color: "#fff", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" },
  card:          { background: "#fff", borderRadius: "12px", padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
  cardTitle:     { margin: "0 0 20px", fontSize: "1.1rem", color: "#1a1a2e" },
  searchForm:    { marginBottom: "8px" },
  toggleRow:     { display: "flex", gap: "8px", marginBottom: "14px" },
  toggleBtn:     { padding: "8px 16px", borderRadius: "6px", border: "1px solid #ddd", background: "#f5f5f5", cursor: "pointer", fontSize: "0.88rem" },
  toggleActive:  { background: "#e8f0fe", borderColor: "#1a73e8", color: "#1a73e8", fontWeight: 600 },
  inputRow:      { display: "flex", gap: "10px" },
  input:         { flex: 1, padding: "10px 12px", borderRadius: "7px", border: "1px solid #ddd", fontSize: "0.95rem" },
  searchBtn:     { padding: "10px 20px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600 },
  result:        { marginTop: "20px", borderTop: "1px solid #eee", paddingTop: "20px" },
  resultHeader:  { marginBottom: "12px" },
  badge:         { padding: "5px 12px", borderRadius: "20px", fontSize: "0.85rem", fontWeight: 600 },
  patientInfo:   { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px", fontSize: "0.93rem", color: "#333", marginBottom: "16px" },
  resultActions: { display: "flex", gap: "10px" },
  btnGreen:      { padding: "10px 20px", background: "#4caf50", color: "#fff", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600 },
  btnOrange:     { padding: "10px 20px", background: "#ff9800", color: "#fff", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600 },
};

export default Dashboard;

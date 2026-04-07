import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPatientById } from "../services/api";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

const PatientRecords = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await getPatientById(patientId);
        setPatient(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load patient records.");
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [patientId]);

  if (loading) return <Spinner text="Loading patient records..." />;

  return (
    <div style={styles.wrapper}>
      <button onClick={() => navigate("/dashboard")} style={styles.back}>← Back to Dashboard</button>
      <Alert type="error" message={error} />

      {patient && (
        <>
          {/* Patient Header */}
          <div style={styles.headerCard}>
            <div style={styles.avatar}>{patient.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h2 style={styles.name}>{patient.name}</h2>
              <p style={styles.meta}>Age: {patient.age} &nbsp;|&nbsp; 📱 {patient.phone}</p>
            </div>
            <div style={styles.bloodBadge}>{patient.bloodGroup}</div>
          </div>

          {/* Critical Info */}
          <div style={styles.gridTwo}>
            <InfoCard title="🦠 Existing Diseases" items={patient.diseases} emptyMsg="None recorded" color="#fff3e0" />
            <InfoCard title="⚠️ Allergies"         items={patient.allergies} emptyMsg="None recorded" color="#fce4ec" />
          </div>

          {/* Reports Timeline */}
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>📋 Medical Reports</h3>
              <button style={styles.uploadBtn} onClick={() => navigate("/upload-report")}>
                + Upload Report
              </button>
            </div>

            {patient.reports?.length === 0 ? (
              <div style={styles.empty}>No reports uploaded yet.</div>
            ) : (
              <div style={styles.timeline}>
                {[...patient.reports]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((report, i) => (
                    <ReportCard key={report._id || i} report={report} />
                  ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// ─── Sub-components ───────────────────────────────────────────

const InfoCard = ({ title, items, emptyMsg, color }) => (
  <div style={{ ...styles.infoCard, background: color }}>
    <h4 style={styles.infoTitle}>{title}</h4>
    {items?.length > 0 ? (
      <div style={styles.tagWrap}>
        {items.map((item, i) => (
          <span key={i} style={styles.tag}>{item}</span>
        ))}
      </div>
    ) : (
      <p style={styles.emptyText}>{emptyMsg}</p>
    )}
  </div>
);

const ReportCard = ({ report }) => (
  <div style={styles.reportCard}>
    <div style={styles.reportLeft}>
      <div style={styles.dot} />
      <div style={styles.line} />
    </div>
    <div style={styles.reportBody}>
      <div style={styles.reportHeader}>
        <h4 style={styles.reportTitle}>{report.title}</h4>
        <span style={styles.reportDate}>
          {new Date(report.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </span>
      </div>
      <p style={styles.summary}>{report.summary}</p>
      {report.fileUrl && (
        <a href={report.fileUrl} target="_blank" rel="noreferrer" style={styles.fileLink}>
          📎 View Report File
        </a>
      )}
    </div>
  </div>
);

const styles = {
  wrapper:       { maxWidth: "760px", margin: "0 auto", padding: "32px 24px" },
  back:          { background: "none", border: "none", color: "#1a73e8", cursor: "pointer", fontSize: "0.9rem", padding: "0 0 20px", display: "block" },
  headerCard:    { display: "flex", alignItems: "center", gap: "20px", background: "#fff", borderRadius: "12px", padding: "24px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "20px" },
  avatar:        { width: "56px", height: "56px", borderRadius: "50%", background: "#1a73e8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 700, flexShrink: 0 },
  name:          { margin: "0 0 4px", fontSize: "1.3rem", color: "#1a1a2e" },
  meta:          { margin: 0, color: "#777", fontSize: "0.9rem" },
  bloodBadge:    { marginLeft: "auto", background: "#ffebee", color: "#c62828", fontWeight: 700, fontSize: "1.1rem", padding: "8px 16px", borderRadius: "8px", border: "1px solid #ef9a9a" },
  gridTwo:       { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" },
  infoCard:      { borderRadius: "10px", padding: "18px 20px" },
  infoTitle:     { margin: "0 0 10px", fontSize: "0.95rem", fontWeight: 700, color: "#333" },
  tagWrap:       { display: "flex", flexWrap: "wrap", gap: "8px" },
  tag:           { background: "rgba(0,0,0,0.07)", padding: "4px 10px", borderRadius: "20px", fontSize: "0.83rem", color: "#444" },
  emptyText:     { margin: 0, color: "#999", fontSize: "0.88rem" },
  section:       { background: "#fff", borderRadius: "12px", padding: "24px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
  sectionHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  sectionTitle:  { margin: 0, fontSize: "1.1rem", color: "#1a1a2e" },
  uploadBtn:     { background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", padding: "8px 16px", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600 },
  empty:         { color: "#999", textAlign: "center", padding: "32px 0", fontSize: "0.9rem" },
  timeline:      { display: "flex", flexDirection: "column", gap: "0" },
  reportCard:    { display: "flex", gap: "16px" },
  reportLeft:    { display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 },
  dot:           { width: "12px", height: "12px", borderRadius: "50%", background: "#1a73e8", flexShrink: 0, marginTop: "6px" },
  line:          { width: "2px", flex: 1, background: "#e0e0e0", margin: "4px 0" },
  reportBody:    { flex: 1, paddingBottom: "24px" },
  reportHeader:  { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" },
  reportTitle:   { margin: 0, fontSize: "1rem", fontWeight: 700, color: "#1a1a2e" },
  reportDate:    { fontSize: "0.82rem", color: "#999", flexShrink: 0, marginLeft: "12px" },
  summary:       { margin: "0 0 8px", fontSize: "0.9rem", color: "#555", lineHeight: 1.5 },
  fileLink:      { fontSize: "0.85rem", color: "#1a73e8", textDecoration: "none", fontWeight: 600 },
};

export default PatientRecords;

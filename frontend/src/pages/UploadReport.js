import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadReport } from "../services/api";
import Alert from "../components/Alert";

const UploadReport = () => {
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ patientId: "", title: "" });
  const [file,     setFile]     = useState(null);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setResult(null);
    if (!file) { setError("Please select a file to upload."); return; }
    setLoading(true);

    const formData = new FormData();
    formData.append("report",     file);
    formData.append("patientId",  form.patientId);
    formData.append("title",      form.title);

    try {
      const res = await uploadReport(formData);
      setResult(res.data.data);
      setSuccess("Report uploaded successfully!");
      setForm({ patientId: "", title: "" });
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Back</button>
        <h2 style={styles.title}>📤 Upload Medical Report</h2>
        <p style={styles.sub}>Attach a PDF or image report to a patient's record.</p>

        <Alert type="error"   message={error} />
        <Alert type="success" message={success} />

        {result && (
          <div style={styles.resultBox}>
            <h4 style={styles.resultTitle}>✅ Report Saved</h4>
            <p><strong>Title:</strong> {result.title}</p>
            <p style={styles.summaryLabel}>🤖 AI Summary:</p>
            <p style={styles.summary}>{result.summary}</p>
            <a href={result.fileUrl} target="_blank" rel="noreferrer" style={styles.fileLink}>
              📎 View Uploaded File
            </a>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Patient ID *</label>
          <input
            style={styles.input} name="patientId" placeholder="Patient's MongoDB ID"
            value={form.patientId} onChange={handleChange} required
          />
          <label style={styles.label}>Report Title *</label>
          <input
            style={styles.input} name="title" placeholder="e.g. Blood Test Report, MRI Scan"
            value={form.title} onChange={handleChange} required
          />
          <label style={styles.label}>Report File * (PDF / JPEG / PNG, max 10MB)</label>
          <div style={styles.fileZone} onClick={() => document.getElementById("fileInput").click()}>
            {file ? (
              <p style={styles.fileName}>📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
            ) : (
              <p style={styles.filePlaceholder}>Click to choose file or drag and drop</p>
            )}
          </div>
          <input
            id="fileInput" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"
            style={{ display: "none" }}
            onChange={(e) => setFile(e.target.files[0])}
          />
          <button style={styles.btn} disabled={loading}>
            {loading ? "Uploading..." : "Upload Report"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  wrapper:       { display: "flex", justifyContent: "center", padding: "40px 24px" },
  card:          { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "500px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  back:          { background: "none", border: "none", color: "#1a73e8", cursor: "pointer", padding: "0 0 16px", fontSize: "0.9rem" },
  title:         { margin: "0 0 8px", fontSize: "1.4rem", color: "#1a1a2e" },
  sub:           { margin: "0 0 24px", color: "#666", fontSize: "0.9rem" },
  label:         { display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "0.88rem", color: "#444" },
  input:         { width: "100%", padding: "10px 12px", borderRadius: "7px", border: "1px solid #ddd", fontSize: "0.95rem", boxSizing: "border-box", marginBottom: "16px" },
  fileZone:      { border: "2px dashed #b0c4de", borderRadius: "8px", padding: "24px", textAlign: "center", cursor: "pointer", marginBottom: "20px", background: "#f8fbff" },
  filePlaceholder: { margin: 0, color: "#aaa", fontSize: "0.9rem" },
  fileName:      { margin: 0, color: "#333", fontSize: "0.9rem", fontWeight: 600 },
  btn:           { width: "100%", padding: "12px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
  resultBox:     { background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "8px", padding: "16px 20px", marginBottom: "20px" },
  resultTitle:   { margin: "0 0 10px", fontSize: "1rem", color: "#2e7d32" },
  summaryLabel:  { margin: "8px 0 4px", fontWeight: 600, fontSize: "0.88rem" },
  summary:       { margin: "0 0 10px", fontSize: "0.88rem", color: "#555", lineHeight: 1.5 },
  fileLink:      { fontSize: "0.88rem", color: "#1a73e8", fontWeight: 600 },
};

export default UploadReport;

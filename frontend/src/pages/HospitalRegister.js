import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerHospital } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";

const HospitalRegister = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm]       = useState({ name: "", email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await registerHospital(form);
      login(res.data.token, res.data.hospital);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>🏥 Register Hospital</h2>
        <p style={styles.sub}>Create your hospital account</p>
        <Alert type="error" message={error} />
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Hospital Name</label>
          <input
            style={styles.input} name="name" placeholder="Apollo Hospital"
            value={form.name} onChange={handleChange} required
          />
          <label style={styles.label}>Email</label>
          <input
            style={styles.input} type="email" name="email"
            placeholder="admin@hospital.com" value={form.email}
            onChange={handleChange} required
          />
          <label style={styles.label}>Password</label>
          <input
            style={styles.input} type="password" name="password"
            placeholder="Min. 6 characters" value={form.password}
            onChange={handleChange} required minLength={6}
          />
          <button style={styles.btn} disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        <p style={styles.footer}>
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  wrapper: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh", padding: "24px" },
  card: { background: "#fff", borderRadius: "12px", padding: "40px", width: "100%", maxWidth: "420px", boxShadow: "0 4px 20px rgba(0,0,0,0.09)" },
  title: { margin: "0 0 4px", fontSize: "1.5rem", color: "#1a1a2e" },
  sub: { margin: "0 0 24px", color: "#777", fontSize: "0.9rem" },
  label: { display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "0.88rem", color: "#444" },
  input: { width: "100%", padding: "10px 12px", borderRadius: "7px", border: "1px solid #ddd", marginBottom: "16px", fontSize: "0.95rem", boxSizing: "border-box" },
  btn: { width: "100%", padding: "12px", background: "#1a73e8", color: "#fff", border: "none", borderRadius: "7px", fontWeight: 700, fontSize: "1rem", cursor: "pointer", marginTop: "4px" },
  footer: { textAlign: "center", marginTop: "20px", fontSize: "0.9rem", color: "#666" },
};

export default HospitalRegister;

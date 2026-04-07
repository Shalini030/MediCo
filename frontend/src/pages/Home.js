import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { isLoggedIn } = useAuth();

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.title}>🏥 Smart Centralized Health Record System</h1>
        <p style={styles.subtitle}>
          Securely share patient medical history across hospitals —
          with patient consent, OTP verification, and emergency access.
        </p>
        <div style={styles.btnGroup}>
          {isLoggedIn ? (
            <Link to="/dashboard" style={styles.btnPrimary}>Go to Dashboard →</Link>
          ) : (
            <>
              <Link to="/login"             style={styles.btnPrimary}>Hospital Login</Link>
              <Link to="/hospital-register" style={styles.btnSecondary}>Register Hospital</Link>
              <Link to="/register"          style={styles.btnSecondary}>Register as Patient</Link>
            </>
          )}
        </div>
      </div>

      <div style={styles.cards}>
        {[
          { icon: "🔐", title: "OTP-Based Access",    desc: "Hospitals request access. Patients approve via phone or email OTP." },
          { icon: "📋", title: "Unified Records",      desc: "All reports, diagnoses, and history in one place across hospitals." },
          { icon: "🚨", title: "Emergency Access",     desc: "Critical info (blood group, allergies) accessible instantly in emergencies." },
          { icon: "🤖", title: "AI Report Summaries",  desc: "Uploaded reports get auto-generated summaries for quick review." },
        ].map((card) => (
          <div key={card.title} style={styles.card}>
            <span style={styles.cardIcon}>{card.icon}</span>
            <h3 style={styles.cardTitle}>{card.title}</h3>
            <p style={styles.cardDesc}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 24px" },
  hero: { textAlign: "center", padding: "48px 0 40px" },
  title: { fontSize: "2rem", fontWeight: 700, color: "#1a1a2e", marginBottom: "16px" },
  subtitle: { fontSize: "1.1rem", color: "#555", maxWidth: "620px", margin: "0 auto 32px", lineHeight: 1.6 },
  btnGroup: { display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" },
  btnPrimary: {
    background: "#1a73e8", color: "#fff", padding: "12px 28px",
    borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "0.95rem",
  },
  btnSecondary: {
    background: "#fff", color: "#1a73e8", padding: "12px 28px",
    borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "0.95rem",
    border: "2px solid #1a73e8",
  },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "20px", marginTop: "48px" },
  card: { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", textAlign: "center" },
  cardIcon: { fontSize: "2rem" },
  cardTitle: { fontSize: "1rem", fontWeight: 700, margin: "10px 0 6px", color: "#1a1a2e" },
  cardDesc: { fontSize: "0.88rem", color: "#666", lineHeight: 1.5, margin: 0 },
};

export default Home;

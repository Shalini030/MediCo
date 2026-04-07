import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { isLoggedIn, hospital, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🏥 HealthRecord</Link>
      <div style={styles.links}>
        {isLoggedIn ? (
          <>
            <span style={styles.welcome}>👤 {hospital?.name}</span>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"    style={styles.link}>Hospital Login</Link>
            <Link to="/register" style={styles.link}>Register Patient</Link>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "12px 32px", background: "#1a73e8", color: "#fff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)", position: "sticky", top: 0, zIndex: 100,
  },
  brand: {
    fontSize: "1.2rem", fontWeight: 700, color: "#fff",
    textDecoration: "none", letterSpacing: "0.3px",
  },
  links: { display: "flex", alignItems: "center", gap: "20px" },
  link: { color: "#fff", textDecoration: "none", fontSize: "0.95rem" },
  welcome: { fontSize: "0.9rem", opacity: 0.85 },
  logoutBtn: {
    background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.5)",
    color: "#fff", padding: "6px 14px", borderRadius: "6px",
    cursor: "pointer", fontSize: "0.9rem",
  },
};

export default Navbar;

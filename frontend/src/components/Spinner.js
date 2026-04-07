const Spinner = ({ text = "Loading..." }) => (
  <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
    <div style={{
      width: "36px", height: "36px", border: "4px solid #e0e0e0",
      borderTop: "4px solid #1a73e8", borderRadius: "50%",
      animation: "spin 0.8s linear infinite", margin: "0 auto 12px",
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <p style={{ margin: 0, fontSize: "0.9rem" }}>{text}</p>
  </div>
);

export default Spinner;

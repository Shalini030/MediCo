const Alert = ({ type = "error", message }) => {
  if (!message) return null;

  const colors = {
    error:   { bg: "#fdecea", border: "#f44336", text: "#c62828" },
    success: { bg: "#e8f5e9", border: "#4caf50", text: "#2e7d32" },
    info:    { bg: "#e3f2fd", border: "#2196f3", text: "#1565c0" },
  };

  const c = colors[type] || colors.error;

  return (
    <div style={{
      padding: "10px 16px", borderRadius: "6px", margin: "12px 0",
      background: c.bg, border: `1px solid ${c.border}`, color: c.text,
      fontSize: "0.9rem",
    }}>
      {message}
    </div>
  );
};

export default Alert;

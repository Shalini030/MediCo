import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [hospital, setHospital] = useState(() => {
    try {
      const stored = localStorage.getItem("hospital");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((token, hospitalData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("hospital", JSON.stringify(hospitalData));
    setHospital(hospitalData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("hospital");
    setHospital(null);
  }, []);

  return (
    <AuthContext.Provider value={{ hospital, login, logout, isLoggedIn: !!hospital }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

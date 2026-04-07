import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Layout
import Navbar         from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages — Public
import Home             from "./pages/Home";
import HospitalLogin    from "./pages/HospitalLogin";
import HospitalRegister from "./pages/HospitalRegister";
import PatientRegister  from "./pages/PatientRegister";
import EmergencyAccess  from "./pages/EmergencyAccess";
import VerifyOtp        from "./pages/VerifyOtp";

// Pages — Protected (Hospital JWT required)
import Dashboard     from "./pages/Dashboard";
import RequestAccess from "./pages/RequestAccess";
import PatientRecords from "./pages/PatientRecords";
import UploadReport  from "./pages/UploadReport";

const App = () => (
  <AuthProvider>
    <Router>
      <Navbar />
      <Routes>

        {/* ── Public ──────────────────────────────────────── */}
        <Route path="/"                      element={<Home />} />
        <Route path="/login"                 element={<HospitalLogin />} />
        <Route path="/hospital-register"     element={<HospitalRegister />} />
        <Route path="/register"              element={<PatientRegister />} />
        <Route path="/emergency"             element={<EmergencyAccess />} />
        {/* Patient-facing OTP page — no login needed */}
        <Route path="/verify-otp/:patientId" element={<VerifyOtp />} />

        {/* ── Protected (hospital must be logged in) ──────── */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard"                 element={<Dashboard />} />
          <Route path="/request-access/:patientId" element={<RequestAccess />} />
          <Route path="/patient/:patientId"         element={<PatientRecords />} />
          <Route path="/upload-report"             element={<UploadReport />} />
        </Route>

        {/* ── Catch-all ────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  </AuthProvider>
);

export default App;

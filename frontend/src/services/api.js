import axios from "axios";

// ─── Base axios instance ──────────────────────────────────────
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// ─── Request interceptor: attach JWT if present ───────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 globally ───────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("hospital");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────
export const registerHospital = (data) => API.post("/auth/register", data);
export const loginHospital    = (data) => API.post("/auth/login", data);
export const getMe            = ()     => API.get("/auth/me");

// ─── Patients ─────────────────────────────────────────────────
export const registerPatient  = (data)   => API.post("/patients/register", data);
export const searchPatient    = (params) => API.get("/patients/search", { params });
export const getPatientById   = (id)     => API.get(`/patients/${id}`);

// ─── Access ───────────────────────────────────────────────────
export const requestAccess    = (data)      => API.post("/access/request", data);
export const verifyOtp        = (data)      => API.post("/access/verify", data);
export const checkAccessStatus = (patientId) => API.get(`/access/status/${patientId}`);

// ─── Reports ─────────────────────────────────────────────────
export const uploadReport     = (formData) =>
  API.post("/reports/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getPatientReports = (patientId) => API.get(`/reports/${patientId}`);

// ─── Emergency ────────────────────────────────────────────────
export const emergencyAccess  = (patientId) => API.get(`/emergency/${patientId}`);

export default API;

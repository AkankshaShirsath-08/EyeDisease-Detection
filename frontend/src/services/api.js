
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
  timeout: 120000,
});

// Attach JWT token to authenticated requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eyeinsight_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Registration
export const registerUser = async (userData) => {
  const response = await api.post(
    "/api/v1/auth/register",
    userData
  );

  return response.data;
};

// Login
export const loginUser = async (credentials) => {
  const response = await api.post(
    "/api/v1/auth/login",
    credentials
  );

  return response.data;
};

// Backend Health
export const checkBackendHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

// Grad-CAM Status
export const checkXAIStatus = async () => {
  const response = await api.get("/api/v1/xai/status");
  return response.data;
};

// Upload Retinal Image and Generate Analysis for Selected Patient
export const uploadAnalysis = async (imageFile, patientId) => {
  if (!patientId) {
    throw new Error("Please select a patient before analysis.");
  }

  const formData = new FormData();

  formData.append("file", imageFile);
  formData.append("patient_id", patientId);

  const response = await api.post(
    "/api/v1/analyses/with-gradcam",
    formData
  );

  return response.data;
};

// User Dashboard Summary
export const getDashboardSummary = async () => {
  const response = await api.get(
    "/api/v1/dashboard/summary"
  );

  return response.data;
};

// Update Doctor / Patient Profile
export const updateProfile = async (profileData) => {
  const response = await api.put(
    "/api/v1/auth/update-profile",
    null,
    {
      params: {
        full_name: profileData.full_name,
        email: profileData.email,
      },
    }
  );

  return response.data;
};

export default api;

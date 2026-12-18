
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DoctorLayout from "./components/DoctorLayout";
import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Register from "./pages/Register";

import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import EyeAnalysis from "./pages/EyeAnalysis";
import ScanHistory from "./pages/ScanHistory";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

import DoctorPatients from "./pages/DoctorPatients";
import DoctorPatientDetails from "./pages/DoctorPatientDetails";

// Patient Eye Analysis Layout
function PatientEyeAnalysisPage() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />

      <main style={{ flex: 1, minWidth: 0 }}>
        <EyeAnalysis />
      </main>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>

      {/* PUBLIC ROUTES */}

      <Route
        path="/login"
        element={
          user ? <Navigate to="/" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user ? <Navigate to="/" replace /> : <Register />
        }
      />

      {/* ROLE BASED HOME */}

      <Route
        path="/"
        element={
          user ? (
            <Navigate
              to={
                user.role === "admin"
                  ? "/admin-dashboard"
                  : "/user-dashboard"
              }
              replace
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* PATIENT ROUTES */}

      <Route
        path="/user-dashboard"
        element={
          <ProtectedRoute role="user">
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient-eye-analysis"
        element={
          <ProtectedRoute role="user">
            <PatientEyeAnalysisPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute role="user">
            <ScanHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute role="user">
            <Reports />
          </ProtectedRoute>
        }
      />

      {/* PATIENT MY PROFILE */}

      <Route
        path="/profile"
        element={
          <ProtectedRoute role="user">
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* DOCTOR / ADMIN LAYOUT */}

      <Route
        element={
          <ProtectedRoute role="admin">
            <DoctorLayout />
          </ProtectedRoute>
        }
      >

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/doctor-patients"
          element={<DoctorPatients />}
        />

        <Route
          path="/doctor-patients/:patientId"
          element={<DoctorPatientDetails />}
        />

        <Route
          path="/eye-analysis"
          element={<EyeAnalysis />}
        />

        <Route
          path="/doctor-history"
          element={<ScanHistory />}
        />

        <Route
          path="/doctor-reports"
          element={<Reports />}
        />

        <Route
          path="/doctor-profile"
          element={<Profile />}
        />

      </Route>

      {/* NOT FOUND */}

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

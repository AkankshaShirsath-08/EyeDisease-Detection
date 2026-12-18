


import { useEffect, useState } from "react";
import {
  Search,
  Users,
  RefreshCw,
  UserPlus,
  X,
  Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function DoctorPatients() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: ""
  });

  const [formError, setFormError] = useState("");

  // FETCH PATIENTS
  const fetchPatients = async (keyword = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/v1/doctor/patients", {
        params: { search: keyword }
      });

      setPatients(response.data.patients || []);
    } catch (err) {
      console.error("Patient loading error:", err);

      setError(
        err.response?.data?.detail || "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  // SEARCH
  const handleSearch = (e) => {
    e.preventDefault();
    fetchPatients(search);
  };

  // INPUT CHANGE
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // CREATE PATIENT
  const handleCreatePatient = async (e) => {
    e.preventDefault();

    setFormError("");
    setSuccess("");

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setFormError("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setCreating(true);

      const response = await api.post(
        "/api/v1/auth/create-patient",
        {
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          password: formData.password
        }
      );

      setSuccess(
        `Patient account created successfully! Patient ID: ${response.data.id}`
      );

      setFormData({
        full_name: "",
        email: "",
        password: ""
      });

      await fetchPatients(search);

      setShowForm(false);
    } catch (err) {
      console.error("Patient creation error:", err);

      setFormError(
        err.response?.data?.detail ||
        "Unable to create patient account."
      );
    } finally {
      setCreating(false);
    }
  };

  const styles = {
    page: {
      padding: "30px",
      minHeight: "100vh",
      background: "#f6f7fb",
      color: "#252842"
    },
    heading: {
      fontSize: "28px",
      fontWeight: "700",
      marginBottom: "8px"
    },
    subtitle: {
      color: "#777b91",
      marginBottom: "28px"
    },
    card: {
      background: "#fff",
      padding: "22px",
      borderRadius: "14px",
      boxShadow: "0 3px 15px rgba(30,30,60,0.05)",
      marginBottom: "24px"
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "12px 15px",
      border: "1px solid #e1e3ed",
      borderRadius: "9px",
      outline: "none",
      fontSize: "14px",
      marginTop: "7px"
    },
    button: {
      border: "none",
      background: "#6658d3",
      color: "#fff",
      padding: "12px 18px",
      borderRadius: "9px",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "left"
    },
    th: {
      padding: "15px",
      background: "#f8f8fc",
      color: "#777b91",
      fontSize: "13px",
      whiteSpace: "nowrap"
    },
    td: {
      padding: "16px 15px",
      borderBottom: "1px solid #f0f0f5",
      fontSize: "14px"
    },
    badge: {
      background: "#e7f8ee",
      color: "#16834a",
      padding: "5px 10px",
      borderRadius: "20px",
      fontSize: "12px"
    },
    patientName: {
      color: "#6658d3",
      cursor: "pointer",
      fontWeight: "700"
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Patient Management</h1>

      <p style={styles.subtitle}>
        View and manage registered patients in EyeInsight AI.
      </p>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div style={{
          background: "#e7f8ee",
          color: "#16834a",
          padding: "14px",
          borderRadius: "9px",
          marginBottom: "20px"
        }}>
          {success}
        </div>
      )}

      {/* TOP ACTIONS */}
      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        marginBottom: "20px"
      }}>
        <button
          style={styles.button}
          onClick={() => {
            setFormError("");
            setSuccess("");
            setShowForm(true);
          }}
        >
          <UserPlus size={18} />
          Add New Patient
        </button>
      </div>

      {/* SEARCH */}
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Search Patients</h3>

        <form
          onSubmit={handleSearch}
          style={{
            display: "flex",
            gap: "10px",
            maxWidth: "500px"
          }}
        >
          <input
            type="text"
            placeholder="Search by patient name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...styles.input, marginTop: 0 }}
          />

          <button type="submit" style={styles.button}>
            <Search size={16} />
            Search
          </button>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              fetchPatients("");
            }}
            style={{ ...styles.button, background: "#85859a" }}
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
        </form>
      </div>

      {/* PATIENT TABLE */}
      <div style={styles.card}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "20px"
        }}>
          <Users size={24} color="#6658d3" />

          <h3 style={{ margin: 0 }}>Registered Patients</h3>

          <span style={{
            marginLeft: "auto",
            background: "#eeeaff",
            color: "#6658d3",
            padding: "6px 12px",
            borderRadius: "20px",
            fontSize: "13px"
          }}>
            {patients.length} Patients
          </span>
        </div>

        {loading ? (
          <p>Loading patients...</p>
        ) : error ? (
          <div>
            <p style={{ color: "#d33" }}>{error}</p>

            <button
              style={styles.button}
              onClick={() => fetchPatients(search)}
            >
              Try Again
            </button>
          </div>
        ) : patients.length === 0 ? (
          <p style={{
            textAlign: "center",
            padding: "35px",
            color: "#777"
          }}>
            No patients found.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Patient</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Total Scans</th>
                  <th style={styles.th}>Completed</th>
                  <th style={styles.th}>Reports</th>
                  <th style={styles.th}>Latest Screening</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>

              <tbody>
                {patients.map((patient) => (
                  <tr key={patient.id}>
                    <td style={styles.td}>
                      <span
                        style={styles.patientName}
                        onClick={() =>
                          navigate(`/doctor-patients/${patient.id}`)
                        }
                      >
                        {patient.full_name}
                      </span>

                      <div style={{
                        color: "#999",
                        fontSize: "12px"
                      }}>
                        Patient ID: {patient.id}
                      </div>
                    </td>

                    <td style={styles.td}>{patient.email}</td>

                    <td style={styles.td}>
                      {patient.total_scans}
                    </td>

                    <td style={styles.td}>
                      {patient.completed_scans}
                    </td>

                    <td style={styles.td}>
                      {patient.total_reports}
                    </td>

                    <td style={styles.td}>
                      {patient.latest_screening
                        ? patient.latest_screening.predicted_class
                        : "Not screened"}
                    </td>

                    <td style={styles.td}>
                      <span style={styles.badge}>
                        Registered
                      </span>
                    </td>

                    <td style={styles.td}>
                      <button
                        style={{
                          ...styles.button,
                          padding: "8px 12px"
                        }}
                        onClick={() =>
                          navigate(`/doctor-patients/${patient.id}`)
                        }
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD PATIENT MODAL */}
      {showForm && (
        <div
          onClick={() => !creating && setShowForm(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(20,20,40,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "480px",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.15)"
            }}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "22px"
            }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "22px" }}>
                  Add New Patient
                </h2>

                <p style={{
                  color: "#777b91",
                  fontSize: "13px",
                  marginBottom: 0
                }}>
                  Create a new patient login account.
                </p>
              </div>

              <button
                type="button"
                disabled={creating}
                onClick={() => setShowForm(false)}
                style={{
                  border: "none",
                  background: "#f1f1f7",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer"
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreatePatient}>
              <label>
                Full Name
                <input
                  name="full_name"
                  type="text"
                  placeholder="Enter patient full name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  style={styles.input}
                  required
                />
              </label>

              <label style={{
                display: "block",
                marginTop: "18px"
              }}>
                Email Address
                <input
                  name="email"
                  type="email"
                  placeholder="Enter patient email"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={styles.input}
                  required
                />
              </label>

              <label style={{
                display: "block",
                marginTop: "18px"
              }}>
                Temporary Password
                <input
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleInputChange}
                  style={styles.input}
                  minLength={8}
                  maxLength={72}
                  required
                />
              </label>

              <p style={{
                fontSize: "12px",
                color: "#777b91",
                marginTop: "10px"
              }}>
                Share the login email and password securely with the patient.
              </p>

              {formError && (
                <p style={{
                  color: "#d33",
                  fontSize: "13px",
                  marginTop: "14px"
                }}>
                  {formError}
                </p>
              )}

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "24px"
              }}>
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setShowForm(false)}
                  style={{
                    ...styles.button,
                    background: "#85859a"
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  style={{
                    ...styles.button,
                    opacity: creating ? 0.7 : 1
                  }}
                >
                  <UserPlus size={17} />
                  {creating ? "Creating..." : "Create Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

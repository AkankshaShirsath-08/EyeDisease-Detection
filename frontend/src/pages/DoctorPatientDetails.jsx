
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Activity,
  FileText,
  ScanEye,
  RefreshCw,
  CalendarDays,
  Mail,
  ShieldCheck,
  Eye
} from "lucide-react";

import api from "../services/api";

export default function DoctorPatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatientDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [patientRes, historyRes, reportsRes] = await Promise.all([
        api.get(`/api/v1/doctor/patients/${patientId}`),
        api.get(`/api/v1/doctor/patients/${patientId}/history`),
        api.get(`/api/v1/doctor/patients/${patientId}/reports`)
      ]);

      setPatient(patientRes.data);
      setHistory(historyRes.data.history || []);
      setReports(reportsRes.data.reports || []);
    } catch (err) {
      console.error("Patient details error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load patient details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientDetails();
  }, [patientId]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const styles = {
    page: {
      minHeight: "100vh",
      padding: "32px",
      background: "#f5f6fc",
      color: "#252842",
      boxSizing: "border-box"
    },

    backButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "9px",
      background: "#fff",
      color: "#6658d3",
      border: "1px solid #e9e7f5",
      padding: "11px 17px",
      borderRadius: "10px",
      fontWeight: "600",
      fontSize: "13px",
      cursor: "pointer",
      marginBottom: "25px"
    },

    heading: {
      fontSize: "27px",
      fontWeight: "750",
      margin: "0 0 7px",
      color: "#252842"
    },

    subtitle: {
      fontSize: "14px",
      color: "#85879b",
      margin: "0 0 27px"
    },

    profileCard: {
      background: "#fff",
      border: "1px solid #eeedf5",
      borderRadius: "17px",
      padding: "27px",
      marginBottom: "25px",
      boxShadow: "0 4px 18px rgba(40,35,90,0.035)"
    },

    profileTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "22px"
    },

    profileLeft: {
      display: "flex",
      alignItems: "center",
      gap: "19px"
    },

    avatar: {
      width: "76px",
      height: "76px",
      borderRadius: "18px",
      background: "#eeeaff",
      color: "#6658d3",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0
    },

    patientName: {
      fontSize: "22px",
      fontWeight: "750",
      margin: "0 0 9px",
      color: "#292b48"
    },

    email: {
      display: "flex",
      alignItems: "center",
      gap: "7px",
      color: "#85879b",
      fontSize: "14px",
      margin: "0 0 9px"
    },

    patientId: {
      display: "inline-block",
      background: "#f1efff",
      color: "#6658d3",
      padding: "5px 10px",
      borderRadius: "7px",
      fontSize: "12px",
      fontWeight: "600"
    },

    registered: {
      display: "flex",
      alignItems: "center",
      gap: "9px",
      color: "#777b91",
      fontSize: "13px",
      background: "#f8f8fc",
      padding: "12px 15px",
      borderRadius: "10px"
    },

    analyzeButton: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "10px",
      background: "#6658d3",
      color: "#fff",
      border: "none",
      padding: "13px 21px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "650",
      cursor: "pointer",
      boxShadow: "0 5px 13px rgba(102,88,211,0.20)"
    },

    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
      gap: "20px",
      marginBottom: "26px"
    },

    statCard: {
      background: "#fff",
      border: "1px solid #eeedf5",
      borderRadius: "15px",
      padding: "23px",
      boxShadow: "0 4px 18px rgba(40,35,90,0.035)"
    },

    iconBox: {
      width: "46px",
      height: "46px",
      borderRadius: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "17px"
    },

    statLabel: {
      color: "#85879b",
      fontSize: "13px",
      fontWeight: "500",
      margin: "0 0 9px"
    },

    statValue: {
      color: "#292b48",
      fontSize: "29px",
      fontWeight: "750",
      margin: 0
    },

    section: {
      background: "#fff",
      border: "1px solid #eeedf5",
      borderRadius: "16px",
      padding: "24px",
      marginBottom: "24px",
      boxShadow: "0 4px 18px rgba(40,35,90,0.035)"
    },

    sectionHeader: {
      display: "flex",
      alignItems: "center",
      gap: "11px",
      marginBottom: "22px"
    },

    sectionIcon: {
      width: "39px",
      height: "39px",
      borderRadius: "10px",
      background: "#eeeaff",
      color: "#6658d3",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    },

    sectionTitle: {
      fontSize: "17px",
      fontWeight: "700",
      margin: 0,
      color: "#292b48"
    },

    sectionSubtitle: {
      fontSize: "12px",
      color: "#999bad",
      margin: "4px 0 0"
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "left"
    },

    th: {
      padding: "14px 15px",
      background: "#f8f8fc",
      color: "#777b91",
      fontSize: "12px",
      fontWeight: "650",
      whiteSpace: "nowrap",
      borderBottom: "1px solid #eeeef5"
    },

    td: {
      padding: "16px 15px",
      borderBottom: "1px solid #f0f0f5",
      fontSize: "13px",
      color: "#51536b"
    },

    badge: {
      display: "inline-block",
      background: "#e7f8ee",
      color: "#16834a",
      padding: "6px 11px",
      borderRadius: "20px",
      fontSize: "11px",
      fontWeight: "650"
    },

    empty: {
      textAlign: "center",
      padding: "42px 15px",
      color: "#9294a6",
      fontSize: "13px"
    },

    emptyIcon: {
      color: "#aaa5d8",
      marginBottom: "10px"
    },

    retryButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      border: "none",
      background: "#6658d3",
      color: "#fff",
      padding: "11px 17px",
      borderRadius: "9px",
      cursor: "pointer"
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <p style={{ color: "#777b91" }}>
          Loading patient details...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.page}>
        <button
          style={styles.backButton}
          onClick={() => navigate("/doctor-patients")}
        >
          <ArrowLeft size={17} />
          Back to Patients
        </button>

        <div style={styles.section}>
          <p style={{ color: "#d33" }}>{error}</p>

          <button
            style={styles.retryButton}
            onClick={fetchPatientDetails}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div style={styles.page}>

      <button
        style={styles.backButton}
        onClick={() => navigate("/doctor-patients")}
      >
        <ArrowLeft size={17} />
        Back to Patients
      </button>

      <h1 style={styles.heading}>Patient Details</h1>

      <p style={styles.subtitle}>
        Complete screening information and patient records.
      </p>

      {/* PATIENT PROFILE */}
      <div style={styles.profileCard}>

        <div style={styles.profileTop}>

          <div style={styles.profileLeft}>
            <div style={styles.avatar}>
              <UserRound size={39} />
            </div>

            <div>
              <h2 style={styles.patientName}>
                {patient.full_name}
              </h2>

              <p style={styles.email}>
                <Mail size={15} />
                {patient.email}
              </p>

              <span style={styles.patientId}>
                Patient ID: #{patient.id}
              </span>
            </div>
          </div>

          <div style={styles.registered}>
            <CalendarDays size={17} color="#6658d3" />
            <div>
              <div style={{ fontSize: "11px", color: "#999" }}>
                Registered On
              </div>
              <strong style={{ color: "#44465f" }}>
                {formatDate(patient.created_at)}
              </strong>
            </div>
          </div>

        </div>

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "24px",
          paddingTop: "20px",
          borderTop: "1px solid #f0eff6"
        }}>
          <button
            style={styles.analyzeButton}
            onClick={() =>
              navigate("/eye-analysis", {
                state: {
                  patientId: patient.id,
                  patientName: patient.full_name
                }
              })
            }
          >
            <ScanEye size={19} />
            Analyze Eye
          </button>
        </div>

      </div>

      {/* STATISTICS */}
      <div style={styles.grid}>

        <div style={styles.statCard}>
          <div style={{
            ...styles.iconBox,
            background: "#eeeaff",
            color: "#6658d3"
          }}>
            <ScanEye size={23} />
          </div>

          <p style={styles.statLabel}>Total Scans</p>

          <h2 style={styles.statValue}>
            {patient.total_scans ?? 0}
          </h2>
        </div>

        <div style={styles.statCard}>
          <div style={{
            ...styles.iconBox,
            background: "#e7f8ee",
            color: "#16834a"
          }}>
            <Activity size={23} />
          </div>

          <p style={styles.statLabel}>Completed Scans</p>

          <h2 style={styles.statValue}>
            {patient.completed_scans ?? 0}
          </h2>
        </div>

        <div style={styles.statCard}>
          <div style={{
            ...styles.iconBox,
            background: "#fff3df",
            color: "#df9a2f"
          }}>
            <FileText size={23} />
          </div>

          <p style={styles.statLabel}>Total Reports</p>

          <h2 style={styles.statValue}>
            {patient.total_reports ?? 0}
          </h2>
        </div>

      </div>

      {/* SCAN HISTORY */}
      <div style={styles.section}>

        <div style={styles.sectionHeader}>
          <div style={styles.sectionIcon}>
            <Activity size={20} />
          </div>

          <div>
            <h3 style={styles.sectionTitle}>
              Patient Scan History
            </h3>
            <p style={styles.sectionSubtitle}>
              Previous eye screening records
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <div style={styles.empty}>
            <ScanEye
              size={35}
              style={styles.emptyIcon}
            />
            <p style={{ margin: 0 }}>
              No scan history available yet.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Scan ID</th>
                  <th style={styles.th}>Prediction</th>
                  <th style={styles.th}>Confidence</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.td}>#{item.id}</td>

                    <td style={{
                      ...styles.td,
                      fontWeight: "650",
                      color: "#292b48"
                    }}>
                      {item.predicted_class}
                    </td>

                    <td style={styles.td}>
                      {item.confidence}%
                    </td>

                    <td style={styles.td}>
                      <span style={styles.badge}>
                        {item.status}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {formatDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* PATIENT REPORTS */}
      <div style={styles.section}>

        <div style={styles.sectionHeader}>
          <div style={styles.sectionIcon}>
            <FileText size={20} />
          </div>

          <div>
            <h3 style={styles.sectionTitle}>
              Patient Reports
            </h3>
            <p style={styles.sectionSubtitle}>
              Generated screening reports
            </p>
          </div>
        </div>

        {reports.length === 0 ? (
          <div style={styles.empty}>
            <FileText
              size={35}
              style={styles.emptyIcon}
            />
            <p style={{ margin: 0 }}>
              No reports generated yet.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Report ID</th>
                  <th style={styles.th}>Report Name</th>
                  <th style={styles.th}>Analysis ID</th>
                  <th style={styles.th}>Generated Date</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td style={styles.td}>#{report.id}</td>

                    <td style={styles.td}>
                      {report.report_name}
                    </td>

                    <td style={styles.td}>
                      #{report.analysis_id}
                    </td>

                    <td style={styles.td}>
                      {formatDate(report.generated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}

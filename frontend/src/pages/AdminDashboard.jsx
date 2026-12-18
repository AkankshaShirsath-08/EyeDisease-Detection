
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  ScanEye,
  CheckCircle,
  AlertCircle,
  FileText,
  Activity,
  RefreshCw,
  Clock,
  UserRound,
  Stethoscope
} from "lucide-react";

import api from "../services/api";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/api/v1/dashboard/doctor-summary"
      );

      setData(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
        "Unable to load Doctor Dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = [
    {
      title: "Total Patients",
      value: data?.total_patients ?? 0,
      icon: Users,
      color: "purple"
    },
    {
      title: "Total Scans",
      value: data?.total_scans ?? 0,
      icon: ScanEye,
      color: "blue"
    },
    {
      title: "Completed Scans",
      value: data?.completed_scans ?? 0,
      icon: CheckCircle,
      color: "green"
    },
    {
      title: "Failed Scans",
      value: data?.failed_scans ?? 0,
      icon: AlertCircle,
      color: "orange"
    }
  ];

  const diseases = data?.disease_statistics || [];
  const activities = data?.recent_activity || [];

  const maxCount = Math.max(
    1,
    ...diseases.map((item) => Number(item.count))
  );

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
    <div className="doctor-dashboard">

      {/* PAGE HEADER */}
      <div className="doctor-header">
        <div className="doctor-welcome">
          <h1>Doctor Dashboard</h1>
          <p>
            Monitor patient screenings, AI results and reports.
          </p>
        </div>

        <button
          className="doctor-refresh-btn"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw size={15} />
          &nbsp; Refresh
        </button>
      </div>

      {loading ? (
        <div className="doctor-loading">
          Loading dashboard...
        </div>
      ) : error ? (
        <div className="doctor-panel">
          <div className="doctor-error">
            {error}
          </div>

          <button
            className="doctor-refresh-btn"
            onClick={loadDashboard}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* STATISTICS CARDS */}
          <div className="doctor-stats-grid">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className={`doctor-stat-card ${item.color}`}
                  key={item.title}
                >
                  <div className="doctor-stat-top">
                    <div className="doctor-stat-icon">
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3>{item.value}</h3>
                  <p>{item.title}</p>
                </div>
              );
            })}
          </div>

          {/* QUICK ACTIONS */}
          <div className="doctor-panel">
            <div className="doctor-panel-header">
              <h2>Quick Actions</h2>
              <span>Manage screening activities</span>
            </div>

            <div className="doctor-actions">

              <button
                className="doctor-action-card"
                onClick={() => navigate("/eye-analysis")}
              >
                <div className="doctor-action-icon">
                  <ScanEye size={21} />
                </div>

                <h3>New Eye Analysis</h3>
                <p>Upload retinal images for AI screening.</p>
              </button>

              <button
                className="doctor-action-card"
                onClick={() => navigate("/history")}
              >
                <div className="doctor-action-icon">
                  <Clock size={21} />
                </div>

                <h3>Patient History</h3>
                <p>View previous screening records.</p>
              </button>

              <button
                className="doctor-action-card"
                onClick={() => navigate("/reports")}
              >
                <div className="doctor-action-icon">
                  <FileText size={21} />
                </div>

                <h3>Reports Management</h3>
                <p>View and manage generated reports.</p>
              </button>

            </div>
          </div>

          {/* DISEASE STATISTICS + RECENT ACTIVITY */}
          <div className="doctor-content-grid">

            {/* DISEASE STATISTICS */}
            <div className="doctor-panel">
              <div className="doctor-panel-header">
                <h2>Disease Statistics</h2>
                <Activity size={19} color="#7562d5" />
              </div>

              {diseases.length === 0 ? (
                <div className="doctor-empty">
                  No completed scans available.
                </div>
              ) : (
                <div className="doctor-disease-list">
                  {diseases.map((item) => (
                    <div
                      className="doctor-disease-item"
                      key={item.disease}
                    >
                      <div className="doctor-disease-info">
                        <strong>{item.disease}</strong>
                        <span>{item.count} scans</span>
                      </div>

                      <div className="doctor-progress">
                        <div
                          className="doctor-progress-fill"
                          style={{
                            width: `${
                              (Number(item.count) / maxCount) * 100
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RECENT PATIENT ACTIVITY */}
            <div className="doctor-panel">
              <div className="doctor-panel-header">
                <h2>Recent Patient Activity</h2>
                <span>Latest 5 scans</span>
              </div>

              {activities.length === 0 ? (
                <div className="doctor-empty">
                  No patient activity available.
                </div>
              ) : (
                <div className="doctor-activity-list">
                  {activities.map((item) => (
                    <div
                      className="doctor-activity-item"
                      key={item.analysis_id}
                    >
                      <div className="doctor-patient-info">
                        <div className="doctor-patient-avatar">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <h4>{item.patient_name}</h4>
                          <p>{item.patient_email}</p>
                          <p>
                            {item.predicted_class} ·{" "}
                            {Number(item.confidence).toFixed(2)}%
                          </p>
                          <p>{formatDate(item.created_at)}</p>
                        </div>
                      </div>

                      <span
                        className={`doctor-status ${
                          item.status === "completed"
                            ? "completed"
                            : "failed"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* REPORTS OVERVIEW */}
          <div className="doctor-panel">
            <div className="doctor-panel-header">
              <h2>Reports Overview</h2>
              <FileText size={20} color="#7562d5" />
            </div>

            <div className="doctor-stat-card purple">
              <div className="doctor-stat-icon">
                <FileText size={22} />
              </div>

              <h3>{data?.total_reports ?? 0}</h3>
              <p>Total Reports Generated</p>
            </div>
          </div>

          {/* FOOTER NOTE */}
          <div className="doctor-disclaimer">
            <strong>Note:</strong> EyeInsight AI provides AI-based
            screening results for informational purposes. Final
            diagnosis must be performed by a qualified eye specialist.
          </div>
        </>
      )}
    </div>
  );
}

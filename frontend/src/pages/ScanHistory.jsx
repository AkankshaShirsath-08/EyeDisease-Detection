
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Eye,
  Clock,
  AlertCircle,
  CalendarDays,
  Activity,
  UserRound,
  Mail
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

export default function ScanHistory() {
  const { user } = useAuth();
  const isDoctor = user?.role === "admin";

  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint = isDoctor
        ? "/api/v1/doctor/scan-history"
        : "/api/v1/analyses/history";

      const response = await api.get(endpoint);

      const records = isDoctor
        ? response.data?.history
        : response.data?.analyses;

      setAnalyses(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error("History API error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load scan history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="shell">

      {/* Patient Sidebar only.
          Doctor Sidebar comes from DoctorLayout. */}
      {!isDoctor && <Sidebar />}

      <main className="main">
        <div className="history-page">

          <header className="history-header">
            <div>
              <h1>
                {isDoctor ? "All Scan History" : "Scan History"}
              </h1>

              <p>
                {isDoctor
                  ? "View screening records of all registered patients."
                  : "View your previous eye screening records."}
              </p>
            </div>

            <button
              className="history-refresh-btn"
              onClick={fetchHistory}
              disabled={loading}
            >
              <RefreshCw size={17} />
              {loading ? "Refreshing..." : "Refresh History"}
            </button>
          </header>

          <div className="history-summary-card">
            <div className="history-summary-icon">
              <Activity size={25} />
            </div>

            <div>
              <p>Total Saved Scans</p>
              <h2>{analyses.length}</h2>
            </div>
          </div>

          <section className="history-section">
            <h2>Previous Screenings</h2>

            <p className="history-section-subtitle">
              {isDoctor
                ? "Screening records from all patients."
                : "Your previously completed eye screening analyses."}
            </p>

            {loading && (
              <div className="history-empty">
                <RefreshCw size={25} />
                <p>Loading scan history...</p>
              </div>
            )}

            {!loading && error && (
              <div className="history-empty">
                <AlertCircle size={28} />
                <p>{error}</p>

                <button
                  className="history-refresh-btn"
                  onClick={fetchHistory}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && analyses.length === 0 && (
              <div className="history-empty">
                <Eye size={32} />
                <h3>No Screening Records</h3>
                <p>
                  {isDoctor
                    ? "No patient scans are available yet."
                    : "Your previous scans will appear here."}
                </p>

                {!isDoctor && (
                  <Link to="/history">
                    View Dashboard
                  </Link>
                )}
              </div>
            )}

            {!loading && !error && analyses.map((item) => (
              <article
                className="history-record-card"
                key={item.id}
              >
                <div className="history-record-left">
                  <div className="history-record-icon">
                    <Eye size={23} />
                  </div>

                  <div className="history-record-info">
                    <h3>
                      {(item.predicted_class || "Unknown")
                        .replaceAll("_", " ")}
                    </h3>

                    {isDoctor && (
                      <>
                        <p>
                          <UserRound size={15} />
                          {item.patient_name || "Unknown Patient"}
                        </p>

                        <p>
                          <Mail size={15} />
                          {item.patient_email || "Email unavailable"}
                        </p>
                      </>
                    )}

                    <p>
                      <CalendarDays size={15} />
                      {formatDate(item.created_at)}
                    </p>

                    <p>
                      <Clock size={15} />
                      Confidence:{" "}
                      {Number(item.confidence || 0).toFixed(2)}%
                    </p>
                  </div>
                </div>

                <span className="history-status">
                  {item.status || "Pending"}
                </span>
              </article>
            ))}
          </section>

          

        </div>
      </main>
    </div>
  );
}

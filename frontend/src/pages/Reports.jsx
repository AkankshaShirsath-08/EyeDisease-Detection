
import { useEffect, useState } from "react";
import {
  FileText,
  RefreshCw,
  AlertCircle,
  Download,
  FilePlus2,
  CheckCircle,
  Clock,
  Eye,
  Users
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Reports() {
  const { user } = useAuth();
  const isDoctor = user?.role === "admin";

  const [reports, setReports] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingId, setGeneratingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const historyEndpoint = isDoctor
        ? "/api/v1/doctor/scan-history"
        : "/api/v1/analyses/history";

      const [reportRes, historyRes] = await Promise.all([
        api.get("/api/v1/reports"),
        api.get(historyEndpoint)
      ]);

      setReports(reportRes.data?.reports || []);

      const history = isDoctor
        ? historyRes.data?.history
        : historyRes.data?.analyses;

      setAnalyses(Array.isArray(history) ? history : []);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isDoctor]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const getAnalysisId = (item) =>
    item.id ?? item.analysis_id;

  const getStatus = (item) =>
    (item.status || item.analysis_status || "").toLowerCase();

  const getExistingReport = (analysisId) =>
    reports.find(
      (report) =>
        Number(report.analysis_id) === Number(analysisId)
    );

  const completedAnalyses = analyses.filter(
    (item) => getStatus(item) === "completed"
  );

  const generateReport = async (analysisId) => {
    try {
      setGeneratingId(analysisId);
      setMessage("");

      const response = await api.post(
        `/api/v1/reports/generate/${analysisId}`
      );

      setMessage(
        response.data?.message ||
        "Report generated successfully."
      );

      await loadData();

    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
        "Unable to generate report."
      );
    } finally {
      setGeneratingId(null);
    }
  };

  const downloadReport = async (report) => {
    try {
      setDownloadingId(report.id);
      setMessage("");

      const response = await api.get(
        `/api/v1/reports/${report.id}/download`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf"
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        report.report_name ||
        `Eye_Screening_Report_${report.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      setMessage("PDF downloaded successfully.");

    } catch {
      setMessage("Unable to download PDF. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="app-layout reports-layout">

      {!isDoctor && <Sidebar />}

      <main className="main-content reports-main">
        <div className="reports-page">

          <header className="reports-header">
            <div>
              <span className="reports-eyebrow">
                EYEINSIGHT AI
              </span>

              <h1>
                {isDoctor ? "Reports Management" : "My Reports"}
              </h1>

              <p>
                {isDoctor
                  ? "Manage patient eye screening reports."
                  : "View and download your eye screening reports."}
              </p>
            </div>

            <button
              className="reports-refresh"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={17} />
              {loading ? "Loading..." : "Refresh"}
            </button>
          </header>

          {message && (
            <div className="reports-message">
              <CheckCircle size={18} />
              <span>{message}</span>
            </div>
          )}

          {error && !loading && (
            <div className="reports-error">
              <AlertCircle size={22} />

              <div>
                <h3>Unable to load reports</h3>
                <p>{error}</p>

                <button onClick={loadData}>
                  Try Again
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="reports-loading">
              <RefreshCw
                className="reports-spin"
                size={28}
              />
              <p>Loading reports...</p>
            </div>
          ) : !error && (
            <>
              {/* Statistics */}
              <section className="reports-stats">

                <div className="reports-stat-card">
                  <div className="reports-stat-icon purple">
                    <FileText size={23} />
                  </div>

                  <div>
                    <h2>{reports.length}</h2>
                    <p>Generated Reports</p>
                  </div>
                </div>

                <div className="reports-stat-card">
                  <div className="reports-stat-icon blue">
                    {isDoctor
                      ? <Users size={23} />
                      : <Eye size={23} />}
                  </div>

                  <div>
                    <h2>{analyses.length}</h2>
                    <p>
                      {isDoctor ? "Patient Scans" : "Total Scans"}
                    </p>
                  </div>
                </div>

                <div className="reports-stat-card">
                  <div className="reports-stat-icon green">
                    <CheckCircle size={23} />
                  </div>

                  <div>
                    <h2>{completedAnalyses.length}</h2>
                    <p>Completed Scans</p>
                  </div>
                </div>

              </section>

              {/* Available Reports */}
              <section className="reports-section">

                <div className="reports-section-heading">
                  <div className="reports-heading-icon">
                    <FileText size={21} />
                  </div>

                  <div>
                    <h2>Available Reports</h2>
                    <p>
                      {isDoctor
                        ? "PDF reports generated for your patients."
                        : "Your previously generated PDF reports."}
                    </p>
                  </div>
                </div>

                {reports.length === 0 ? (
                  <div className="reports-empty">
                    <FileText size={42} />
                    <h3>No reports generated yet</h3>
                    <p>
                      {isDoctor
                        ? "Generate a report from a completed patient scan."
                        : "Your doctor has not generated a report yet."}
                    </p>
                  </div>
                ) : (
                  <div className="reports-list">

                    {reports.map((report) => {
                      const analysis = analyses.find(
                        (item) =>
                          Number(getAnalysisId(item)) ===
                          Number(report.analysis_id)
                      );

                      return (
                        <article
                          className="reports-item"
                          key={report.id}
                        >
                          <div className="reports-file-icon">
                            <FileText size={25} />
                          </div>

                          <div className="reports-item-details">
                            <h3>
                              {report.report_name ||
                                "Eye Screening Report"}
                            </h3>

                            <p>Report ID: {report.id}</p>
                            <p>Analysis ID: {report.analysis_id}</p>

                            {isDoctor && (
                              <p>
                                Patient: {report.patient_name || "Patient"}
                                {report.patient_id
                                  ? ` (#${report.patient_id})`
                                  : ""}
                              </p>
                            )}

                            {analysis && (
                              <p>
                                Prediction: {analysis.predicted_class}
                                {" "}· Confidence:{" "}
                                {Number(analysis.confidence).toFixed(2)}%
                              </p>
                            )}

                            <span>
                              <Clock size={14} />
                              {formatDate(report.generated_at)}
                            </span>
                          </div>

                          <button
                            className="reports-download"
                            onClick={() => downloadReport(report)}
                            disabled={downloadingId === report.id}
                          >
                            <Download size={16} />

                            {downloadingId === report.id
                              ? "Downloading..."
                              : "Download PDF"}
                          </button>
                        </article>
                      );
                    })}

                  </div>
                )}

              </section>

              {/* Generate Reports - Doctor Only */}
              {isDoctor && (
                <section className="reports-section">

                  <div className="reports-section-heading">
                    <div className="reports-heading-icon">
                      <FilePlus2 size={21} />
                    </div>

                    <div>
                      <h2>Generate New Reports</h2>
                      <p>
                        Create downloadable reports from completed patient scans.
                      </p>
                    </div>
                  </div>

                  {completedAnalyses.length === 0 ? (
                    <div className="reports-empty">
                      <AlertCircle size={38} />
                      <h3>No completed scans available</h3>
                      <p>
                        Complete an eye screening to generate a report.
                      </p>
                    </div>
                  ) : (
                    <div className="reports-list">

                      {completedAnalyses.map((analysis) => {
                        const analysisId = getAnalysisId(analysis);
                        const existingReport =
                          getExistingReport(analysisId);

                        return (
                          <article
                            className="reports-item"
                            key={analysisId}
                          >
                            <div className="reports-file-icon">
                              <Eye size={25} />
                            </div>

                            <div className="reports-item-details">
                              <h3>{analysis.predicted_class}</h3>

                              <p>
                                Analysis ID: {analysisId}
                              </p>

                              {analysis.patient_name && (
                                <p>
                                  Patient: {analysis.patient_name}
                                </p>
                              )}

                              {analysis.patient_email && (
                                <p>
                                  {analysis.patient_email}
                                </p>
                              )}

                              <p>
                                Confidence:{" "}
                                {Number(analysis.confidence).toFixed(2)}%
                              </p>

                              <span>
                                <Clock size={14} />
                                {formatDate(analysis.created_at)}
                              </span>
                            </div>

                            {existingReport ? (
                              <span className="reports-generated">
                                <CheckCircle size={17} />
                                Report Generated
                              </span>
                            ) : (
                              <button
                                className="reports-generate"
                                onClick={() =>
                                  generateReport(analysisId)
                                }
                                disabled={
                                  generatingId === analysisId
                                }
                              >
                                <FilePlus2 size={16} />

                                {generatingId === analysisId
                                  ? "Generating..."
                                  : "Generate PDF"}
                              </button>
                            )}

                          </article>
                        );
                      })}

                    </div>
                  )}

                </section>
              )}

              

            </>
          )}

        </div>
      </main>
    </div>
  );
}

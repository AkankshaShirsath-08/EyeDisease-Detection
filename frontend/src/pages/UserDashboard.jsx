
// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   ScanEye,
//   FileText,
//   Clock,
//   RefreshCw,
//   CheckCircle
// } from "lucide-react";

// import api from "../services/api";
// import Sidebar from "../components/Sidebar";

// export default function UserDashboard() {
//   const navigate = useNavigate();

//   const [dashboard, setDashboard] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const loadDashboard = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get("/api/v1/dashboard/summary");
//       setDashboard(response.data);
//     } catch (err) {
//       console.error("Patient dashboard error:", err);
//       setError(
//         err.response?.data?.detail ||
//         "Unable to load dashboard. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadDashboard();
//   }, []);

//   const cardStyle = {
//     background: "#ffffff",
//     border: "1px solid #eeedf5",
//     borderRadius: "16px",
//     padding: "22px",
//     boxShadow: "0 4px 15px rgba(40,35,80,0.04)"
//   };

//   const stats = [
//     {
//       title: "Total Analyses",
//       value: dashboard?.total_analyses ?? 0,
//       icon: ScanEye,
//       color: "#7562d5"
//     },
//     {
//       title: "Completed Analyses",
//       value: dashboard?.completed_analyses ?? 0,
//       icon: CheckCircle,
//       color: "#29a66a"
//     },
//     {
//       title: "Reports Available",
//       value: dashboard?.reports_available ?? 0,
//       icon: FileText,
//       color: "#4388df"
//     },
//     {
//       title: "Pending Analyses",
//       value: dashboard?.pending_analyses ?? 0,
//       icon: Clock,
//       color: "#ed963e"
//     }
//   ];

//   const formatDate = (date) => {
//     if (!date) return "Date unavailable";

//     return new Date(date).toLocaleString("en-IN", {
//       dateStyle: "medium",
//       timeStyle: "short"
//     });
//   };

//   return (
//     <div style={{ display: "flex", minHeight: "100vh" }}>

//       {/* PATIENT SIDEBAR */}
//       <Sidebar />

//       {/* DASHBOARD CONTENT */}
//       <main
//         style={{
//           flex: 1,
//           minWidth: 0,
//           minHeight: "100vh",
//           padding: "28px",
//           background: "#f5f6fb",
//           color: "#292544"
//         }}
//       >

//         {/* Header */}
//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             flexWrap: "wrap",
//             gap: "15px",
//             marginBottom: "28px"
//           }}
//         >
//           <div>
//             <h1 style={{ fontSize: "27px", margin: "0 0 8px" }}>
//               Patient Dashboard
//             </h1>

//             <p style={{ color: "#85849a", margin: 0 }}>
//               Welcome to your EyeInsight AI screening dashboard.
//             </p>
//           </div>

//           <button
//             onClick={loadDashboard}
//             disabled={loading}
//             style={{
//               background: "#7562d5",
//               color: "#fff",
//               border: "none",
//               padding: "11px 18px",
//               borderRadius: "9px",
//               cursor: "pointer"
//             }}
//           >
//             <RefreshCw size={15} style={{ marginRight: 7 }} />
//             Refresh
//           </button>
//         </div>

//         {loading ? (
//           <div style={cardStyle}>Loading your dashboard...</div>
//         ) : error ? (
//           <div style={cardStyle}>
//             <p style={{ color: "#d9534f" }}>{error}</p>

//             <button onClick={loadDashboard}>
//               Try Again
//             </button>
//           </div>
//         ) : (
//           <>
//             {/* STATISTICS */}
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
//                 gap: "18px",
//                 marginBottom: "25px"
//               }}
//             >
//               {stats.map((item) => {
//                 const Icon = item.icon;

//                 return (
//                   <div style={cardStyle} key={item.title}>
//                     <div
//                       style={{
//                         width: "45px",
//                         height: "45px",
//                         borderRadius: "12px",
//                         background: `${item.color}18`,
//                         color: item.color,
//                         display: "flex",
//                         alignItems: "center",
//                         justifyContent: "center",
//                         marginBottom: "17px"
//                       }}
//                     >
//                       <Icon size={22} />
//                     </div>

//                     <h2 style={{ fontSize: "28px", margin: "0 0 6px" }}>
//                       {item.value}
//                     </h2>

//                     <p style={{ color: "#85849a", margin: 0 }}>
//                       {item.title}
//                     </p>
//                   </div>
//                 );
//               })}
//             </div>

//             {/* QUICK ACTIONS */}
//             <div style={{ ...cardStyle, marginBottom: "25px" }}>
//               <h2 style={{ fontSize: "18px", marginTop: 0 }}>
//                 Quick Actions
//               </h2>

//               <div
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   gap: "12px"
//                 }}
//               >
//                 <button
//                   onClick={() => navigate("/eye-analysis")}
//                   style={actionStyle}
//                 >
//                   <ScanEye size={18} />
//                   New Eye Analysis
//                 </button>

//                 <button
//                   onClick={() => navigate("/history")}
//                   style={actionStyle}
//                 >
//                   <Clock size={18} />
//                   Scan History
//                 </button>

//                 <button
//                   onClick={() => navigate("/reports")}
//                   style={actionStyle}
//                 >
//                   <FileText size={18} />
//                   My Reports
//                 </button>
//               </div>
//             </div>

//             {/* LATEST SCREENING */}
//             <div style={{ ...cardStyle, marginBottom: "25px" }}>
//               <h2 style={{ fontSize: "18px", marginTop: 0 }}>
//                 Latest Screening
//               </h2>

//               {dashboard?.latest_screening ? (
//                 <div>
//                   <h3 style={{ color: "#7562d5" }}>
//                     {dashboard.latest_screening.predicted_class}
//                   </h3>

//                   <p>
//                     Confidence:{" "}
//                     {Number(
//                       dashboard.latest_screening.confidence
//                     ).toFixed(2)}%
//                   </p>

//                   <p style={{ color: "#85849a" }}>
//                     {formatDate(
//                       dashboard.latest_screening.created_at
//                     )}
//                   </p>
//                 </div>
//               ) : (
//                 <p style={{ color: "#85849a" }}>
//                   No screening has been completed yet.
//                 </p>
//               )}
//             </div>

//             {/* RECENT SCREENING HISTORY */}
//             <div style={cardStyle}>
//               <h2 style={{ fontSize: "18px", marginTop: 0 }}>
//                 Recent Screening History
//               </h2>

//               {dashboard?.recent_analyses?.length > 0 ? (
//                 <div style={{ overflowX: "auto" }}>
//                   <table
//                     style={{
//                       width: "100%",
//                       borderCollapse: "collapse",
//                       textAlign: "left"
//                     }}
//                   >
//                     <thead>
//                       <tr style={{ borderBottom: "1px solid #eeedf5" }}>
//                         <th style={tableCell}>Prediction</th>
//                         <th style={tableCell}>Confidence</th>
//                         <th style={tableCell}>Status</th>
//                         <th style={tableCell}>Date</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {dashboard.recent_analyses.map((item) => (
//                         <tr
//                           key={item.id}
//                           style={{ borderBottom: "1px solid #f0eff5" }}
//                         >
//                           <td style={tableCell}>
//                             {item.predicted_class}
//                           </td>

//                           <td style={tableCell}>
//                             {Number(item.confidence).toFixed(2)}%
//                           </td>

//                           <td style={tableCell}>
//                             {item.status}
//                           </td>

//                           <td style={tableCell}>
//                             {formatDate(item.created_at)}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               ) : (
//                 <p style={{ color: "#85849a" }}>
//                   No recent screening records available.
//                 </p>
//               )}
//             </div>

//             {/* DISCLAIMER */}
//             <div
//               style={{
//                 marginTop: "22px",
//                 padding: "15px",
//                 background: "#f0edff",
//                 color: "#6656b4",
//                 borderRadius: "10px",
//                 fontSize: "12px",
//                 lineHeight: 1.6
//               }}
//             >
//               <strong>Important:</strong> EyeInsight AI is a screening
//               prototype. AI predictions are informational and do not
//               replace examination by an eye specialist.
//             </div>
//           </>
//         )}
//       </main>
//     </div>
//   );
// }

// const actionStyle = {
//   display: "flex",
//   alignItems: "center",
//   gap: "9px",
//   padding: "12px 17px",
//   border: "none",
//   borderRadius: "9px",
//   background: "#7562d5",
//   color: "#ffffff",
//   cursor: "pointer",
//   fontWeight: 600
// };

// const tableCell = {
//   padding: "14px 10px",
//   fontSize: "13px"
// };



import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ScanEye,
  FileText,
  Clock,
  RefreshCw,
  CheckCircle
} from "lucide-react";

import api from "../services/api";
import Sidebar from "../components/Sidebar";

export default function UserDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/v1/dashboard/summary");
      setDashboard(response.data);
    } catch (err) {
      console.error("Patient dashboard error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard. Please try again."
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
      title: "Total Analyses",
      value: dashboard?.total_analyses ?? 0,
      icon: ScanEye,
      tone: "purple"
    },
    {
      title: "Completed Analyses",
      value: dashboard?.completed_analyses ?? 0,
      icon: CheckCircle,
      tone: "green"
    },
    {
      title: "Reports Available",
      value: dashboard?.reports_available ?? 0,
      icon: FileText,
      tone: "blue"
    },
    {
      title: "Pending Analyses",
      value: dashboard?.pending_analyses ?? 0,
      icon: Clock,
      tone: "orange"
    }
  ];

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const latest = dashboard?.latest_screening;
  const latestConfidence = latest ? Number(latest.confidence) : 0;

  return (
    <div className="pd-layout">
      <Sidebar />

      <main className="pd-main">
        {/* Header */}
        <div className="pd-header">
          <div>
            <h1>Patient Dashboard</h1>
            <p>Welcome to your EyeInsight AI screening dashboard.</p>
          </div>

          <button
            className="pd-refresh"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "pd-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="pd-card pd-message">Loading your dashboard...</div>
        ) : error ? (
          <div className="pd-card pd-message pd-message-error">
            <p>{error}</p>
            <button className="pd-action" onClick={loadDashboard}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <div className="pd-stats">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div className={`pd-stat pd-${item.tone}`} key={item.title}>
                    <div className="pd-stat-icon">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h2>{item.value}</h2>
                      <p>{item.title}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick actions */}
            <div className="pd-card">
              <h2 className="pd-title">Quick Actions</h2>

              <div className="pd-actions">
                <button className="pd-action" onClick={() => navigate("/history")}>
                  <Clock size={18} />
                  Scan History
                </button>

                <button className="pd-action" onClick={() => navigate("/reports")}>
                  <FileText size={18} />
                  My Reports
                </button>
              </div>
            </div>

            {/* Latest screening */}
            <div className="pd-card">
              <h2 className="pd-title">Latest Screening</h2>

              {latest ? (
                <>
                  <div className="pd-tiles">
                    <div className="pd-tile">
                      <small>Predicted category</small>
                      <strong className="pd-result">{latest.predicted_class}</strong>
                    </div>

                    <div className="pd-tile">
                      <small>Model confidence</small>
                      <strong>{latestConfidence.toFixed(2)}%</strong>
                    </div>

                    <div className="pd-tile">
                      <small>Screened on</small>
                      <strong>{formatDate(latest.created_at)}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <p className="pd-muted">No screening has been completed yet.</p>
              )}
            </div>

            {/* Recent history */}
            <div className="pd-card">
              <h2 className="pd-title">Recent Screening History</h2>

              {dashboard?.recent_analyses?.length > 0 ? (
                <div className="pd-table-wrap">
                  <table className="pd-table">
                    <thead>
                      <tr>
                        <th>Prediction</th>
                        <th>Confidence</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboard.recent_analyses.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.predicted_class}</strong></td>
                          <td>{Number(item.confidence).toFixed(2)}%</td>
                          <td>
                            <span className={`pd-status pd-status-${item.status}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>{formatDate(item.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="pd-muted">No recent screening records available.</p>
              )}
            </div>

            {/* Disclaimer */}
           
          </>
        )}
      </main>
    </div>
  );
}
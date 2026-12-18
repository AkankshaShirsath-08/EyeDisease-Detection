


import { NavLink, useNavigate } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  ScanEye,
  History,
  FileText,
  UserRound,
  LogOut,
  Users
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isDoctor = user?.role === "admin";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const patientMenu = [
    {
      to: "/user-dashboard",
      label: "Dashboard",
      icon: LayoutDashboard
    },
    {
      to: "/history",
      label: "Scan History",
      icon: History
    },
    {
      to: "/reports",
      label: "My Reports",
      icon: FileText
    }
  ];

  const doctorMenu = [
    {
      to: "/admin-dashboard",
      label: "Doctor Dashboard",
      icon: LayoutDashboard
    },
    {
      to: "/doctor-patients",
      label: "Patient Management",
      icon: Users
    },
    {
      to: "/eye-analysis",
      label: "Eye Analysis",
      icon: ScanEye
    },
    {
      to: "/doctor-history",
      label: "All Scan History",
      icon: History
    },
    {
      to: "/doctor-reports",
      label: "Reports Management",
      icon: FileText
    }
  ];

  const menuItems = isDoctor ? doctorMenu : patientMenu;

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Activity size={25} />
        </div>

        <div>
          <h2>
            EyeInsight <span>AI</span>
          </h2>
          <small>Eye Screening Platform</small>
        </div>
      </div>

      <div className="sidebar-section-title">
        {isDoctor ? "DOCTOR MENU" : "MAIN MENU"}
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-section-title">
        ACCOUNT
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to={isDoctor ? "/doctor-profile" : "/profile"}
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <UserRound size={19} />
          {isDoctor ? "Doctor Profile" : "My Profile"}
        </NavLink>
      </nav>

      <div className="sidebar-bottom">

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <b>{user?.name || "User"}</b>
            <small>
              {isDoctor ? "Doctor Account" : "Patient Account"}
            </small>
          </div>
        </div>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </aside>
  );
}

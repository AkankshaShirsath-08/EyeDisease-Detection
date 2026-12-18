
import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

import {
  UserCircle,
  Mail,
  ShieldCheck,
  UserRound,
  IdCard,
  Stethoscope,
  Pencil,
  Save,
  X,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import "../styles/Profile.css";

export default function Profile() {
  const { user, updateUserProfile } = useAuth();

  const isDoctor = user?.role === "admin";

  const fullName = user?.full_name || user?.name || "User";
  const email = user?.email || "Not available";
  const role = isDoctor ? "Doctor Account" : "Patient Account";

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(fullName);
  const [emailValue, setEmailValue] = useState(email);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleEdit = () => {
    setName(fullName);
    setEmailValue(email);
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(fullName);
    setEmailValue(email);
    setIsEditing(false);
    setError("");
    setMessage("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (name.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await updateUserProfile({
        full_name: name.trim(),
        email: emailValue.trim().toLowerCase()
      });

      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout profile-layout">
      {!isDoctor && <Sidebar />}

      <main className="dashboard-main profile-main">

        <div className="profile-page-header">
          <span className="profile-eyebrow">EYEINSIGHT AI</span>

          <h1>{isDoctor ? "Doctor Profile" : "My Profile"}</h1>

          <p>Manage your EyeInsight AI account information.</p>
        </div>

        <section className="profile-content">

          {/* Success and Error Messages */}
          {message && (
            <div className="profile-alert profile-success">
              <CheckCircle size={19} />
              {message}
            </div>
          )}

          {error && (
            <div className="profile-alert profile-error">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {/* Profile Banner */}
          <div className="profile-banner">

            <div className="profile-avatar">
              {initials || <UserCircle size={42} />}
            </div>

            <div className="profile-banner-info">
              <h2>{fullName}</h2>
              <p>{email}</p>

              <span className="profile-role-badge">
                {isDoctor
                  ? <Stethoscope size={15} />
                  : <UserRound size={15} />}
                {role}
              </span>
            </div>

            <div className="profile-banner-decoration"></div>
          </div>

          {/* Personal Information */}
          <div className="profile-card">

            <div className="profile-card-header">
              <div className="profile-card-icon">
                <UserCircle size={23} />
              </div>

              <h2>Personal Information</h2>

              {!isEditing && (
                <button
                  type="button"
                  className="profile-edit-btn"
                  onClick={handleEdit}
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              )}
            </div>

            {isEditing ? (

              <form onSubmit={handleSave} className="profile-edit-form">

                <div className="profile-form-group">
                  <label>Full Name</label>

                  <div className="profile-input-wrapper">
                    <UserCircle size={19} />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label>Email Address</label>

                  <div className="profile-input-wrapper">
                    <Mail size={19} />

                    <input
                      type="email"
                      value={emailValue}
                      onChange={(e) => setEmailValue(e.target.value)}
                      placeholder="Enter your email"
                      required
                      maxLength={150}
                    />
                  </div>
                </div>

                <div className="profile-form-actions">

                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-btn"
                    disabled={loading}
                  >
                    <Save size={17} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>

                </div>

              </form>

            ) : (

              <div className="profile-details-grid">

                <div className="profile-detail">
                  <div className="profile-detail-icon">
                    <UserCircle size={21} />
                  </div>

                  <div>
                    <span>Full Name</span>
                    <strong>{fullName}</strong>
                  </div>
                </div>

                <div className="profile-detail">
                  <div className="profile-detail-icon">
                    <Mail size={21} />
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{email}</strong>
                  </div>
                </div>

                <div className="profile-detail">
                  <div className="profile-detail-icon">
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <span>Account Role</span>
                    <strong>{role}</strong>
                  </div>
                </div>

                <div className="profile-detail">
                  <div className="profile-detail-icon">
                    <IdCard size={21} />
                  </div>

                  <div>
                    <span>Account ID</span>
                    <strong>
                      {user?.id ? `#${user.id}` : "Not available"}
                    </strong>
                  </div>
                </div>

              </div>

            )}
          </div>

          {/* Account Information */}
          <div className="profile-card">

            <div className="profile-card-header">
              <div className="profile-card-icon">
                <ShieldCheck size={23} />
              </div>

              <h2>Account Information</h2>
            </div>

            <div className="profile-details-grid">

              <div className="profile-detail">
                <div className="profile-detail-icon">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <span>Account Type</span>
                  <strong>
                    {isDoctor ? "Doctor / Admin" : "Patient"}
                  </strong>
                </div>
              </div>

              <div className="profile-detail">
                <div className="profile-detail-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <span>Platform</span>
                  <strong>EyeInsight AI</strong>
                </div>
              </div>

            </div>
          </div>

          <div className="profile-footer-note">
            <ShieldCheck size={19} />
            Your account information is securely displayed in EyeInsight AI.
          </div>

        </section>
      </main>
    </div>
  );
}

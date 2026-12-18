

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { Eye, EyeOff, ShieldCheck, Activity } from "lucide-react";
// import { useAuth } from "../context/AuthContext";

// export default function Login() {
//   const navigate = useNavigate();
//   const { login } = useAuth();

//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [form, setForm] = useState({
//     email: "",
//     password: ""
//   });

//   const [error, setError] = useState("");

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//     setError("");
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       const user = await login(form.email, form.password);

//       navigate(
//         user.role === "admin"
//           ? "/admin-dashboard"
//           : "/user-dashboard"
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.detail || "Login failed. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
//       <div className="auth-card">

//         <div className="auth-brand">
//           <div className="auth-logo">
//             <Activity size={28} />
//           </div>
//           <h1>EyeInsight <span>AI</span></h1>
//           <p>Intelligent Eye Disease Screening</p>
//         </div>

//         <div className="auth-heading">
//           <h2>Welcome Back</h2>
//           <p>Sign in to continue to your account</p>
//         </div>

//         <form onSubmit={handleSubmit}>
//           <label>Email Address</label>
//           <input
//             type="email"
//             name="email"
//             placeholder="Enter your email"
//             value={form.email}
//             onChange={handleChange}
//             required
//           />

//           <label>Password</label>
//           <div className="password-field">
//             <input
//               type={showPassword ? "text" : "password"}
//               name="password"
//               placeholder="Enter your password"
//               value={form.password}
//               onChange={handleChange}
//               required
//             />

//             <button
//               type="button"
//               className="password-toggle"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
//             </button>
//           </div>

//           {error && <p className="auth-error">{error}</p>}

//           <button
//             type="submit"
//             className="auth-submit"
//             disabled={loading}
//           >
//             {loading ? "Signing In..." : "Sign In"}
//           </button>
//         </form>

//         <div className="auth-footer">
//           Don't have an account? <Link to="/register">Create Account</Link>
//         </div>

//         <p className="auth-security">
//           <ShieldCheck size={15} />
//           EyeInsight AI Screening Platform
//         </p>

//       </div>
//     </div>
//   );
// }





import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  ShieldCheck,
  ScanEye,
  Stethoscope,
  UserRound
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Default selected role
  const [selectedRole, setSelectedRole] = useState("user");

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setError("");
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Login with selected role verification
      const user = await login(
        email,
        password,
        selectedRole
      );

      // Redirect according to actual database role
      if (user.role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else if (user.role === "user") {
        navigate("/user-dashboard", { replace: true });
      } else {
        setError("Invalid account role. Please contact administrator.");
      }

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        {/* BRAND */}

        <div className="auth-brand">

          <div className="auth-logo">
            <ScanEye size={30} />
          </div>

          <h1>
            EyeInsight <span>AI</span>
          </h1>

          <p>Intelligent Eye Disease Screening</p>

        </div>

        {/* HEADING */}

        <div className="auth-heading">
          <h2>Welcome Back</h2>
          <p>Sign in to continue to your account</p>
        </div>

        {/* LOGIN FORM */}

        <form onSubmit={handleSubmit}>

          {/* EMAIL */}

          <label htmlFor="login-email">
            Email Address
          </label>

          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            autoComplete="username"
            required
          />

          {/* PASSWORD */}

          <label htmlFor="login-password">
            Password
          </label>

          <div className="password-field">

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />
              }
            </button>

          </div>

          {/* ROLE SELECTION */}

          <div className="auth-role-section">

            <span className="auth-role-title">
              Choose Your Login Type
            </span>

            <div className="auth-role-options">

              {/* DOCTOR / ADMIN */}

              <button
                type="button"
                className={`auth-role-card ${
                  selectedRole === "admin" ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedRole("admin");
                  setError("");
                }}
                aria-pressed={selectedRole === "admin"}
              >

                <Stethoscope size={26} />

                <span>Doctor / Admin</span>

                <small>Healthcare Professional</small>

              </button>

              {/* PATIENT */}

              <button
                type="button"
                className={`auth-role-card ${
                  selectedRole === "user" ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedRole("user");
                  setError("");
                }}
                aria-pressed={selectedRole === "user"}
              >

                <UserRound size={26} />

                <span>Patient</span>

                <small>Patient Account</small>

              </button>

            </div>

          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {/* SIGN IN */}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        {/* REGISTER LINK */}

        <div className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">
            Create Account
          </Link>
        </div>

        {/* SECURITY FOOTER */}

        <p className="auth-security">
          <ShieldCheck size={16} />
          Secure EyeInsight AI Screening Platform
        </p>

      </div>

    </div>
  );
}

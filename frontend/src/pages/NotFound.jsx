
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Arial, sans-serif",
      background: "#f8f6ff"
    }}>
      <h1 style={{ color: "#6842c2", fontSize: "48px" }}>
        404
      </h1>

      <h2>Page Not Found</h2>

      <p>The page you are looking for does not exist.</p>

      <Link to="/login" style={{ color: "#6842c2" }}>
        Go to Login
      </Link>
    </div>
  );
}

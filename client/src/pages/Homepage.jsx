import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useState, useEffect } from "react";
import "../App.css";
import "../styles/menu.css";
import "../styles/homepage.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Homepage() {
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState("");

  const handleGoogleSuccess = async (credResponse, target) => {
    try {
      setLoginError("");
      const { data } = await axios.post(`${API_URL}/auth/google`, {
        credential: credResponse.credential,
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("name", data.name || "");
      localStorage.setItem("email", data.email || "");

      if (target === "cashier") {
        if (data.role === "manager" || data.role === "cashier") {
          navigate("/cashierMenu");
          return;
        }
      }

      if (target === "manager") {
        if (data.role === "manager") {
          navigate("/managerMenu");
          return;
        }
      }
    } catch (err) {
      setLoginError(
        "Google login failed or you are not authorized as an employee."
      );
      console.error(err);
    }
  };

  const handleGoogleError = () => {
    setLoginError("Google login failed. Please try again.");
  };


  return (
    <div className="hp-root">
      <header className="hp-header">
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea</div>
        </div>
      </header>

      <main className="hp-hero">
        <div className="hp-hero-card">
          <h1 className="hp-hero-title">Fresh bubble tea made your way</h1>
          <p className="hp-hero-sub">
            Fast ordering, simple customization, and a cashier flow built for
            teamwork.
          </p>

          <div className="hp-cta-row">
            <Link to="/customerStart" className="cta-button primary">
              Start your Order
            </Link>

            <Link to="/menuBoard" className="cta-button primary">
              View Full Menu
            </Link>
          </div>

          <div className="hp-auth-row" style={{ marginTop: "5rem" }}>
            <p>
              <Link to="/cashierMenu">Cashiers</Link>, sign in below:
            </p>
            <GoogleLogin
              onSuccess={(res) => handleGoogleSuccess(res, "cashier")}
              onError={handleGoogleError}
            />

            <p>
              For store <Link to="/managerMenu">managers</Link>:
            </p>
            <GoogleLogin
              onSuccess={(res) => handleGoogleSuccess(res, "manager")}
              onError={handleGoogleError}
            />
            {loginError && (
              <p
                className="hp-auth-error"
                style={{ color: "crimson", marginTop: "0.5rem" }}
              >
                {loginError}
              </p>
            )}
          </div>
        </div>

        <div className="hp-feature-cards">
          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ backgroundColor: "#ffdede" }}
            >
              BT
            </div>
            <h4>Black Tea Series</h4>
            <p className="feature-desc">
              Robust and classic. Add toppings or adjust sweetness.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ backgroundColor: "#deffd8" }}
            >
              GT
            </div>
            <h4>Green Tea Series</h4>
            <p className="feature-desc">
              Light and refreshing — perfect iced or hot.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon"
              style={{ backgroundColor: "#dedefd" }}
            >
              OT
            </div>
            <h4>Oolong Tea Series</h4>
            <p className="feature-desc">
              Smooth and balanced, a crowd favorite.
            </p>
          </div>
        </div>
      </main>

      <footer className="hp-footer">
        <div>© Team 21 — CSCE331</div>
      </footer>
    </div>
  );
}

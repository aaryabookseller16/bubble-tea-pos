import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useState, useEffect } from "react";
import "../App.css";
import "../styles/menu.css";
import "../styles/homepage.css";
import mainHero from "../assets/main.jpg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Homepage() {
  const navigate = useNavigate();

  const [loginError, setLoginError] = useState("");
  const [tempMax, setTempMax] = useState(null);
  const [tempMin, setTempMin] = useState(null);
  const [description, setDescription] = useState(""); 

  //hide weather, translate, contrast widgets for portal page
  useEffect(() => {
    document.body.classList.add('hide-widgets');
    return () => document.body.classList.remove('hide-widgets');
  }, []);

  const teaSeries = [
    "black tea",
    "green tea",
    "oolong tea",
    "your favorite drink",
  ];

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
      console.error(err);
      setLoginError(
        "Google login failed or you are not authorized as an employee."
      );
    }
  };

  const handleGoogleError = () => {
    setLoginError("Google login failed. Please try again.");
  };

  const getWeather = async () => {
    const url =
      "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/College Station/today?unitGroup=us&key=WR9D7J8XNUJC8R4EREPA8JPAM&contentType=json&include=days";

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Network response was not ok " + response.statusText);
      }

      const weatherData = await response.json();
      const todayWeather = weatherData.days[0];

      setTempMax(todayWeather.tempmax);
      setTempMin(todayWeather.tempmin);
      setDescription(todayWeather.description);
    } catch (error) {
      console.error("Fetch error: ", error);
    }
  };

  useEffect(() => {
    getWeather();
  }, []);

  const randomTea = teaSeries[Math.floor(Math.random() * teaSeries.length)];

  return (
    <div className="hp-root">
      {/* Top brand bar (translate + HC button live outside this component) */}
      <header className="hp-header">
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea</div>
        </div>
      </header>

      <main className="hp-home-main">
        {/* Big hero shell with image background */}
        <div
          className="hp-hero-shell"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(15,23,42,0.84), rgba(15,23,42,0.38)), url(${mainHero})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Left column: headline + CTAs + auth */}
          <section className="hp-hero-left">
            <h1 className="hp-hero-title">
              Fresh bubble tea,
              <br />
              made your way.
            </h1>

            <p className="hp-hero-sub">
              Fast ordering, simple customization, and a cashier flow built for
              busy bubble tea shops.
            </p>

            <div className="hp-cta-row">
              <Link to="/customerStart" className="cta-button primary">
                Start your order
              </Link>

              <Link to="/menuBoard" className="cta-button secondary">
                View full menu
              </Link>
            </div>

            <div className="hp-auth-panel">
              <div className="hp-auth-header">
                <h3>Staff Sign In</h3>
                <p className="hp-auth-sub">
                  Cashiers and baristas use your Texas A&amp;M Google account.
                </p>
              </div>

              <div className="hp-auth-row">
                <div className="hp-auth-section">
                  <span className="hp-auth-label">Cashier Login</span>
                  <GoogleLogin
                    onSuccess={(res) => handleGoogleSuccess(res, "cashier")}
                    onError={handleGoogleError}
                    shape="pill"
                    size="large"
                    theme="outline"
                    text="continue_with"
                    width="100%"
                  />
                </div>

                <div className="hp-auth-section">
                  <span className="hp-auth-label">Manager Login</span>
                  <GoogleLogin
                    onSuccess={(res) => handleGoogleSuccess(res, "manager")}
                    onError={handleGoogleError}
                    shape="pill"
                    size="large"
                    theme="outline"
                    text="continue_with"
                    width="100%"
                  />
                </div>
              </div>

              {loginError && <p className="hp-auth-error">{loginError}</p>}
            </div>
          </section>

          {/* Right column: weather + feature cards */}
          <aside className="hp-hero-right">
            <div className="hp-weather-card">
              {tempMax !== null && tempMin !== null ? (
                <>
                  <div className="hp-weather-header">
                    <span className="hp-weather-chip">College Station</span>
                    <span className="hp-weather-label">
                      Today&apos;s weather
                    </span>
                  </div>

                  <div className="hp-weather-temps">
                    <div>
                      <div className="hp-weather-temp-main">
                        {Math.round(tempMax)}°
                      </div>
                      <div className="hp-weather-temp-range">
                        High {Math.round(tempMax)}° • Low{" "}
                        {Math.round(tempMin)}°
                      </div>
                    </div>
                    <div className="hp-weather-description">
                      {description}
                    </div>
                  </div>

                  <div className="hp-weather-footer">
                    It&apos;s a good day for a cup of {randomTea}.
                  </div>
                </>
              ) : (
                <div className="hp-weather-loading">Loading weather...</div>
              )}
            </div>

            <div className="hp-feature-column">
              <div className="feature-card">
                <div className="feature-icon feature-icon-bt">BT</div>
                <div className="feature-text">
                  <h4>Black Tea Series</h4>
                  <p className="feature-desc">
                    Robust and classic. Add toppings or adjust sweetness.
                  </p>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-gt">GT</div>
                <div className="feature-text">
                  <h4>Green Tea Series</h4>
                  <p className="feature-desc">
                    Light and refreshing — perfect iced or hot.
                  </p>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon feature-icon-ot">OT</div>
                <div className="feature-text">
                  <h4>Oolong Tea Series</h4>
                  <p className="feature-desc">
                    Smooth and balanced, a crowd favorite.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="hp-footer">
        <div>© Team 21 — CSCE331</div>
      </footer>
    </div>
  );
}
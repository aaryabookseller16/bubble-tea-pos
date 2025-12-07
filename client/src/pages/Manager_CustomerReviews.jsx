import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { getCustomerFeedback } from "../services/managerService";
import "../styles/manager-customer-reviews.css";

export default function ManagerCustomerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getCustomerFeedback();
        if (mounted) {
          setReviews(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setError("Failed to load customer reviews.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!reviews.length) {
      return {
        count: 0,
        avgRating: null,
        dist: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };
    }
    const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;

    for (const r of reviews) {
      const rating = Number(r.rating);
      if (rating >= 1 && rating <= 5) {
        dist[rating] += 1;
        sum += rating;
      }
    }

    const validCount = Object.values(dist).reduce((a, b) => a + b, 0);
    const avgRating = validCount ? sum / validCount : null;

    return {
      count: reviews.length,
      avgRating,
      dist,
    };
  }, [reviews]);

  const renderStars = (rating) => {
    const n = Number(rating);
    if (!n || n < 1 || n > 5) return "—";
    return "★".repeat(n) + "☆".repeat(5 - n);
  };

  const formatDateTime = (value) => {
    if (!value) return "—";
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      return d.toLocaleString();
    } catch {
      return value;
    }
  };

  return (
    <div className="manager-reviews-page" style={{ minHeight: "100vh" }}>
      <header className="manager-reviews-header">
        <div>
          <h1>Customer Reviews</h1>
          <p>
            View recent feedback submitted after checkout to understand how
            customers feel about the store experience.
          </p>
        </div>
        <div>
          <Link to="/managerMenu" className="mm-btn mm-btn-secondary">
            ← Back to Manager Menu
          </Link>
        </div>
      </header>

      {error && (
        <div className="manager-reviews-error">
          {error}
        </div>
      )}

      {loading && <p>Loading reviews…</p>}

      {!loading && !error && (
        <>
          {/* Summary strip */}
          <section className="manager-reviews-summary">
            <div className="summary-card" style={{backgroundColor: 'white'}}>
              <div className="summary-label" >Total Responses</div>
              <div className="summary-value">{stats.count}</div>
            </div>
            <div className="summary-card" style={{backgroundColor: 'white'}}>
              <div className="summary-label">Average Rating</div>
              <div className="summary-value">
                {stats.avgRating
                  ? `${stats.avgRating.toFixed(1)} / 5`
                  : "—"}
              </div>
              {stats.avgRating && (
                <div className="summary-sub">
                  {renderStars(Math.round(stats.avgRating))}
                </div>
              )}
            </div>
            <div className="summary-card" style={{backgroundColor: 'white'}}>
              <div className="summary-label">Rating Breakdown</div>
              <div className="summary-breakdown">
                {[5, 4, 3, 2, 1].map((r) => (
                  <div key={r} className="summary-breakdown-row">
                    <span>{r}★</span>
                    <span>{stats.dist[r] || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Table of reviews */}
          <section className="manager-reviews-table-section">
            {reviews.length === 0 ? (
              <p>No feedback has been submitted yet.</p>
            ) : (
              <div className="manager-reviews-table-wrapper">
                <table className="manager-reviews-table">
                  <thead>
                    <tr>
                      <th style={{ width: "22%" }}>Date / Time</th>
                      <th style={{ width: "15%" }}>Rating</th>
                      <th>Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((rev) => (
                      <tr key={rev.id}>
                        <td>{formatDateTime(rev.orderdate)}</td>
                        <td>
                          <div className="rating-cell">
                            <span className="rating-stars">
                              {renderStars(rev.rating)}
                            </span>
                            <span className="rating-number">
                              {rev.rating ? `${rev.rating}/5` : "—"}
                            </span>
                          </div>
                        </td>
                        <td>
                          {rev.comments && rev.comments.trim().length > 0
                            ? rev.comments
                            : <span className="muted-text">No comments</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
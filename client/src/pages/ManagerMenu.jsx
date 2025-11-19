import React from "react";

export default function ManagerAnalyzeSales({ usage, sales }) {
  const totalUsageRows = usage.length;
  const totalUsageSum = usage.reduce((sum, row) => sum + Number(row.qty_used || 0), 0);
  const pageRevenue = sales.reduce((sum, row) => sum + Number(row.revenue || 0), 0);

  const maxSalesQty = sales.reduce(
    (max, row) => Math.max(max, Number(row.qty_sold || 0)),
    0
  );

  return (
    <div className="manager-analyze-sales-page">
      <section className="analytics-section">
        <h3 className="analytics-section-title">Product Usage</h3>
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity Used</th>
            </tr>
          </thead>
          <tbody>
            {usage.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.qty_used}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="usage-chart">
          {usage.map((u) => {
            const qty = Number(u.qty_used || 0);
            const pct = totalUsageSum > 0 ? (qty / totalUsageSum) * 100 : 0;
            return (
              <div key={u.id} className="usage-chart-row">
                <div className="usage-chart-label" title={u.name}>
                  {u.name}
                </div>
                <div className="usage-chart-bar-outer">
                  <div
                    className="usage-chart-bar-inner"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="usage-chart-value">{qty}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="analytics-section">
        <h3 className="analytics-section-title">Sales Report</h3>
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.qty_sold}</td>
                <td>{s.revenue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Sales Chart */}
      <section className="analytics-section">
        <h3 className="analytics-section-title">Sales Chart</h3>
        {sales.length === 0 ? (
          <p className="analytics-empty">No sales data to display.</p>
        ) : (
          <div className="usage-chart">
            {sales.map((s) => {
              const qty = Number(s.qty_sold || 0);
              const pct = maxSalesQty > 0 ? (qty / maxSalesQty) * 100 : 0;
              return (
                <div key={s.id} className="usage-chart-row">
                  <div className="usage-chart-label" title={s.name}>
                    {s.name}
                  </div>
                  <div className="usage-chart-bar-outer">
                    <div
                      className="usage-chart-bar-inner"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="usage-chart-value">{qty}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
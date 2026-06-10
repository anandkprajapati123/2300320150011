import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const TYPE_LOOKUP = {
  Placement: { label: "Vehicle Alert", className: "placement" },
  Result: { label: "Maintenance", className: "result" },
  Event: { label: "Trip Event", className: "event" },
};

const FILTERS = ["All", "Engine Temperature", "Result", "Event"];

const getNotificationTitle = (item) => {
  return (
    item.Title ||
    item.title ||
    item.Subject ||
    item.subject ||
    item.Message ||
    item.message ||
    item.Notification ||
    item.notification ||
    "Untitled notification"
  );
};

const getNotificationDetail = (item) => {
  return (
    item.Description ||
    item.description ||
    item.Body ||
    item.body ||
    item.Details ||
    item.details ||
    "No additional details available"
  );
};

function App() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get("http://localhost:5000/notifications");
        setNotifications(res.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.error ||
            err.message ||
            "Unable to load notifications."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const summary = useMemo(() => {
    const totals = {
      All: notifications.length,
      Placement: 0,
      Result: 0,
      Event: 0,
    };

    notifications.forEach((item) => {
      const type = item.Type;
      if (type in totals) totals[type] += 1;
    });

    return totals;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications
      .filter((item) => filter === "All" || item.Type === filter)
      .filter((item) => {
        if (!search.trim()) return true;

        const query = search.trim().toLowerCase();

        return (
          getNotificationTitle(item).toLowerCase().includes(query) ||
          getNotificationDetail(item).toLowerCase().includes(query) ||
          (item.Type || "").toLowerCase().includes(query)
        );
      });
  }, [notifications, filter, search]);

  const visibleNotifications = filteredNotifications.slice(0, 20);

  const reloadData = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axios.get("http://localhost:5000/notifications");
      setNotifications(res.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "Unable to reload notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard__hero">
        <div>
          <p className="eyebrow">Fleet Operations</p>

          <h1>Fleet Notification Dashboard</h1>

          <p className="hero__subtitle">
            A centralized platform to monitor vehicle alerts, maintenance
            schedules, trip events, and operational notifications in real
            time.
          </p>
        </div>

        <div className="dashboard__action-panel">
          <button className="button button--primary" onClick={reloadData}>
            Refresh Data
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <p className="stat-card__label">Total Fleet Alerts</p>
          <strong>{summary.All}</strong>
          <span className="stat-card__hint">
            Live notifications from fleet services
          </span>
        </article>

        <article className="stat-card">
          <p className="stat-card__label">Vehicle Alerts</p>
          <strong>{summary.Placement}</strong>
          <span className="stat-card__hint">
            Critical vehicle notifications
          </span>
        </article>

        <article className="stat-card">
          <p className="stat-card__label">Maintenance Updates</p>
          <strong>{summary.Result}</strong>
          <span className="stat-card__hint">
            Service and maintenance schedules
          </span>
        </article>

        <article className="stat-card">
          <p className="stat-card__label">Trip Events</p>
          <strong>{summary.Event}</strong>
          <span className="stat-card__hint">
            Route and journey related updates
          </span>
        </article>
      </div>

      <section className="dashboard__controls">
        <div className="search-panel">
          <label className="search-label" htmlFor="search">
            Search Fleet Notifications
          </label>

          <input
            id="search"
            className="search-input"
            type="search"
            placeholder="Search alerts, maintenance updates, or trip events"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="filter-panel">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              className={`filter-chip ${
                filter === option ? "filter-chip--active" : ""
              }`}
              onClick={() => setFilter(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </section>

      <section className="table-panel">
        <div className="table-panel__header">
          <div>
            <h2>Fleet Notifications</h2>

            <p className="table-panel__meta">
              Showing {visibleNotifications.length} of{" "}
              {filteredNotifications.length} matching results.
            </p>
          </div>

          <span className="badge badge--info">
            Live Fleet Feed
          </span>
        </div>

        {loading ? (
          <div className="table-empty">
            Loading fleet notification data...
          </div>
        ) : error ? (
          <div className="table-empty table-empty--error">{error}</div>
        ) : visibleNotifications.length === 0 ? (
          <div className="table-empty">
            No fleet notifications match your filters.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="notification-table">
              <thead>
                <tr>
                  <th>Notification</th>
                  <th>Category</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {visibleNotifications.map((item, index) => {
                  const typeMeta =
                    TYPE_LOOKUP[item.Type] || {
                      label: item.Type || "Unknown",
                      className: "unknown",
                    };

                  return (
                    <tr
                      key={`${item.id || item.Timestamp || index}-${index}`}
                    >
                      <td>
                        <div className="notification-title">
                          {getNotificationTitle(item)}
                        </div>

                        <div className="notification-subtitle">
                          {getNotificationDetail(item)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`type-pill ${typeMeta.className}`}
                        >
                          {typeMeta.label}
                        </span>
                      </td>

                      <td>
                        {item.Timestamp
                          ? new Date(item.Timestamp).toLocaleString()
                          : "Unknown"}
                      </td>

                      <td>
                        {item.Status || item.status || "Active"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
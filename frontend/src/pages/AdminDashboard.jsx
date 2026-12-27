
import { useCallback, useEffect, useState } from "react";

import {
  Users,
  Ticket,
  Clock,
  CheckCircle,
  XCircle,
  LogOut,
  RefreshCw,
  Search,
  Hash,
  User,
  Save,
  Activity,
  ShieldCheck,
  Settings,
  History,
  LayoutDashboard
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  getDashboardStats,
  getQueue,
  serveNext,
  completeToken,
  getQueueHistory,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getSettings,
  updateSettings
} from "../services/adminService";

import "./AdminDashboard.css";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [queue, setQueue] = useState([]);
  const [history, setHistory] = useState([]);
  const [users, setUsers] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");

  const [averageServiceTime, setAverageServiceTime] = useState(15);
  const [durationInput, setDurationInput] = useState("15");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingDuration, setSavingDuration] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // =================================
  // LOAD DASHBOARD DATA
  // =================================

  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const [
        statsData,
        queueData,
        historyData,
        usersData,
        settingsData
      ] = await Promise.all([
        getDashboardStats(),
        getQueue(),
        getQueueHistory(),
        getAllUsers(),
        getSettings()
      ]);

      setStats(statsData.stats || statsData);

      setQueue(
        queueData.tokens || queueData.queue || []
      );

      setHistory(
        historyData.tokens || historyData.history || []
      );

      setUsers(usersData.users || []);

      const savedDuration =
        settingsData.settings?.averageServiceTime || 15;

      setAverageServiceTime(savedDuration);
      setDurationInput(String(savedDuration));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // =================================
  // REFRESH
  // =================================

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
  };

  // =================================
  // QUEUE DATA
  // =================================

  const currentServing = queue.find(
    (token) => token.status === "serving"
  );

  const nextCustomer = queue.find(
    (token) => token.status === "waiting"
  );

  const waitingCustomers = queue.filter(
    (token) => token.status === "waiting"
  );

  const servingCount = queue.filter(
    (token) => token.status === "serving"
  ).length;

  // =================================
  // SAVE SERVICE DURATION
  // =================================

  const handleSaveDuration = async () => {
    const duration = Number(durationInput);

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 240
    ) {
      setError(
        "Enter a whole number between 1 and 240 minutes."
      );
      return;
    }

    try {
      setError("");
      setMessage("");
      setSavingDuration(true);

      await updateSettings({
        averageServiceTime: duration
      });

      setAverageServiceTime(duration);

      await loadDashboard();

      setMessage(
        `Average service duration updated to ${duration} minutes.`
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update service duration."
      );
    } finally {
      setSavingDuration(false);
    }
  };

  // =================================
  // SERVE NEXT CUSTOMER
  // =================================

  const handleServeNext = async () => {
    try {
      setError("");
      setMessage("");

      await serveNext();

      setMessage("Next customer is now being served.");

      await loadDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to serve next customer."
      );
    }
  };

  // =================================
  // COMPLETE CUSTOMER
  // =================================

  const handleComplete = async (id) => {
    try {
      setError("");
      setMessage("");

      await completeToken(id);

      setMessage(
        "Customer service completed successfully."
      );

      await loadDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete customer service."
      );
    }
  };

  // =================================
  // UPDATE USER ROLE
  // =================================

  const handleRoleChange = async (id, role) => {
    try {
      setError("");
      setMessage("");

      // Pass role as a string, not { role }
      await updateUserRole(id, role);

      setMessage("User role updated successfully.");

      await loadDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update user role."
      );

      await loadDashboard();
    }
  };

  // =================================
  // DELETE USER
  // =================================

  const handleDeleteUser = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteUser(id);

      setMessage("User deleted successfully.");

      await loadDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete user."
      );
    }
  };

  // =================================
  // LOGOUT
  // =================================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // =================================
  // FILTER USERS
  // =================================

  const filteredUsers = users.filter((item) =>
    `${item.name || ""} ${item.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =================================
  // CUSTOMER CARD
  // =================================

  const CustomerCard = ({ token, type }) => (
    <div className="admin-token-card">
      <div className="admin-token-info">
        <h3>
          <Hash size={18} />
          Token #{token.tokenNumber ?? "N/A"}
        </h3>

        <p>
          <User size={16} />
          Customer: {token.customer?.name || "Customer"}
        </p>

        <p>Service: {token.serviceType}</p>

        <p>
          <Clock size={16} />
          {type === "serving"
            ? "Currently being served"
            : `Estimated wait: ${token.estimatedWaitTime ?? 0} minutes`}
        </p>
      </div>

      <div className="admin-token-actions">
        <span className={`admin-status ${token.status}`}>
          {token.status}
        </span>

        {type === "serving" && (
          <button
            className="admin-primary-btn"
            onClick={() => handleComplete(token._id)}
          >
            <CheckCircle size={16} />
            Complete Token
          </button>
        )}
      </div>
    </div>
  );

  // =================================
  // MAIN UI
  // =================================

  return (
    <div className="admin-page">

      {/* NAVBAR */}

      <header className="admin-navbar">

        <Link to="/" className="admin-logo">
          <div className="admin-logo-icon">
            <Ticket size={23} />
          </div>

          <span>
            QueueLess
            <small>ADMIN PANEL</small>
          </span>
        </Link>

        <div className="admin-user-area">
          <div className="admin-user-avatar">
            <ShieldCheck size={20} />
          </div>

          <div className="admin-user-details">
            <strong>{user?.name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>

          <button
            onClick={handleLogout}
            className="admin-logout-btn"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

      </header>

      <main className="admin-container">

        {/* PAGE HEADING */}

        <div className="admin-heading">

          <div>
            <span className="admin-heading-label">
              MANAGEMENT CENTER
            </span>

            <h1>Admin Dashboard</h1>

            <p>
              Monitor queues, manage customers and control services.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            className="admin-refresh-btn"
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-spin" : ""}
            />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

        </div>

        {/* ALERTS */}

        {message && (
          <div className="admin-alert success">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="admin-alert error">
            <XCircle size={18} />
            {error}
          </div>
        )}

        {/* NAVIGATION TABS */}

        <nav className="admin-tabs">

          <button
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>

          <button
            className={activeTab === "queue" ? "active" : ""}
            onClick={() => setActiveTab("queue")}
          >
            <Clock size={18} />
            Queue
            <span className="admin-tab-count">
              {queue.length}
            </span>
          </button>

          <button
            className={activeTab === "users" ? "active" : ""}
            onClick={() => setActiveTab("users")}
          >
            <Users size={18} />
            Users
          </button>

          <button
            className={activeTab === "history" ? "active" : ""}
            onClick={() => setActiveTab("history")}
          >
            <History size={18} />
            History
          </button>

        </nav>

        {/* LOADING */}

        {loading ? (

          <div className="admin-loading">
            <RefreshCw size={27} className="admin-spin" />
            <p>Loading dashboard...</p>
          </div>

        ) : (

          <>

            {/* =================================
                OVERVIEW TAB
            ================================= */}

            {activeTab === "overview" && (

              <section className="admin-content">

                <div className="admin-section-heading">
                  <div>
                    <h2>Overview Statistics</h2>
                    <p>Current system performance at a glance.</p>
                  </div>

                  <Activity size={27} />
                </div>

                {/* STATISTICS */}

                <div className="admin-stats-grid">

                  <div className="admin-stat-card blue">
                    <div className="admin-stat-icon">
                      <Users size={23} />
                    </div>

                    <div>
                      <p>Total Customers</p>
                      <h2>{stats.totalCustomers ?? 0}</h2>
                    </div>
                  </div>

                  <div className="admin-stat-card purple">
                    <div className="admin-stat-icon">
                      <Ticket size={23} />
                    </div>

                    <div>
                      <p>Total Tokens</p>
                      <h2>{stats.totalTokens ?? 0}</h2>
                    </div>
                  </div>

                  <div className="admin-stat-card orange">
                    <div className="admin-stat-icon">
                      <Clock size={23} />
                    </div>

                    <div>
                      <p>Waiting</p>
                      <h2>{stats.waiting ?? 0}</h2>
                    </div>
                  </div>

                  <div className="admin-stat-card green">
                    <div className="admin-stat-icon">
                      <CheckCircle size={23} />
                    </div>

                    <div>
                      <p>Completed</p>
                      <h2>{stats.completed ?? 0}</h2>
                    </div>
                  </div>

                </div>

                {/* QUEUE MANAGEMENT */}

                <section className="admin-panel">

                  <div className="admin-panel-heading">
                    <div>
                      <h2>Queue Management</h2>
                      <p>
                        Control customer service and waiting time.
                      </p>
                    </div>

                    <Settings size={24} />
                  </div>

                  {/* SERVICE DURATION */}

                  <div className="admin-settings-card">

                    <h3>
                      <Clock size={19} />
                      Average Service Duration
                    </h3>

                    <p>
                      Set the estimated time required for each customer.
                    </p>

                    <div className="admin-duration-row">

                      <select
                        value={
                          ["10", "15", "20", "30"].includes(durationInput)
                            ? durationInput
                            : "custom"
                        }
                        onChange={(e) => {
                          if (e.target.value !== "custom") {
                            setDurationInput(e.target.value);
                          }
                        }}
                      >
                        <option value="10">10 minutes</option>
                        <option value="15">15 minutes</option>
                        <option value="20">20 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="custom">Custom duration</option>
                      </select>

                      <input
                        type="number"
                        min="1"
                        max="240"
                        value={durationInput}
                        onChange={(e) =>
                          setDurationInput(e.target.value)
                        }
                        placeholder="Minutes"
                      />

                      <button
                        className="admin-primary-btn"
                        onClick={handleSaveDuration}
                        disabled={savingDuration}
                      >
                        <Save size={17} />
                        {savingDuration ? "Saving..." : "Save Duration"}
                      </button>

                    </div>

                    <div className="admin-current-duration">
                      Current duration:
                      <strong>{averageServiceTime} minutes</strong>
                    </div>

                  </div>

                  {/* CURRENT CUSTOMER */}

                  <div className="admin-queue-block">

                    <div className="admin-queue-title">
                      <h3>
                        <CheckCircle size={19} />
                        Now Serving
                      </h3>

                      <span className="admin-live-label">
                        LIVE
                      </span>
                    </div>

                    {currentServing ? (

                      <CustomerCard
                        token={currentServing}
                        type="serving"
                      />

                    ) : (

                      <div className="admin-empty">
                        No customer is currently being served.
                      </div>

                    )}

                  </div>

                  {/* NEXT CUSTOMER */}

                  <div className="admin-queue-block">

                    <div className="admin-queue-title">
                      <h3>
                        <Clock size={19} />
                        Next Customer
                      </h3>
                    </div>

                    {nextCustomer ? (

                      <CustomerCard
                        token={nextCustomer}
                        type="waiting"
                      />

                    ) : (

                      <div className="admin-empty">
                        No customers are waiting.
                      </div>

                    )}

                    <button
                      className="admin-primary-btn serve-next-btn"
                      onClick={handleServeNext}
                      disabled={Boolean(currentServing) || !nextCustomer}
                    >
                      <Ticket size={18} />
                      Serve Next Token
                    </button>

                    {currentServing && (
                      <p className="admin-help-text">
                        Complete the current customer before serving the next one.
                      </p>
                    )}

                  </div>

                  {/* SUMMARY */}

                  <div className="admin-queue-summary">

                    <div>
                      <span>Waiting Customers</span>
                      <strong>{waitingCustomers.length}</strong>
                    </div>

                    <div>
                      <span>Currently Serving</span>
                      <strong>{servingCount}</strong>
                    </div>

                    <div>
                      <span>Service Duration</span>
                      <strong>{averageServiceTime} min</strong>
                    </div>

                  </div>

                </section>

              </section>

            )}

            {/* =================================
                QUEUE TAB
            ================================= */}

            {activeTab === "queue" && (

              <section className="admin-panel">

                <div className="admin-section-heading">
                  <div>
                    <h2>Current Queue</h2>
                    <p>View all active customer tokens.</p>
                  </div>

                  <span className="admin-count-badge">
                    {queue.length} Tokens
                  </span>
                </div>

                {queue.length === 0 ? (

                  <div className="admin-empty">
                    No tokens in the current queue.
                  </div>

                ) : (

                  <div className="admin-list">

                    {queue.map((token, index) => (

                      <div className="admin-token-card" key={token._id}>

                        <div className="admin-token-info">

                          <h3>
                            <Hash size={18} />
                            Token #{token.tokenNumber ?? "N/A"}
                          </h3>

                          <p>
                            <User size={15} />
                            Customer: {token.customer?.name || "Customer"}
                          </p>

                          <p>Service: {token.serviceType}</p>

                          <p>
                            <Users size={15} />
                            Queue Position: {
                              token.status === "waiting"
                                ? index + 1
                                : "Currently Serving"
                            }
                          </p>

                          <p>
                            <Clock size={15} />
                            Estimated Wait: {
                              token.status === "waiting"
                                ? `${token.estimatedWaitTime ?? 0} minutes`
                                : "Being served"
                            }
                          </p>

                        </div>

                        <div className="admin-token-actions">

                          <span className={`admin-status ${token.status}`}>
                            {token.status}
                          </span>

                          {token.status === "serving" && (
                            <button
                              className="admin-primary-btn"
                              onClick={() => handleComplete(token._id)}
                            >
                              <CheckCircle size={16} />
                              Complete
                            </button>
                          )}

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            )}

            {/* =================================
                USERS TAB
            ================================= */}

            {activeTab === "users" && (

              <section className="admin-panel">

                <div className="admin-section-heading">
                  <div>
                    <h2>Manage Users</h2>
                    <p>Search users and manage their access roles.</p>
                  </div>

                  <span className="admin-count-badge">
                    {users.length} Users
                  </span>
                </div>

                {/* SEARCH */}

                <div className="admin-search">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {/* USERS LIST */}

                {filteredUsers.length === 0 ? (

                  <div className="admin-empty">
                    No users found.
                  </div>

                ) : (

                  <div className="admin-list">

                    {filteredUsers.map((item) => (

                      <div className="admin-token-card" key={item._id}>

                        <div className="admin-token-info">

                          <h3>
                            <User size={18} />
                            {item.name}
                          </h3>

                          <p>{item.email}</p>

                        </div>

                        <div className="admin-token-actions">

                          <select
                            className="admin-role-select"
                            value={item.role}
                            disabled={item._id === user?._id}
                            onChange={(e) =>
                              handleRoleChange(
                                item._id,
                                e.target.value
                              )
                            }
                          >
                            <option value="customer">Customer</option>
                            <option value="admin">Admin</option>
                          </select>

                          {item._id !== user?._id && (
                            <button
                              className="admin-delete-btn"
                              onClick={() =>
                                handleDeleteUser(item._id)
                              }
                            >
                              <XCircle size={16} />
                              Delete
                            </button>
                          )}

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            )}

            {/* =================================
                HISTORY TAB
            ================================= */}

            {activeTab === "history" && (

              <section className="admin-panel">

                <div className="admin-section-heading">
                  <div>
                    <h2>Queue History</h2>
                    <p>Review completed and cancelled tokens.</p>
                  </div>

                  <span className="admin-count-badge">
                    {history.length} Records
                  </span>
                </div>

                {history.length === 0 ? (

                  <div className="admin-empty">
                    No queue history available.
                  </div>

                ) : (

                  <div className="admin-list">

                    {history.map((token) => (

                      <div className="admin-token-card" key={token._id}>

                        <div className="admin-token-info">

                          <h3>
                            <Hash size={18} />
                            Token #{token.tokenNumber}
                          </h3>

                          <p>
                            Customer: {token.customer?.name || "Customer"}
                          </p>

                          <p>
                            Service: {token.serviceType}
                          </p>

                        </div>

                        <span className={`admin-status ${token.status}`}>
                          {token.status}
                        </span>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            )}

          </>

        )}

      </main>

    </div>
  );
}

export default AdminDashboard;

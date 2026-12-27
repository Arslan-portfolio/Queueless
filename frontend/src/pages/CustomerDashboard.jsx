
import { useEffect, useState, useCallback } from "react";

import {
  Ticket,
  Clock,
  RefreshCw,
  LogOut,
  PlusCircle,
  XCircle,
  Users,
  Hash,
  Radio,
  Activity,
  CheckCircle
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  generateToken,
  getMyTokens,
  getTokenStatus,
  cancelToken
} from "../services/tokenService";

import "./Dashboard.css";

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tokens, setTokens] = useState([]);
  const [serviceType, setServiceType] = useState("General");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const loadTokens = useCallback(async () => {
    try {
      setError("");

      const data = await getMyTokens();

      const updatedTokens = await Promise.all(
        (data.tokens || []).map(async (token) => {
          try {
            const statusData = await getTokenStatus(token._id);

            return {
              ...token,
              ...statusData.token
            };
          } catch {
            return token;
          }
        })
      );

      setTokens(updatedTokens);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load tokens. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTokens();

    const interval = setInterval(() => {
      loadTokens();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadTokens]);

  const handleGenerateToken = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setError("");
      setMessage("");

      const response = await generateToken({ serviceType });

      setMessage(
        `Token #${response.token.tokenNumber} generated successfully!`
      );

      await loadTokens();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Token generation failed. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCancelToken = async (id) => {
    try {
      setError("");
      setMessage("");

      await cancelToken(id);

      setMessage("Token cancelled successfully.");

      await loadTokens();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel this token."
      );
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const waitingCount = tokens.filter(
    (token) => token.status === "waiting"
  ).length;

  const servingCount = tokens.filter(
    (token) => token.status === "serving"
  ).length;

  const completedCount = tokens.filter(
    (token) => token.status === "completed"
  ).length;

  const activeToken = tokens.find(
    (token) => token.status === "waiting" ||
               token.status === "serving"
  );

  const currentServingToken = activeToken?.currentServingToken;

  const peopleAhead = activeToken?.status === "waiting"
    ? activeToken.peopleAhead ?? 0
    : 0;

  const estimatedWait = activeToken?.status === "waiting"
    ? activeToken.estimatedWaitTime ?? 0
    : 0;

  const progress = activeToken?.status === "serving"
    ? 100
    : activeToken?.status === "waiting"
      ? Math.min(
          95,
          Math.max(
            5,
            100 / (peopleAhead + 1)
          )
        )
      : 0;

  return (
    <div className="dashboard-page">

      <header className="dashboard-navbar">

        <Link to="/" className="logo">
          <div className="logo-icon">
            <Ticket size={22} />
          </div>
          QueueLess
        </Link>

        <div className="dashboard-user">
          <span>Welcome, {user?.name || "Customer"}</span>

          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={17} />
            Logout
          </button>
        </div>

      </header>

      <main className="dashboard-container">

        <div className="dashboard-heading">
          <div>
            <h1>Customer Dashboard</h1>
            <p>Manage your tokens and track your queue.</p>
          </div>

          <button onClick={loadTokens} className="refresh-btn">
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* LIVE QUEUE DISPLAY */}

        <section className="live-queue-section">

          <div className="live-queue-heading">
            <div>
              <span className="live-indicator">
                <span className="live-dot"></span>
                LIVE QUEUE
              </span>

              <h2>Your Queue Status</h2>
              <p>Track your token in real time.</p>
            </div>

            <Activity size={30} />
          </div>

          {loading ? (
            <div className="empty-message">
              Loading live queue...
            </div>
          ) : !activeToken ? (
            <div className="queue-empty-card">
              <Ticket size={40} />
              <h3>No Active Token</h3>
              <p>Generate a token to join the queue.</p>
            </div>
          ) : (
            <div className="live-queue-grid">

              {/* NOW SERVING */}

              <div className="live-queue-card serving-live-card">

                <div className="live-card-top">
                  <span>NOW SERVING</span>
                  <Radio size={21} />
                </div>

                <div className="live-token-number">
                  {currentServingToken != null
                    ? `#${currentServingToken}`
                    : "Waiting"}
                </div>

                <p>
                  {currentServingToken != null
                    ? "This customer is currently being served"
                    : "No customer is currently being served"}
                </p>

                <div className="serving-animation-line"></div>

              </div>

              {/* YOUR TOKEN */}

              <div className={`live-queue-card your-token-live-card ${
                activeToken.status === "serving"
                  ? "your-token-serving"
                  : ""
              }`}>

                <div className="live-card-top">
                  <span>YOUR TOKEN</span>
                  <Ticket size={21} />
                </div>

                <div className="live-token-number">
                  #{activeToken.tokenNumber}
                </div>

                <p>{activeToken.serviceType}</p>

                <span className={`status-badge ${activeToken.status}`}>
                  {activeToken.status === "serving"
                    ? "Now Being Served"
                    : activeToken.status}
                </span>

              </div>

              {/* WAITING TIME */}

              <div className="live-queue-card waiting-live-card">

                <div className="live-card-top">
                  <span>ESTIMATED WAIT</span>
                  <Clock size={21} />
                </div>

                <div className="live-token-number">
                  {activeToken.status === "serving"
                    ? "0"
                    : estimatedWait}
                  <small> min</small>
                </div>

                <p>Estimated waiting time</p>

                <div className="waiting-details">
                  <Users size={18} />
                  <span>
                    {peopleAhead} people ahead of you
                  </span>
                </div>

              </div>

              {/* QUEUE PROGRESS */}

              <div className="live-queue-card progress-live-card">

                <div className="live-card-top">
                  <span>QUEUE PROGRESS</span>
                  <CheckCircle size={21} />
                </div>

                <div className="progress-percentage">
                  {Math.round(progress)}%
                </div>

                <div className="queue-progress-track">
                  <div
                    className="queue-progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                <p>
                  {activeToken.status === "serving"
                    ? "Your turn has arrived!"
                    : "Moving towards your turn"}
                </p>

              </div>

            </div>
          )}

          <p className="live-update-note">
            <RefreshCw size={14} />
            Queue status automatically refreshes every 10 seconds.
          </p>

        </section>

        {/* STATISTICS */}

        <section className="dashboard-stats">

          <div className="dashboard-stat-card">
            <Ticket />
            <div>
              <h2>{tokens.length}</h2>
              <p>Total Tokens</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <Clock />
            <div>
              <h2>{waitingCount}</h2>
              <p>Waiting</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <RefreshCw />
            <div>
              <h2>{servingCount}</h2>
              <p>Currently Serving</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <CheckCircle />
            <div>
              <h2>{completedCount}</h2>
              <p>Completed</p>
            </div>
          </div>

        </section>

        {/* GENERATE TOKEN */}

        <section className="generate-section">

          <h2>Generate New Token</h2>
          <p>Select a service to join the queue.</p>

          <form onSubmit={handleGenerateToken}>

            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="General">General Service</option>
              <option value="Consultation">Consultation</option>
              <option value="Document">Document Service</option>
              <option value="Payment">Payment Service</option>
            </select>

            <button type="submit" disabled={creating}>
              <PlusCircle size={18} />
              {creating ? "Generating..." : "Generate Token"}
            </button>

          </form>

        </section>

        {/* MY TOKENS */}

        <section className="tokens-section">

          <div className="section-title">
            <h2>My Tokens</h2>
            <span>{tokens.length} Tokens</span>
          </div>

          {loading ? (
            <p className="empty-message">Loading your tokens...</p>
          ) : tokens.length === 0 ? (

            <div className="empty-message">
              <Ticket size={35} />
              <h3>No Tokens Yet</h3>
              <p>Generate your first token to join the queue.</p>
            </div>

          ) : (

            <div className="token-list">

              {tokens.map((token) => (

                <div className="token-card" key={token._id}>

                  <div className="token-info">

                    <h3>
                      <Hash size={19} />
                      Token #{token.tokenNumber ?? "N/A"}
                    </h3>

                    <p>Service: {token.serviceType}</p>

                    <p>
                      <Users size={16} />
                      People Ahead: {
                        token.status === "waiting"
                          ? token.peopleAhead ?? 0
                          : 0
                      }
                    </p>

                    <p>
                      <Clock size={16} />
                      Estimated Wait: {
                        token.status === "waiting"
                          ? `${token.estimatedWaitTime ?? 0} minutes`
                          : "0 minutes"
                      }
                    </p>

                  </div>

                  <div className="token-actions">

                    <span className={`status-badge ${token.status}`}>
                      {token.status}
                    </span>

                    {token.status === "waiting" && (
                      <button
                        className="cancel-btn"
                        onClick={() => handleCancelToken(token._id)}
                      >
                        <XCircle size={16} />
                        Cancel
                      </button>
                    )}

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default CustomerDashboard;

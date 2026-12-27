
import { useState } from "react";

import {
  Clock,
  Users,
  Ticket,
  ArrowRight,
  CheckCircle,
  Menu,
  X,
  Zap,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

// =====================================
// HOME PAGE
// =====================================

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app">

      <nav className="navbar">

        <Link to="/" className="logo">
          <div className="logo-icon">
            <Ticket size={23} />
          </div>
          QueueLess
        </Link>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">
            Login
          </Link>

          <Link to="/register" className="primary-btn">
            Get Started <ArrowRight size={17} />
          </Link>
        </div>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </nav>

      <main>

        <section className="hero" id="home">

          <div className="hero-content">

            <div className="tag">
              <Zap size={15} />
              SMART QUEUE MANAGEMENT
            </div>

            <h1>
              Skip the Wait.
              <br />
              <span>Save Your Time.</span>
            </h1>

            <p>
              No more standing in long queues.
              Get your digital token, track your position
              and enjoy a smarter waiting experience
              with QueueLess.
            </p>

            <div className="hero-buttons">

              <Link to="/register" className="primary-btn big-btn">
                Get Your Token <ArrowRight size={19} />
              </Link>

              <a href="#features" className="secondary-btn">
                Explore Features
              </a>

            </div>

            <div className="trust">
              <CheckCircle size={18} />
              Smart, Fast and Hassle-Free Queue Experience
            </div>

          </div>

          <div className="hero-visual">

            <div className="floating-card top-card">
              <span className="live-dot"></span>
              LIVE QUEUE STATUS
            </div>

            <div className="queue-card">

              <div className="queue-header">

                <div>
                  <span className="muted">YOUR TOKEN</span>
                  <h2>#A-024</h2>
                </div>

                <div className="ticket-icon">
                  <Ticket size={25} />
                </div>

              </div>

              <div className="queue-divider"></div>

              <div className="queue-stats">

                <div>
                  <span className="muted">People Ahead</span>
                  <h3>03</h3>
                </div>

                <div>
                  <span className="muted">Wait Time</span>
                  <h3>~12 min</h3>
                </div>

              </div>

              <div className="progress-label">
                <span>Queue Progress</span>
                <span>75%</span>
              </div>

              <div className="progress-bar">
                <div></div>
              </div>

              <div className="serving">
                <span className="live-dot"></span>
                Now Serving: <strong>A-021</strong>
              </div>

            </div>

            <div className="floating-card bottom-card">

              <div className="success-icon">
                <CheckCircle size={20} />
              </div>

              <div>
                <strong>Token Generated!</strong>
                <span>You're in the queue.</span>
              </div>

            </div>

          </div>

        </section>

        <section className="stats">

          <div>
            <Users />
            <h2>Smart</h2>
            <p>Queue Management</p>
          </div>

          <div>
            <Clock />
            <h2>Real-Time</h2>
            <p>Queue Tracking</p>
          </div>

          <div>
            <Ticket />
            <h2>Digital</h2>
            <p>Token Generation</p>
          </div>

          <div>
            <ShieldCheck />
            <h2>Secure</h2>
            <p>User Experience</p>
          </div>

        </section>

        <section className="features" id="features">

          <div className="section-heading">
            <span>OUR FEATURES</span>

            <h2>
              Everything You Need for a Better Queue
            </h2>

            <p>
              Simple tools that make waiting easier and faster.
            </p>
          </div>

          <div className="feature-grid">

            <div className="feature-card">
              <div className="feature-icon">
                <Ticket />
              </div>

              <h3>Digital Token</h3>

              <p>
                Generate your token online without
                standing in a physical line.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Clock />
              </div>

              <h3>Live Tracking</h3>

              <p>
                Track your current queue position
                and estimated waiting time.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Smartphone />
              </div>

              <h3>Easy Access</h3>

              <p>
                Use a simple interface to manage
                your queue from anywhere.
              </p>
            </div>

          </div>

        </section>

        <section className="how-section" id="how">

          <div className="section-heading">
            <span>HOW IT WORKS</span>
            <h2>Three Simple Steps</h2>
          </div>

          <div className="steps">

            <div>
              <span>01</span>
              <h3>Register</h3>
              <p>Create your account to get started.</p>
            </div>

            <div>
              <span>02</span>
              <h3>Get a Token</h3>
              <p>Choose a service and generate a token.</p>
            </div>

            <div>
              <span>03</span>
              <h3>Track & Visit</h3>
              <p>
                Monitor your queue and visit
                when your turn comes.
              </p>
            </div>

          </div>

        </section>

        <section className="about-section" id="about">

          <h2>Waiting Shouldn't Waste Your Day.</h2>

          <p>
            QueueLess makes queue management
            simple, organized and efficient.
          </p>

          <Link to="/register" className="primary-btn">
            Get Started <ArrowRight size={17} />
          </Link>

        </section>

      </main>

      <footer>

        <Link to="/" className="logo">
          <div className="logo-icon">
            <Ticket size={21} />
          </div>
          QueueLess
        </Link>

        <p>
          © 2026 QueueLess. Smart Waiting Starts Here.
        </p>

      </footer>

    </div>
  );
}

// =====================================
// MAIN APP WITH ROUTING
// =====================================

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Home Page */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer Protected Route */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["customer"]} />
          }
        >
          <Route
            path="/customer-dashboard"
            element={<CustomerDashboard />}
          />
        </Route>

        {/* Admin Protected Route */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin"]} />
          }
        >
          <Route
            path="/admin-dashboard"
            element={<AdminDashboard />}
          />
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Home />} />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
  
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Home, BookOpen, Layers, Info, PhoneCall, User, LogOut, LogIn, UserPlus, Shield } from "lucide-react";
import smvecHeaderLogo from "../assets/smvec-header-logo.svg";
import smvecLogo from "../assets/smvec-logo.svg";
import "./navbar.css";

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const token = localStorage.getItem("authToken");
  const role = localStorage.getItem("role");
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    setDrawerOpen(false);
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Shortened Compact Top Bar (52px) */}
      <header className="smvec-compact-topbar d-flex align-items-center">
        <div className="container-fluid px-3 d-flex align-items-center justify-content-between">
          
          {/* Left: 3-Lines Hamburger Menu + Brand */}
          <div className="d-flex align-items-center gap-3">
            <button
              className="topbar-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Navigation Menu"
            >
              <Menu size={24} />
            </button>

            <Link className="topbar-brand" to="/">
              <div className="bg-white p-1 rounded d-flex align-items-center justify-content-center shadow-sm">
                <img src={smvecLogo} alt="SMVEC Crest" className="topbar-logo" style={{ height: "26px", width: "auto" }} />
              </div>
              <div>
                <div className="topbar-title">SMVEC Digital Library</div>
                <div className="topbar-sub">Dept. of Information Technology</div>
              </div>
            </Link>
          </div>

          {/* Right: User Account / Login Quick Buttons */}
          <div className="d-flex align-items-center gap-2">
            {token ? (
              <div className="dropdown">
                <button
                  className="btn btn-sm text-white border-0 d-flex align-items-center gap-1.5 py-1 px-2.5 rounded"
                  style={{ background: "#DBA328", color: "#1e2454", fontWeight: "700", fontSize: "0.82rem" }}
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <User size={15} /> My Account
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0" style={{ background: "#35429A" }}>
                  <li>
                    <Link className="dropdown-item text-white small" to="/user">
                      <User size={14} className="me-2 text-warning" /> Student Dashboard
                    </Link>
                  </li>
                  {(role === "admin" || role === "librarian") && (
                    <li>
                      <Link className="dropdown-item text-warning small" to="/admin">
                        <Shield size={14} className="me-2" /> Admin Workspace
                      </Link>
                    </li>
                  )}
                  <li><hr className="dropdown-divider border-secondary" /></li>
                  <li>
                    <button className="dropdown-item text-white small" onClick={handleLogout}>
                      <LogOut size={14} className="me-2 text-danger" /> Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-1.5">
                <Link className="btn btn-sm text-white px-2.5 py-1 border border-white border-opacity-50 small fw-semibold" to="/login">
                  Login
                </Link>
                <Link className="btn btn-sm px-2.5 py-1 small fw-bold" style={{ background: "#DBA328", color: "#0f172a" }} to="/register">
                  Register
                </Link>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Slide-out Left Sidebar Drawer */}
      <div
        className={`drawer-backdrop ${drawerOpen ? "open" : ""}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`left-sidebar-drawer ${drawerOpen ? "open" : ""}`}>
        {/* Drawer Header */}
        <div className="drawer-header">
          <div className="d-flex align-items-center gap-2">
            <div className="bg-white p-1 rounded d-flex align-items-center justify-content-center shadow-sm">
              <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "28px", width: "auto" }} />
            </div>
            <div>
              <div className="fw-bold text-white small">SMVEC IT Library</div>
              <span className="badge" style={{ background: "#DBA328", color: "#0f172a", fontSize: "0.65rem" }}>
                Navigation
              </span>
            </div>
          </div>
          <button className="btn text-white p-1 border-0" onClick={() => setDrawerOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Drawer Links */}
        <div className="drawer-body">
          <Link
            to="/"
            className={`drawer-nav-item ${isActive("/") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Home size={18} /> Home
          </Link>
          <Link
            to="/books"
            className={`drawer-nav-item ${isActive("/books") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <BookOpen size={18} /> Books Catalog
          </Link>
          <Link
            to="/category"
            className={`drawer-nav-item ${isActive("/category") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Layers size={18} /> IT Subject Categories
          </Link>
          <Link
            to="/aboutus"
            className={`drawer-nav-item ${isActive("/aboutus") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Info size={18} /> About IT Dept
          </Link>
          <Link
            to="/contactus"
            className={`drawer-nav-item ${isActive("/contactus") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <PhoneCall size={18} /> Contact &amp; Helpdesk
          </Link>
          <Link
            to="/terms"
            className={`drawer-nav-item ${isActive("/terms") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Shield size={18} /> Terms &amp; Conditions
          </Link>
          <Link
            to="/privacy"
            className={`drawer-nav-item ${isActive("/privacy") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Shield size={18} /> Privacy Policy
          </Link>

          <hr className="my-3 mx-3 border-secondary opacity-25" />

          {token ? (
            <>
              <Link
                to="/user"
                className={`drawer-nav-item ${isActive("/user") ? "active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                <User size={18} /> Student Dashboard
              </Link>
              {(role === "admin" || role === "librarian") && (
                <Link
                  to="/admin"
                  className={`drawer-nav-item ${isActive("/admin") ? "active" : ""}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Shield size={18} /> Admin Workspace
                </Link>
              )}
              <button
                className="drawer-nav-item text-danger border-0 bg-transparent w-100 text-start"
                onClick={handleLogout}
              >
                <LogOut size={18} /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`drawer-nav-item ${isActive("/login") ? "active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                <LogIn size={18} /> Student Login
              </Link>
              <Link
                to="/register"
                className={`drawer-nav-item ${isActive("/register") ? "active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                <UserPlus size={18} /> Register Profile
              </Link>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="drawer-footer">
          <div className="small text-slate-300" style={{ fontSize: "0.75rem" }}>
            Sri Manakula Vinayagar Engineering College
          </div>
        </div>
      </aside>
    </>
  );
}
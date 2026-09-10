import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  Menu, X, Shield, LayoutDashboard, PlusCircle, BookOpen, Clock, 
  RotateCcw, UserPlus, LogOut, ExternalLink, Home, Layers 
} from "lucide-react";
import smvecLogo from "../assets/smvec-logo.svg";
import "./adminnavbar.css";

export default function AdminNavbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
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
      {/* Compact Top Bar (52px) */}
      <header className="smvec-compact-topbar d-flex align-items-center">
        <div className="container-fluid px-3 d-flex align-items-center justify-content-between">
          
          {/* Left: 3-Lines Hamburger Menu + Brand */}
          <div className="d-flex align-items-center gap-3">
            <button
              className="topbar-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Staff Navigation Menu"
            >
              <Menu size={24} />
            </button>

            <Link className="topbar-brand" to="/admin">
              <div className="bg-white p-1 rounded d-flex align-items-center justify-content-center shadow-sm">
                <img src={smvecLogo} alt="SMVEC Crest" className="topbar-logo" style={{ height: "26px", width: "auto" }} />
              </div>
              <div>
                <div className="topbar-title d-flex align-items-center gap-2">
                  <span>SMVEC Library Workspace</span>
                  <span className="badge badge-smvec-gold" style={{ fontSize: "0.65rem" }}>
                    {role === "admin" ? "ADMIN" : "LIBRARIAN"}
                  </span>
                </div>
                <div className="topbar-sub">Dept. of Information Technology</div>
              </div>
            </Link>
          </div>

          {/* Right: Quick Action Buttons */}
          <div className="d-flex align-items-center gap-2">
            <Link to="/" className="btn btn-sm text-white px-2.5 py-1 border border-white border-opacity-50 small fw-semibold d-none d-sm-inline-flex align-items-center gap-1">
              <ExternalLink size={13} /> View Portal
            </Link>
            <button
              onClick={handleLogout}
              className="btn btn-sm px-2.5 py-1 small fw-bold text-white btn-danger d-inline-flex align-items-center gap-1"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>

        </div>
      </header>

      {/* Slide-out Left Sidebar Drawer Overlay */}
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
              <div className="fw-bold text-white small">SMVEC Library Staff</div>
              <span className="badge badge-smvec-gold" style={{ fontSize: "0.65rem" }}>
                {role === "admin" ? "System Admin" : "Librarian Workspace"}
              </span>
            </div>
          </div>
          <button className="btn text-white p-1 border-0" onClick={() => setDrawerOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Drawer Links */}
        <div className="drawer-body">
          <div className="px-3 pb-2 pt-1 text-slate-400 small text-uppercase fw-bold" style={{ fontSize: "0.7rem", letterSpacing: "0.5px" }}>
            Staff Management
          </div>

          <Link
            to="/admin"
            className={`drawer-nav-item ${isActive("/admin") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <LayoutDashboard size={18} /> Overview Dashboard
          </Link>
          
          <Link
            to="/admin/viewbook"
            className={`drawer-nav-item ${isActive("/admin/viewbook") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <BookOpen size={18} /> Book Inventory
          </Link>

          <Link
            to="/admin/addbook"
            className={`drawer-nav-item ${isActive("/admin/addbook") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <PlusCircle size={18} /> Add New IT Book
          </Link>

          <hr className="my-2 mx-3 border-secondary opacity-25" />

          <div className="px-3 pb-2 text-slate-400 small text-uppercase fw-bold" style={{ fontSize: "0.7rem", letterSpacing: "0.5px" }}>
            Circulation &amp; Approvals
          </div>

          <Link
            to="/admin/issuerequest"
            className={`drawer-nav-item ${isActive("/admin/issuerequest") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <Clock size={18} /> Pending Issue Queue
          </Link>

          <Link
            to="/admin/returnrequest"
            className={`drawer-nav-item ${isActive("/admin/returnrequest") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <RotateCcw size={18} /> Pending Return Queue
          </Link>

          <Link
            to="/admin/issued"
            className={`drawer-nav-item ${isActive("/admin/issued") ? "active" : ""}`}
            onClick={() => setDrawerOpen(false)}
          >
            <BookOpen size={18} /> Active Student Loans Log
          </Link>

          {role === "admin" && (
            <>
              <hr className="my-2 mx-3 border-secondary opacity-25" />
              <div className="px-3 pb-2 text-slate-400 small text-uppercase fw-bold" style={{ fontSize: "0.7rem", letterSpacing: "0.5px" }}>
                Admin Controls
              </div>

              <Link
                to="/admin/addlibrarian"
                className={`drawer-nav-item ${isActive("/admin/addlibrarian") ? "active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                <UserPlus size={18} /> Register Librarian Account
              </Link>
            </>
          )}

          <hr className="my-3 mx-3 border-secondary opacity-25" />

          <Link
            to="/"
            className="drawer-nav-item"
            onClick={() => setDrawerOpen(false)}
          >
            <Home size={18} /> View Student Public Portal
          </Link>

          <button
            className="drawer-nav-item text-danger border-0 bg-transparent w-100 text-start"
            onClick={handleLogout}
          >
            <LogOut size={18} /> Sign Out Staff Workspace
          </button>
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
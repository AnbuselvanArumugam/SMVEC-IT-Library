import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { User, Mail, Lock, Layers, Calendar, UserPlus, KeyRound, ShieldCheck, GraduationCap } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import smvecLogo from "../../assets/smvec-logo.svg";

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine initial tab from query parameter or URL path
  const queryParams = new URLSearchParams(location.search);
  const isStaffInitial = queryParams.get("type") === "staff" || queryParams.get("tab") === "staff" || location.pathname.includes("admin-register");
  const [activeTab, setActiveTab] = useState(isStaffInitial ? "staff" : "student");
  
  // Real-time key detection state for staff tab
  const [typedKey, setTypedKey] = useState("");

  const {
    register: registerStudent,
    handleSubmit: handleStudentSubmit,
    reset: resetStudent,
    formState: { errors: studentErrors, isSubmitting: isStudentSubmitting }
  } = useForm();

  const {
    register: registerStaff,
    handleSubmit: handleStaffSubmit,
    reset: resetStaff,
    watch: watchStaff,
    formState: { errors: staffErrors, isSubmitting: isStaffSubmitting }
  } = useForm();

  // Watch special key input for live feedback
  const watchSpecialKey = watchStaff("specialKey", "");
  useEffect(() => {
    setTypedKey(watchSpecialKey || "");
  }, [watchSpecialKey]);

  // Student registration handler
  const onStudentSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        accountType: "student",
        role: "user"
      };
      await axios.post(`${Server_URL}users/register`, payload);
      showSuccessToast("Student Profile Registered Successfully! Please log in.");
      resetStudent();
      navigate("/login");
    } catch (error) {
      console.error("Student Registration Error:", error);
      showErrorToast(error.response?.data?.message || "Registration failed! Please check your details.");
    }
  };

  // Staff / Faculty registration handler (enforces specialKey)
  const onStaffSubmit = async (data) => {
    const key = (data.specialKey || "").trim();
    if (!key) {
      showErrorToast("Special institutional key is required for Staff/Faculty registration!");
      return;
    }

    if (key !== "smvlib2026" && key !== "smvad2026") {
      showErrorToast("Invalid special key! Enter 'smvlib2026' for Librarian or 'smvad2026' for Admin.");
      return;
    }

    try {
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        specialKey: key,
        accountType: "staff"
      };

      const response = await axios.post(`${Server_URL}admin/register`, payload);
      const roleAssigned = response.data.role === "admin" ? "Administrator" : "Librarian";
      showSuccessToast(`${roleAssigned} Account Registered Successfully! Please log in to Admin Workspace.`);
      resetStaff();
      navigate("/admin-login");
    } catch (error) {
      console.error("Staff Registration Error:", error);
      showErrorToast(error.response?.data?.message || "Staff registration failed! Please check your credentials.");
    }
  };

  const detectedRole = typedKey.trim() === "smvad2026" 
    ? "admin" 
    : typedKey.trim() === "smvlib2026" 
    ? "librarian" 
    : null;

  return (
    <div className="py-5" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-xl-7">
            <div className="smvec-card shadow-lg border-0 p-4 p-md-5">
              
              {/* Header Crest & Title */}
              <div className="text-center mb-4">
                <div className="bg-white p-2.5 rounded-3 d-inline-flex align-items-center mb-3 shadow-sm border">
                  <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "55px", width: "auto" }} />
                </div>
                <h2 className="fw-extrabold text-slate-900 mb-1">SMVEC Library Portal Registration</h2>
                <p className="text-muted small">Department of Information Technology — Autonomous Institution</p>
              </div>

              {/* Portal Selector Tabs */}
              <div className="d-flex p-1 bg-light rounded-3 mb-4 border">
                <button
                  type="button"
                  onClick={() => setActiveTab("student")}
                  className={`btn w-50 py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2 border-0 transition-all ${
                    activeTab === "student"
                      ? "btn-primary shadow-sm bg-smvec-blue text-white"
                      : "text-muted"
                  }`}
                  style={activeTab === "student" ? { backgroundColor: "#35429A" } : {}}
                >
                  <GraduationCap size={18} />
                  <span>Student Registration</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("staff")}
                  className={`btn w-50 py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2 border-0 transition-all ${
                    activeTab === "staff"
                      ? "btn-warning shadow-sm text-dark"
                      : "text-muted"
                  }`}
                  style={activeTab === "staff" ? { backgroundColor: "#DBA328", borderColor: "#DBA328" } : {}}
                >
                  <ShieldCheck size={18} />
                  <span>Faculty &amp; Staff (Librarian/Admin)</span>
                </button>
              </div>

              {/* TAB 1: STUDENT REGISTRATION */}
              {activeTab === "student" && (
                <form onSubmit={handleStudentSubmit(onStudentSubmit)} className="row g-3">
                  <div className="col-12">
                    <span className="badge bg-primary-subtle text-primary border border-primary px-3 py-1.5 rounded-pill mb-2">
                      Student Library Membership
                    </span>
                  </div>

                  {/* Full Name */}
                  <div className="col-12">
                    <label className="form-label small fw-bold text-slate-700">Full Name</label>
                    <div className="position-relative">
                      <User size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. Anbuselvan R"
                        {...registerStudent("name", { required: "Full name is required" })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {studentErrors.name && <span className="text-danger small mt-1 d-block">{studentErrors.name.message}</span>}
                  </div>

                  {/* Email Address */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">SMVEC Student Email</label>
                    <div className="position-relative">
                      <Mail size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="email"
                        placeholder="student@smvec.ac.in"
                        {...registerStudent("email", { 
                          required: "Email is required",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Enter a valid email address"
                          }
                        })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {studentErrors.email && <span className="text-danger small mt-1 d-block">{studentErrors.email.message}</span>}
                  </div>

                  {/* Password */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Password</label>
                    <div className="position-relative">
                      <Lock size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        {...registerStudent("password", { 
                          required: "Password is required",
                          minLength: { value: 6, message: "Password must be at least 6 characters" }
                        })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {studentErrors.password && <span className="text-danger small mt-1 d-block">{studentErrors.password.message}</span>}
                  </div>

                  {/* Stream / Branch */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Department / Stream</label>
                    <div className="position-relative">
                      <Layers size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Information Technology (IT)"
                        defaultValue="Information Technology"
                        {...registerStudent("stream", { required: "Stream is required" })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {studentErrors.stream && <span className="text-danger small mt-1 d-block">{studentErrors.stream.message}</span>}
                  </div>

                  {/* Academic Year */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Year of Study</label>
                    <div className="position-relative">
                      <Calendar size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <select
                        {...registerStudent("year", { required: "Year of study is required" })}
                        className="smvec-input ps-5"
                      >
                        <option value="1">1st Year (Semester 1 &amp; 2)</option>
                        <option value="2">2nd Year (Semester 3 &amp; 4)</option>
                        <option value="3">3rd Year (Semester 5 &amp; 6)</option>
                        <option value="4">4th Year (Semester 7 &amp; 8)</option>
                      </select>
                    </div>
                    {studentErrors.year && <span className="text-danger small mt-1 d-block">{studentErrors.year.message}</span>}
                  </div>

                  <div className="col-12 mt-4">
                    <button 
                      type="submit" 
                      disabled={isStudentSubmitting}
                      className="btn btn-smvec-gold btn-lg w-100 justify-content-center py-2.5"
                    >
                      <UserPlus size={18} /> {isStudentSubmitting ? "Registering..." : "Register Student Profile"}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: STAFF & FACULTY REGISTRATION (LIBRARIAN / ADMIN WITH SPECIAL KEY) */}
              {activeTab === "staff" && (
                <form onSubmit={handleStaffSubmit(onStaffSubmit)} className="row g-3">
                  <div className="col-12">
                    <div className="p-3 bg-amber-50 border border-warning rounded-3 mb-2" style={{ backgroundColor: "#fffbeb" }}>
                      <div className="d-flex align-items-center gap-2 fw-bold text-amber-900 mb-1" style={{ color: "#78350f" }}>
                        <ShieldCheck size={18} className="text-warning" />
                        <span>Institutional Access Key Required</span>
                      </div>
                      <p className="small mb-0 text-muted" style={{ fontSize: "0.83rem" }}>
                        Staff registration requires an authorized institutional key. Entering <code>smvlib2026</code> provisions <strong>Librarian</strong> privileges, while <code>smvad2026</code> provisions <strong>Administrator</strong> privileges.
                      </p>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="col-12">
                    <label className="form-label small fw-bold text-slate-700">Staff / Faculty Name</label>
                    <div className="position-relative">
                      <User size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. Dr. R. Manoharan / Prof. K. Priya"
                        {...registerStaff("name", { required: "Staff name is required" })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {staffErrors.name && <span className="text-danger small mt-1 d-block">{staffErrors.name.message}</span>}
                  </div>

                  {/* Staff Email Address */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Official Staff Email</label>
                    <div className="position-relative">
                      <Mail size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="email"
                        placeholder="staff@smvec.ac.in"
                        {...registerStaff("email", { 
                          required: "Official email is required",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Enter a valid email address"
                          }
                        })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {staffErrors.email && <span className="text-danger small mt-1 d-block">{staffErrors.email.message}</span>}
                  </div>

                  {/* Password */}
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Password</label>
                    <div className="position-relative">
                      <Lock size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        {...registerStaff("password", { 
                          required: "Password is required",
                          minLength: { value: 6, message: "Password must be at least 6 characters" }
                        })}
                        className="smvec-input ps-5"
                      />
                    </div>
                    {staffErrors.password && <span className="text-danger small mt-1 d-block">{staffErrors.password.message}</span>}
                  </div>

                  {/* Special Authorization Key Input */}
                  <div className="col-12">
                    <label className="form-label small fw-bold text-slate-700 d-flex align-items-center justify-content-between">
                      <span>Special Authorization Key</span>
                      <span className="text-muted fw-normal" style={{ fontSize: "0.78rem" }}>Case-sensitive key</span>
                    </label>
                    <div className="position-relative">
                      <KeyRound size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-warning" />
                      <input
                        type="text"
                        placeholder="Enter key ('smvlib2026' or 'smvad2026')"
                        {...registerStaff("specialKey", { 
                          required: "Special authorization key is required for staff registration",
                          validate: (val) => (val === "smvlib2026" || val === "smvad2026") || "Invalid key! Must be 'smvlib2026' (Librarian) or 'smvad2026' (Admin)"
                        })}
                        className="smvec-input ps-5 fw-bold"
                        style={{ letterSpacing: "1px" }}
                        autoComplete="off"
                      />
                    </div>
                    {staffErrors.specialKey && (
                      <span className="text-danger small mt-1 d-block">{staffErrors.specialKey.message}</span>
                    )}

                    {/* Dynamic Real-Time Role Detection Pill */}
                    {detectedRole === "librarian" && (
                      <div className="mt-2 p-2 px-3 rounded-2 bg-success-subtle text-success border border-success d-flex align-items-center gap-2 small fw-semibold">
                        <ShieldCheck size={16} />
                        <span>✓ Verified: Librarian Role Detected (Issue &amp; Return Desk Access)</span>
                      </div>
                    )}
                    {detectedRole === "admin" && (
                      <div className="mt-2 p-2 px-3 rounded-2 bg-primary-subtle text-primary border border-primary d-flex align-items-center gap-2 small fw-semibold">
                        <ShieldCheck size={16} />
                        <span>✓ Verified: Administrator Role Detected (Full LMS System &amp; Analytics Access)</span>
                      </div>
                    )}
                    {typedKey.trim().length > 0 && !detectedRole && (
                      <div className="mt-2 p-2 px-3 rounded-2 bg-danger-subtle text-danger border border-danger small">
                        ✕ Unrecognized key. Valid keys: <code>smvlib2026</code> (Librarian) or <code>smvad2026</code> (Admin).
                      </div>
                    )}
                  </div>

                  <div className="col-12 mt-4">
                    <button 
                      type="submit" 
                      disabled={isStaffSubmitting || !detectedRole}
                      className="btn btn-smvec-primary btn-lg w-100 justify-content-center py-2.5"
                      style={{ backgroundColor: "#35429A" }}
                    >
                      <ShieldCheck size={18} /> {isStaffSubmitting ? "Verifying & Registering..." : `Register as ${detectedRole === "admin" ? "Administrator" : detectedRole === "librarian" ? "Librarian" : "Authorized Staff"}`}
                    </button>
                  </div>
                </form>
              )}

              {/* Bottom Quick Links */}
              <div className="text-center mt-4 pt-3 border-top">
                <p className="small text-muted mb-1">
                  Already have an account?{" "}
                  {activeTab === "student" ? (
                    <Link to="/login" className="text-primary fw-bold text-decoration-none">
                      Log in to Student Account
                    </Link>
                  ) : (
                    <Link to="/admin-login" className="text-primary fw-bold text-decoration-none">
                      Log in to Admin Workspace
                    </Link>
                  )}
                </p>
                <p className="small text-muted mb-0">
                  {activeTab === "student" ? (
                    <>Staff or Faculty? <button type="button" onClick={() => setActiveTab("staff")} className="btn btn-link p-0 text-decoration-none fw-bold small text-warning">Register as Staff with Key</button></>
                  ) : (
                    <>Student? <button type="button" onClick={() => setActiveTab("student")} className="btn btn-link p-0 text-decoration-none fw-bold small text-primary">Switch to Student Registration</button></>
                  )}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
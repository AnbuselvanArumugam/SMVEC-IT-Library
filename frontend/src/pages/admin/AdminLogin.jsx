import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, KeyRound } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import smvecLogo from "../../assets/smvec-logo.svg";

const AdminLogin = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    const cleanEmail = (data.email || "").trim().toLowerCase();
    const cleanPassword = data.password || "";

    try {
      const response = await axios.post(`${Server_URL}admin/login`, {
        email: cleanEmail,
        password: cleanPassword
      });

      if (response.data && response.data.token) {
        const token = response.data.token;
        const role = response.data.user?.role || response.data.role || "librarian";

        localStorage.setItem("authToken", token);
        localStorage.setItem("adminauthToken", token);
        localStorage.setItem("role", role);
        localStorage.setItem("currentUser", JSON.stringify(response.data.user || { email: cleanEmail, role }));

        showSuccessToast("Authenticated to SMVEC Admin Workspace!");
        navigate("/admin");
      } else {
        showErrorToast(response.data?.message || "Invalid Admin / Librarian Credentials!");
      }
    } catch (apiErr) {
      console.error("Admin Login Error:", apiErr);
      const msg = apiErr.response?.data?.message || apiErr.response?.data?.error || "Could not connect to authentication server. Please check your network.";
      showErrorToast(msg);
    }
  };

  return (
    <div className="py-5 d-flex align-items-center justify-content-center" style={{ backgroundColor: "#35429A", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="smvec-card p-4 p-md-5 bg-white text-dark shadow-lg">
              
              <div className="text-center mb-4">
                <div className="bg-white p-2.5 rounded-3 d-inline-flex align-items-center mb-3 shadow-sm border">
                  <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "55px", width: "auto" }} />
                </div>
                <h3 className="fw-extrabold text-slate-900 mb-1">Admin &amp; Librarian Access</h3>
                <p className="small text-muted">Department of Information Technology Library Management</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-bold text-slate-700">Staff Email Address</label>
                  <div className="position-relative">
                    <Mail size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                    <input
                      type="email"
                      placeholder="librarian@smvec.ac.in"
                      {...register("email", { required: "Staff email is required" })}
                      className="smvec-input ps-5"
                    />
                  </div>
                  {errors.email && <span className="text-danger small mt-1 d-block">{errors.email.message}</span>}
                </div>

                <div>
                  <label className="form-label small fw-bold text-slate-700">Administrative Key / Password</label>
                  <div className="position-relative">
                    <Lock size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...register("password", { required: "Password is required" })}
                      className="smvec-input ps-5"
                    />
                  </div>
                  {errors.password && <span className="text-danger small mt-1 d-block">{errors.password.message}</span>}
                </div>

                <button type="submit" className="btn btn-smvec-gold btn-lg w-100 justify-content-center py-2.5 mt-3">
                  <KeyRound size={18} /> Authenticate Admin Workspace
                </button>
              </form>

              <div className="d-flex flex-column gap-2 text-center mt-4 pt-3 border-top">
                <p className="small text-muted mb-0">
                  New Faculty or Staff member?{" "}
                  <Link to="/register?type=staff" className="text-primary fw-bold text-decoration-none">
                    Register with Special Key →
                  </Link>
                </p>
                <div>
                  <Link to="/login" className="small text-secondary text-decoration-none">
                    ← Switch to Student Login
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

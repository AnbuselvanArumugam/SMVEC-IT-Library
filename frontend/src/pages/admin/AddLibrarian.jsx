import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { UserPlus, User, Mail, Lock } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import smvecLogo from "../../assets/smvec-logo.svg";

export default function AddLibrarian() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      const formData = { ...data, role: "librarian" };
      const url = Server_URL + "admin/addlibrarian";
      const authToken = localStorage.getItem("authToken");

      await axios.post(url, formData, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      showSuccessToast("New IT Department Librarian Account Created Successfully!");
      reset();
    } catch (error) {
      console.error("Error creating librarian:", error);
      showErrorToast(error.response?.data?.message || "Failed to create librarian account!");
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-6">
            <div className="smvec-card p-4 p-md-5">
              
              <div className="text-center mb-4">
                <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "60px", width: "auto" }} className="mb-2" />
                <h3 className="fw-extrabold text-slate-900 mb-1">Add IT Department Librarian</h3>
                <p className="text-muted small">Provision staff credentials for book issue &amp; return management</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-bold text-slate-700">Librarian Staff Name</label>
                  <div className="position-relative">
                    <User size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Dr. R. Manoharan"
                      {...register("name", { required: "Name is required" })}
                      className="smvec-input ps-5"
                    />
                  </div>
                  {errors.name && <span className="text-danger small mt-1 d-block">{errors.name.message}</span>}
                </div>

                <div>
                  <label className="form-label small fw-bold text-slate-700">Staff Email Address</label>
                  <div className="position-relative">
                    <Mail size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                    <input
                      type="email"
                      placeholder="librarian@smvec.ac.in"
                      {...register("email", { required: "Email is required" })}
                      className="smvec-input ps-5"
                    />
                  </div>
                  {errors.email && <span className="text-danger small mt-1 d-block">{errors.email.message}</span>}
                </div>

                <div>
                  <label className="form-label small fw-bold text-slate-700">Initial Password</label>
                  <div className="position-relative">
                    <Lock size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...register("password", { required: "Password is required" })}
                      className="smvec-input ps-5"
                    />
                  </div>
                  {errors.password && <span className="text-danger small mt-1 d-block">{errors.password.message}</span>}
                </div>

                <button type="submit" className="btn btn-smvec-gold btn-lg w-100 justify-content-center py-2.5 mt-2">
                  <UserPlus size={18} /> Provision Librarian Account
                </button>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

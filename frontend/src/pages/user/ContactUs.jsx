import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Mail, Phone, MapPin, Clock, Send, ShieldCheck, User } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import smvecLogo from "../../assets/smvec-logo.svg";

const ContactUs = () => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(`${Server_URL}users/contact`, data);
      showSuccessToast("Your inquiry has been sent to the IT Department Librarian!");
      reset();
    } catch (error) {
      console.error(error);
      showErrorToast("Could not send message. Please try again later.");
    }
  };

  return (
    <div className="animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      
      {/* Header */}
      <section className="smvec-hero text-center py-5">
        <div className="container py-3">
          <div className="d-flex justify-content-center mb-3">
            <div className="bg-white p-3 rounded-4 shadow-sm d-inline-flex align-items-center justify-content-center" style={{ width: "90px", height: "90px" }}>
              <img src={smvecLogo} alt="SMVEC Emblem" style={{ height: "66px", width: "auto" }} />
            </div>
          </div>
          <div className="mb-2">
            <span className="badge badge-smvec-gold">Helpdesk &amp; Support</span>
          </div>
          <h1 className="hero-main-title mx-auto" style={{ maxWidth: "700px" }}>
            Contact IT Department Library Desk
          </h1>
          <p className="hero-main-subtitle mx-auto">
            Have questions regarding textbook availability, loan extensions, or IEEE journal access? Get in touch with our departmental librarian.
          </p>
        </div>
      </section>

      {/* Info Cards */}
      <section className="py-5 bg-white border-bottom">
        <div className="container">
          <div className="row g-4">
            
            <div className="col-md-3 col-sm-6">
              <div className="smvec-card p-4 text-center h-100">
                <MapPin size={32} className="text-warning mb-2 mx-auto" />
                <h5 className="fw-bold text-slate-900 mb-1">Campus Location</h5>
                <p className="small text-muted mb-0">
                  Madagadipet, Mannadipet Commune, Puducherry - 605 107.
                </p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="smvec-card p-4 text-center h-100">
                <Mail size={32} className="text-primary mb-2 mx-auto" />
                <h5 className="fw-bold text-slate-900 mb-1">Email Support</h5>
                <p className="small text-muted mb-0">
                  hodit@smvec.ac.in<br />library@smvec.ac.in
                </p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="smvec-card p-4 text-center h-100">
                <Phone size={32} className="text-success mb-2 mx-auto" />
                <h5 className="fw-bold text-slate-900 mb-1">Phone Line</h5>
                <p className="small text-muted mb-0">
                  +91 (0413) 2643000<br />Extn: 3007 (IT Dept Desk)
                </p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6">
              <div className="smvec-card p-4 text-center h-100">
                <Clock size={32} className="text-info mb-2 mx-auto" />
                <h5 className="fw-bold text-slate-900 mb-1">Library Hours</h5>
                <p className="small text-muted mb-0">
                  Mon-Sat: 8:30 AM - 6:00 PM<br />Sunday: Closed
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="smvec-card p-4 p-md-5">
                <h3 className="fw-bold text-slate-900 mb-2">Send Inquiry to IT Librarian</h3>
                <p className="text-muted small mb-4">
                  Please fill out the form below. Our library team will review your query and reply to your registered email.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="row g-3">
                  
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      placeholder="Student/Faculty Name"
                      {...register("name", { required: "Name is required" })}
                      className="smvec-input"
                    />
                    {errors.name && <span className="text-danger small mt-1 d-block">{errors.name.message}</span>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      placeholder="student@smvec.ac.in"
                      {...register("email", { required: "Email is required" })}
                      className="smvec-input"
                    />
                    {errors.email && <span className="text-danger small mt-1 d-block">{errors.email.message}</span>}
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-slate-700">Inquiry Subject</label>
                    <select {...register("subject", { required: "Subject is required" })} className="smvec-input">
                      <option value="">Select subject topic...</option>
                      <option value="general">Book Reservation / Issue Request Inquiry</option>
                      <option value="resources">IEEE / NPTEL Digital Lab Access</option>
                      <option value="renewal">Loan Extension / Renewal</option>
                      <option value="recommendation">Recommend New Textbook Purchase</option>
                    </select>
                    {errors.subject && <span className="text-danger small mt-1 d-block">{errors.subject.message}</span>}
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-slate-700">Message / Query Details</label>
                    <textarea
                      rows="4"
                      placeholder="Specify book details, ISBN, or question..."
                      {...register("message", { required: "Message is required" })}
                      className="smvec-input"
                    ></textarea>
                    {errors.message && <span className="text-danger small mt-1 d-block">{errors.message.message}</span>}
                  </div>

                  <div className="col-12 mt-4">
                    <button type="submit" className="btn btn-smvec-gold btn-lg w-100 justify-content-center py-2.5">
                      <Send size={18} /> Submit Inquiry Message
                    </button>
                  </div>

                </form>

              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default ContactUs;

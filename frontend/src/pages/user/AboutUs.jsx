import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Award, Clock, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import smvecLogo from '../../assets/smvec-logo.svg';

const AboutUs = () => {
  return (
    <div className="animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      
      {/* Hero Banner */}
      <section className="smvec-hero text-center py-5">
        <div className="container py-4">
          <div className="d-flex justify-content-center mb-4">
            <div className="bg-white p-3 rounded-4 shadow-sm d-inline-flex align-items-center justify-content-center" style={{ width: "96px", height: "96px" }}>
              <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "72px", width: "auto" }} />
            </div>
          </div>
          <h1 className="hero-heading mx-auto" style={{ maxWidth: "800px" }}>
            Department of Information Technology Library
          </h1>
          <p className="hero-subheading mx-auto mb-0">
            Empowering IT engineering students and faculty with world-class digital resources, curriculum reference textbooks, and technical publications.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-5 bg-white border-bottom">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <span className="badge badge-smvec-blue mb-2">Our Mission &amp; Goals</span>
              <h2 className="section-title mb-3">Supporting Academic Excellence in IT</h2>
              <p className="text-slate-600 mb-3" style={{ lineHeight: '1.7' }}>
                The Department of Information Technology Digital Library at Sri Manakula Vinayagar Engineering College serves as an intellectual gateway for students specializing in Artificial Intelligence, Web Engineering, Data Science, Cyber Security, and Cloud Computing.
              </p>
              <div className="d-flex flex-column gap-2 mb-4">
                <div className="d-flex align-items-center gap-2 text-slate-800 fw-semibold">
                  <CheckCircle2 size={18} className="text-warning" /> Prescribed Semester 1-8 Curriculum Textbooks
                </div>
                <div className="d-flex align-items-center gap-2 text-slate-800 fw-semibold">
                  <CheckCircle2 size={18} className="text-warning" /> Access to IEEE Xplore &amp; ACM Digital Libraries
                </div>
                <div className="d-flex align-items-center gap-2 text-slate-800 fw-semibold">
                  <CheckCircle2 size={18} className="text-warning" /> High-speed E-Lab Workstations for NPTEL &amp; Swayam Courses
                </div>
              </div>
            </div>

            <div className="col-lg-6 text-center">
              <div className="smvec-card p-4 border shadow-md">
                <img src={smvecLogo} alt="SMVEC Logo" className="img-fluid mb-3" style={{ maxHeight: "80px", width: "auto" }} />
                <h4 className="fw-bold text-slate-900 mb-2">NAAC 'A' Grade Institutional Rating</h4>
                <p className="text-muted small mb-0">
                  Sri Manakula Vinayagar Engineering College, Madagadipet, Puducherry - 605 107.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="py-5" style={{ backgroundColor: "#35429A", color: "#ffffff" }}>
        <div className="container">
          <div className="row g-4 text-center justify-content-center">
            
            <div className="col-md-4 col-6">
              <div className="p-3">
                <BookOpen size={36} className="text-warning mb-2" />
                <h2 className="fw-extrabold text-white mb-1">12,500+</h2>
                <p className="small text-slate-200 mb-0">IT Department Books</p>
              </div>
            </div>

            <div className="col-md-4 col-6">
              <div className="p-3">
                <Award size={36} className="text-warning mb-2" />
                <h2 className="fw-extrabold text-white mb-1">45+</h2>
                <p className="small text-slate-200 mb-0">National &amp; Int'l Journals</p>
              </div>
            </div>

            <div className="col-md-4 col-6">
              <div className="p-3">
                <Clock size={36} className="text-warning mb-2" />
                <h2 className="fw-extrabold text-white mb-1">54 Hours</h2>
                <p className="small text-slate-200 mb-0">Weekly Access</p>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutUs;
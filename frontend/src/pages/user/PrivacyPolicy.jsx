import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Server, CheckCircle2 } from 'lucide-react';
import smvecLogo from '../../assets/smvec-logo.svg';

export default function PrivacyPolicy() {
  return (
    <div className="py-5 animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container max-w-4xl">
        
        {/* Header */}
        <div className="text-center mb-5">
          <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "70px", width: "auto" }} className="mb-3" />
          <span className="badge badge-smvec-gold mb-2">Sri Manakula Vinayagar Engineering College</span>
          <h1 className="fw-extrabold text-slate-900 mb-2" style={{ fontSize: "2.2rem" }}>
            Library Privacy Policy
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto small">
            How the Department of Information Technology Digital Library protects your academic identity, borrowing records, and digital account data.
          </p>
        </div>

        {/* Content Box */}
        <div className="smvec-card p-4 p-md-5 bg-white shadow-sm border mb-4">
          
          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <Eye size={20} className="text-primary" /> 1. Information Collected
            </h4>
            <p className="text-slate-600 small" style={{ lineHeight: "1.7" }}>
              To facilitate book issues and academic resource management, the system stores basic institutional identity details including student/faculty name, institutional SMVEC email address (`@smvec.ac.in`), academic department, year of study, and active borrow logs.
            </p>
          </section>

          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <Lock size={20} className="text-warning" /> 2. Security &amp; Encryption
            </h4>
            <p className="text-slate-600 small" style={{ lineHeight: "1.7" }}>
              All user authentication credentials are protected using industry-standard bcrypt salt hashing. JSON Web Tokens (JWT) manage secure user sessions. Password fields are never stored in raw readable text.
            </p>
          </section>

          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <Shield size={20} className="text-success" /> 3. Data Usage &amp; Non-Disclosure
            </h4>
            <p className="text-slate-600 small" style={{ lineHeight: "1.7" }}>
              Stored information is strictly used for internal library administration, textbook issue tracking, fine calculation, and institutional catalog analytics. Student personal data is never sold, rented, or disclosed to third-party commercial entities.
            </p>
          </section>

          <section className="mb-0">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <Server size={20} className="text-secondary" /> 4. Institutional Compliance
            </h4>
            <p className="text-slate-600 small mb-0" style={{ lineHeight: "1.7" }}>
              This policy operates under the IT security guidelines of Sri Manakula Vinayagar Engineering College, Puducherry. For account queries or data updates, contact the IT Department Head at <strong className="text-primary">hodit@smvec.ac.in</strong>.
            </p>
          </section>

        </div>

        {/* Footer Navigation link */}
        <div className="text-center">
          <Link to="/terms" className="text-primary text-decoration-none small fw-bold">
            &larr; View Terms &amp; Conditions
          </Link>
        </div>

      </div>
    </div>
  );
}

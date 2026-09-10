import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, BookOpen, Clock, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import smvecLogo from '../../assets/smvec-logo.svg';

export default function TermsConditions() {
  return (
    <div className="py-5 animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container max-w-4xl">
        
        {/* Header */}
        <div className="text-center mb-5">
          <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "70px", width: "auto" }} className="mb-3" />
          <span className="badge badge-smvec-gold mb-2">Sri Manakula Vinayagar Engineering College</span>
          <h1 className="fw-extrabold text-slate-900 mb-2" style={{ fontSize: "2.2rem" }}>
            Terms &amp; Conditions of Library Use
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto small">
            Official rules and regulations governing the use of physical books, digital catalogs, and library facilities in the Department of Information Technology.
          </p>
        </div>

        {/* Content Box */}
        <div className="smvec-card p-4 p-md-5 bg-white shadow-sm border mb-4">
          
          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <CheckCircle2 size={20} className="text-primary" /> 1. Library Membership &amp; Access
            </h4>
            <p className="text-slate-600 small" style={{ lineHeight: "1.7" }}>
              Membership is open to enrolled students, research scholars, and faculty members of the Department of Information Technology at Sri Manakula Vinayagar Engineering College. Access requires valid college credentials and SMVEC email authentication.
            </p>
          </section>

          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <BookOpen size={20} className="text-warning" /> 2. Lending Rules &amp; Loan Quotas
            </h4>
            <ul className="text-slate-600 small d-flex flex-column gap-2" style={{ lineHeight: "1.7" }}>
              <li><strong>Student Quota:</strong> Enrolled students may borrow up to a maximum of 4 books at any given time.</li>
              <li><strong>Standard Loan Duration:</strong> Textbooks are issued for 14 calendar days.</li>
              <li><strong>Reference Books:</strong> Single-copy reference textbooks, manuals, and project reports marked with a red tag are restricted to in-library reference only.</li>
            </ul>
          </section>

          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <Clock size={20} className="text-danger" /> 3. Overdue Returns &amp; Overdue Fines
            </h4>
            <p className="text-slate-600 small mb-2" style={{ lineHeight: "1.7" }}>
              Borrowed books must be returned to the IT Department Librarian on or before the specified due date.
            </p>
            <ul className="text-slate-600 small d-flex flex-column gap-1" style={{ lineHeight: "1.7" }}>
              <li>Overdue fines accrue at ₹5 per business day per overdue volume.</li>
              <li>Unpaid overdue fines or unreturned books will restrict subsequent borrow requests.</li>
            </ul>
          </section>

          <section className="mb-4 pb-4 border-bottom">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <AlertTriangle size={20} className="text-warning" /> 4. Care of Library Property
            </h4>
            <p className="text-slate-600 small" style={{ lineHeight: "1.7" }}>
              Borrowers are held personally responsible for books issued under their account. Marking, underlining, dog-earing pages, or causing physical damage to library volumes is strictly prohibited. Lost books must be replaced with the latest edition or reimbursed at the current procurement cost.
            </p>
          </section>

          <section className="mb-0">
            <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
              <ShieldCheck size={20} className="text-success" /> 5. Electronic Catalog &amp; Digital Ethics
            </h4>
            <p className="text-slate-600 small mb-0" style={{ lineHeight: "1.7" }}>
              Automated scraping, bulk unauthorized copying of library datasets, or account credential sharing is prohibited. All digital interactions are logged for campus security compliance.
            </p>
          </section>

        </div>

        {/* Footer Navigation link */}
        <div className="text-center">
          <Link to="/privacy" className="text-primary text-decoration-none small fw-bold">
            Read our Privacy Policy &rarr;
          </Link>
        </div>

      </div>
    </div>
  );
}

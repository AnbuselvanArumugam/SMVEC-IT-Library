import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Clock, BookOpen, ShieldCheck, ChevronRight, Award } from 'lucide-react';
import smvecLogo from "../assets/smvec-logo.svg";
import './footer.css';

const AdminFooter = () => {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="smvec-footer">
      <div className="container">
        <div className="row g-4">
          
          {/* Col 1: About SMVEC IT Dept Workspace */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src={smvecLogo} alt="SMVEC Logo" style={{ height: "40px" }} />
              <div>
                <h5 className="fw-bold text-white mb-0">SMVEC Library Workspace</h5>
                <span className="small text-warning">Dept. of Information Technology</span>
              </div>
            </div>
            <p className="small text-slate-400 mb-3" style={{ lineHeight: '1.7' }}>
              <strong>Sri Manakula Vinayagar Engineering College</strong>. 
              Internal Staff &amp; Administrator Management Workspace for Department of IT Textbook Inventory &amp; Borrowings.
            </p>
            <div className="d-flex align-items-center gap-2">
              <span className="badge badge-smvec-gold"><Award size={12} className="me-1" /> NAAC 'A' Grade</span>
              <span className="badge badge-smvec-blue"><ShieldCheck size={12} className="me-1" /> Staff Portal</span>
            </div>
          </div>

          {/* Col 2: Staff Workspace Shortcuts */}
          <div className="col-lg-2 col-md-6">
            <h5 className="footer-heading">Staff Tools</h5>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li><Link to="/admin" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Dashboard</Link></li>
              <li><Link to="/admin/viewbook" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Catalog Inventory</Link></li>
              <li><Link to="/admin/addbook" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Add New Textbook</Link></li>
              <li><Link to="/admin/issuerequest" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Issue Approvals</Link></li>
              <li><Link to="/admin/returnrequest" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Return Requests</Link></li>
            </ul>
          </div>

          {/* Col 3: System Reference & Policy */}
          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Department Policies</h5>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/terms" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Borrowing Rules &amp; Fines</Link></li>
              <li><Link to="/privacy" className="footer-link-item" onClick={handleScrollTop}><ShieldCheck size={14} /> Data &amp; Privacy Policy</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Public Catalog View</Link></li>
              <li><a href="/assets/Final_Book_details.xlsx" download className="footer-link-item"><BookOpen size={14} /> Download Register (.xlsx)</a></li>
            </ul>
          </div>

          {/* Col 4: Campus Contact Info */}
          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Department Campus</h5>
            <ul className="contact-info-list">
              <li className="contact-info-item">
                <MapPin size={18} className="contact-info-icon" />
                <span>Madagadipet, Mannadipet Commune, Puducherry - 605 107.</span>
              </li>
              <li className="contact-info-item">
                <Mail size={18} className="contact-info-icon" />
                <span>hodit@smvec.ac.in / library@smvec.ac.in</span>
              </li>
              <li className="contact-info-item">
                <Phone size={18} className="contact-info-icon" />
                <span>+91 (0413) 2643000 / 2643007</span>
              </li>
              <li className="contact-info-item">
                <Clock size={18} className="contact-info-icon" />
                <span>Working Hours: 8:30 AM - 6:00 PM (Mon-Sat)</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer Copyright */}
        <div className="smvec-copyright d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <div>
            &copy; {new Date().getFullYear()} <strong>Sri Manakula Vinayagar Engineering College</strong>. Department of Information Technology.
          </div>
          <div className="d-flex gap-3 text-muted">
            <Link to="/terms" className="text-slate-300 text-decoration-none small" onClick={handleScrollTop}>Terms &amp; Conditions</Link>
            <span>•</span>
            <Link to="/privacy" className="text-slate-300 text-decoration-none small" onClick={handleScrollTop}>Privacy Policy</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default AdminFooter;
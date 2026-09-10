import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Clock, BookOpen, ShieldCheck, ChevronRight, Award } from 'lucide-react';
import smvecLogo from "../assets/smvec-logo.svg";
import './footer.css';

const Footer = () => {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="smvec-footer">
      <div className="container">
        <div className="row g-4">
          
          {/* Col 1: About SMVEC IT Dept */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src={smvecLogo} alt="SMVEC Logo" style={{ height: "40px" }} />
              <div>
                <h5 className="fw-bold text-white mb-0">SMVEC Digital Library</h5>
                <span className="small text-warning">Dept. of Information Technology</span>
              </div>
            </div>
            <p className="small text-slate-400 mb-3" style={{ lineHeight: '1.7' }}>
              <strong>Sri Manakula Vinayagar Engineering College</strong>. 
              The Department of Information Technology Digital Library provides digital resources, curriculum reference books, and journals for students &amp; faculty.
            </p>
            <div className="d-flex align-items-center gap-2">
              <span className="badge badge-smvec-gold"><Award size={12} className="me-1" /> NAAC 'A' Grade</span>
              <span className="badge badge-smvec-blue"><ShieldCheck size={12} className="me-1" /> IT Dept Library</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h5 className="footer-heading">Quick Links</h5>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li><Link to="/" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Home</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Books Catalog</Link></li>
              <li><Link to="/category" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> IT Categories</Link></li>
              <li><Link to="/aboutus" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> About IT Dept</Link></li>
              <li><Link to="/contactus" className="footer-link-item" onClick={handleScrollTop}><ChevronRight size={14} /> Contact Us</Link></li>
            </ul>
          </div>

          {/* Col 3: IT Specializations */}
          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">IT Streams &amp; Topics</h5>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Artificial Intelligence &amp; ML</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Data Science &amp; Big Data</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Full Stack Web Development</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Cyber Security &amp; Cryptography</Link></li>
              <li><Link to="/books" className="footer-link-item" onClick={handleScrollTop}><BookOpen size={14} /> Cloud Computing &amp; DevOps</Link></li>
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

export default Footer;
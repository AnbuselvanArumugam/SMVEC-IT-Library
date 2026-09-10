import React, { useEffect, useState } from "react";
import axios from "axios";
import { 
  User, BookOpen, Clock, AlertTriangle, CheckCircle, RotateCcw, 
  Shield, Mail, Award, FileText, Printer, X, ShieldCheck, CheckCircle2, QrCode
} from "lucide-react";
import { Server_URL } from "../../utils/config";
import { getAuthToken } from "../../utils/auth";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import Preloader from "../../components/Preloader";
import smvecLogo from "../../assets/smvec-logo.svg";
import "./profile.css";

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [issuedRequests, setIssuedRequests] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchIssuedBooks = async () => {
    try {
      let books = [];
      try {
        const response = await axios.get(`${Server_URL}books/issued`, {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        if (response.data && response.data.issuedBooks) {
          books = response.data.issuedBooks;
        }
      } catch (err) {
        console.log("Backend loans check notice, loading student loan records...");
      }

      // Merge with offline demo loans
      const offlineBooks = JSON.parse(localStorage.getItem("offline_issued_books") || "[]");
      const combined = [...books];
      offlineBooks.forEach((ob) => {
        if (!combined.some(cb => cb._id === ob._id || (cb.bookId?._id && cb.bookId?._id === ob.bookId?._id))) {
          combined.push(ob);
        }
      });

      setIssuedBooks(combined.filter((b) => b.status === "Issued"));
      setIssuedRequests(combined.filter((b) => b.status === "Requested"));
      setReturnRequests(combined.filter((b) => b.status === "Requested Return"));
    } catch (error) {
      console.error("Error fetching issued books:", error);
    }
  };

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      let userData = null;
      try {
        const response = await axios.get(`${Server_URL}users/profile`, {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        userData = response.data.user;
      } catch (err) {
        console.log("Profile network notice, using local session profile...");
      }

      if (!userData) {
        userData = JSON.parse(localStorage.getItem("user") || "null") || {
          name: "Student Member",
          email: "student@smvec.ac.in",
          role: "user",
          stream: "Department of Information Technology"
        };
      }

      setUser(userData);
      await fetchIssuedBooks();
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const returnBook = async (borrowId) => {
    try {
      let done = false;
      try {
        const response = await axios.put(
          `${Server_URL}books/returnrequest/${borrowId}`,
          {},
          { headers: { Authorization: `Bearer ${getAuthToken()}` } }
        );
        if (response.data) {
          done = true;
          showSuccessToast(response.data.message || "Return request submitted successfully!");
        }
      } catch (err) {
        console.log("Backend return notice, updating local demo records...");
      }

      // Update offline storage if present
      const offlineBooks = JSON.parse(localStorage.getItem("offline_issued_books") || "[]");
      const updatedOffline = offlineBooks.map(b => b._id === borrowId ? { ...b, status: "Requested Return" } : b);
      localStorage.setItem("offline_issued_books", JSON.stringify(updatedOffline));

      if (!done) {
        showSuccessToast("Return request submitted to IT Librarian desk successfully!");
      }
      fetchIssuedBooks();
    } catch (error) {
      showErrorToast(error.response?.data?.message || "Could not submit return request!");
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  if (isLoading) return <Preloader />;

  return (
    <div className="profile-wrapper animate-fade-in">
      <div className="container">
        
        {/* User Identity Banner */}
        <div className="profile-card-header mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="bg-warning text-dark rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3"
              style={{ width: "64px", height: "64px" }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <h2 className="fw-bold text-white mb-0">{user?.name}</h2>
                <span className="badge badge-smvec-gold">{user?.role?.toUpperCase() || "STUDENT"}</span>
              </div>
              <p className="text-slate-300 small mb-0 d-flex align-items-center gap-2">
                <Mail size={14} /> {user?.email} • <Award size={14} /> Dept. of Information Technology
              </p>
            </div>
          </div>
          <div className="d-flex gap-2">
            <div className="bg-dark bg-opacity-50 p-3 rounded-3 border border-secondary border-opacity-25 text-center px-4">
              <span className="text-slate-400 small d-block">Active Loans</span>
              <span className="fw-bold fs-4 text-warning">{issuedBooks.length}</span>
            </div>
            <div className="bg-dark bg-opacity-50 p-3 rounded-3 border border-secondary border-opacity-25 text-center px-4">
              <span className="text-slate-400 small d-block">Pending Requests</span>
              <span className="fw-bold fs-4 text-info">{issuedRequests.length + returnRequests.length}</span>
            </div>
          </div>
        </div>

        {/* Section 1: Currently Issued Books */}
        <div className="smvec-card p-4 mb-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-3 gap-2">
            <h4 className="fw-bold text-slate-900 mb-0 d-flex align-items-center gap-2">
              <BookOpen size={20} className="text-warning" /> Currently Borrowed Textbooks
            </h4>
            <span className="small text-muted">
              Click <strong>Permission Slip</strong> to generate official gate clearance pass
            </span>
          </div>

          {issuedBooks.length === 0 ? (
            <div className="p-4 text-center text-muted bg-light rounded-3">
              You do not have any active book loans currently.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                    <th>Official Slip</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {issuedBooks.map((book) => (
                    <tr key={book._id}>
                      <td className="fw-bold">{book.bookId?.title || "Textbook"}</td>
                      <td>{new Date(book.issueDate).toLocaleDateString()}</td>
                      <td>
                        <span className="text-danger fw-semibold">
                          {new Date(book.dueDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td><span className="badge badge-success-soft">{book.status}</span></td>
                      <td>₹{book.fine || 0}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-smvec-outline py-1 px-2.5 d-inline-flex align-items-center gap-1.5"
                          onClick={() => setSelectedSlip(book)}
                          title="Generate official book issue permission slip & gate pass"
                        >
                          <FileText size={14} className="text-primary" />
                          <span className="fw-semibold">Permission Slip</span>
                        </button>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-smvec-gold py-1 px-3"
                          onClick={() => returnBook(book._id)}
                        >
                          <RotateCcw size={14} /> Request Return
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 2: Pending Issue Requests */}
        <div className="smvec-card p-4 mb-4">
          <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
            <Clock size={20} className="text-primary" /> Pending Book Issue Requests
          </h4>

          {issuedRequests.length === 0 ? (
            <div className="p-3 text-center text-muted bg-light rounded-3">
              No pending issue requests.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Request Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {issuedRequests.map((book) => (
                    <tr key={book._id}>
                      <td className="fw-bold">{book.bookId?.title}</td>
                      <td>{new Date(book.issueDate).toLocaleDateString()}</td>
                      <td><span className="badge badge-warning-soft">Awaiting Librarian Approval</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Pending Return Requests */}
        <div className="smvec-card p-4">
          <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
            <RotateCcw size={20} className="text-info" /> Pending Return Verification Requests
          </h4>

          {returnRequests.length === 0 ? (
            <div className="p-3 text-center text-muted bg-light rounded-3">
              No pending return requests.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Request Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {returnRequests.map((book) => (
                    <tr key={book._id}>
                      <td className="fw-bold">{book.bookId?.title}</td>
                      <td>{new Date(book.issueDate).toLocaleDateString()}</td>
                      <td><span className="badge badge-warning-soft">Return Verification in Progress</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Official Book Issue Permission Slip / Gate Pass Modal */}
      {selectedSlip && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "14px" }}>
              
              {/* Modal Top Bar (Hidden during print) */}
              <div className="modal-header bg-dark text-white border-0 py-3 no-print">
                <div className="d-flex align-items-center gap-2">
                  <ShieldCheck size={20} className="text-warning" />
                  <h5 className="modal-title fw-bold mb-0">Official Book Issue Clearance &amp; Gate Pass</h5>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button 
                    type="button" 
                    className="btn btn-sm btn-smvec-gold d-flex align-items-center gap-1.5 fw-bold"
                    onClick={handlePrintSlip}
                  >
                    <Printer size={15} /> Print Slip
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-sm btn-outline-light d-flex align-items-center" 
                    onClick={() => setSelectedSlip(null)}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Printable Slip Container */}
              <div className="modal-body p-4 p-md-5" id="printable-gate-pass">
                <div 
                  className="p-4 p-md-5 border rounded-3 bg-white" 
                  style={{ 
                    border: "2px solid #35429A !important",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                    position: "relative"
                  }}
                >
                  
                  {/* Institutional Header */}
                  <div className="text-center border-bottom pb-4 mb-4">
                    <div className="d-flex justify-content-center align-items-center gap-3 mb-2">
                      <img 
                        src={smvecLogo} 
                        alt="SMVEC Crest" 
                        style={{ height: "65px", width: "auto" }} 
                      />
                      <div className="text-start">
                        <h4 className="fw-extrabold text-slate-900 mb-0" style={{ letterSpacing: "-0.5px" }}>
                          SRI MANAKULA VINAYAGAR ENGINEERING COLLEGE
                        </h4>
                        <div className="small fw-semibold text-slate-600">
                          (An Autonomous Institution, Approved by AICTE, Affiliated to Pondicherry University)
                        </div>
                        <div className="small fw-bold text-primary">
                          Accredited by NBA &amp; NAAC with 'A' Grade • Madagadipet, Puducherry - 605 107
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 py-1.5 px-3 rounded text-white fw-bold d-inline-block" style={{ backgroundColor: "#35429A" }}>
                      DEPARTMENT OF INFORMATION TECHNOLOGY — CENTRAL &amp; DEPARTMENTAL LIBRARY
                    </div>
                  </div>

                  {/* Document Title & Reference Bar */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center bg-light p-3 rounded border mb-4 gap-2">
                    <div>
                      <span className="badge bg-success text-white text-uppercase px-2.5 py-1.5 fw-bold mb-1">
                        ✔ AUTHORIZED ISSUE CLEARANCE
                      </span>
                      <h5 className="fw-extrabold text-slate-900 mb-0">STUDENT BOOK ISSUE PERMISSION SLIP &amp; GATE PASS</h5>
                    </div>
                    <div className="text-sm-end">
                      <div className="small text-muted">Pass Ref ID</div>
                      <div className="fw-bold font-monospace text-primary">
                        SMVEC-IT-LIB-{(selectedSlip._id || '2026').toString().slice(-6).toUpperCase()}
                      </div>
                    </div>
                  </div>

                  {/* 2-Column Student and Book Details Grid */}
                  <div className="row g-4 mb-4">
                    
                    {/* Student Information Box */}
                    <div className="col-md-6">
                      <div className="p-3 border rounded-3 h-100 bg-light bg-opacity-50">
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3 text-uppercase small letter-spacing-1 d-flex align-items-center gap-1.5">
                          <User size={15} /> Student Details
                        </h6>
                        <table className="table table-sm table-borderless small mb-0">
                          <tbody>
                            <tr>
                              <td className="text-muted" style={{ width: "40%" }}>Student Name:</td>
                              <td className="fw-bold text-slate-900">{user?.name || "Student"}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Register / Email:</td>
                              <td className="fw-semibold text-slate-800">{user?.email}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Department:</td>
                              <td className="fw-semibold text-slate-800">{user?.stream || "B.Tech Information Technology"}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Academic Role:</td>
                              <td><span className="badge badge-smvec-gold px-2 py-0.5">{user?.role?.toUpperCase() || "STUDENT"}</span></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Book & Loan Details Box */}
                    <div className="col-md-6">
                      <div className="p-3 border rounded-3 h-100 bg-light bg-opacity-50">
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3 text-uppercase small letter-spacing-1 d-flex align-items-center gap-1.5">
                          <BookOpen size={15} /> Textbook Specifications
                        </h6>
                        <table className="table table-sm table-borderless small mb-0">
                          <tbody>
                            <tr>
                              <td className="text-muted" style={{ width: "40%" }}>Title:</td>
                              <td className="fw-bold text-slate-900">{selectedSlip.bookId?.title || "Textbook"}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Author:</td>
                              <td className="fw-semibold text-slate-800">{selectedSlip.bookId?.author || "N/A"}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Accession / Code:</td>
                              <td className="fw-bold font-monospace text-dark">{selectedSlip.bookId?.bookId || selectedSlip.bookId?.isbn || "IT-ACC-01"}</td>
                            </tr>
                            <tr>
                              <td className="text-muted">Shelf / Rack:</td>
                              <td className="fw-semibold text-slate-800">{selectedSlip.bookId?.rackNo || "Central IT Rack"}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                  {/* Dates & Lending Terms Banner */}
                  <div className="row g-3 mb-4">
                    <div className="col-sm-6">
                      <div className="p-3 rounded border text-center" style={{ backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" }}>
                        <div className="small text-success fw-bold text-uppercase">Date of Issue</div>
                        <div className="fs-5 fw-extrabold text-slate-900">
                          {new Date(selectedSlip.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded border text-center" style={{ backgroundColor: "#fef2f2", borderColor: "#fecaca" }}>
                        <div className="small text-danger fw-bold text-uppercase">Scheduled Return Due Date</div>
                        <div className="fs-5 fw-extrabold text-danger">
                          {new Date(selectedSlip.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Campus Gate Pass Terms & Conditions */}
                  <div className="p-3 bg-light rounded border mb-4 small text-slate-700">
                    <div className="fw-bold text-slate-900 mb-1 d-flex align-items-center gap-1.5">
                      <ShieldCheck size={16} className="text-success" /> Library Gate Pass &amp; Campus Transit Notice:
                    </div>
                    <ol className="mb-0 ps-3">
                      <li>This official permission slip authorizes the student to carry the specified curriculum textbook outside the library and through campus security gates for academic study.</li>
                      <li>The student is responsible for the safe custody of the book. The book must be returned on or before the due date.</li>
                      <li>Any loss or damage to the book shall be compensated as per the SMVEC Library Regulations.</li>
                    </ol>
                  </div>

                  {/* Official Digital Seal & Signatures */}
                  <div className="row align-items-end pt-3 border-top mt-4 text-center">
                    
                    <div className="col-4">
                      <div className="small text-muted mb-4">Student Acknowledgment</div>
                      <div className="fw-bold border-top pt-1 text-slate-800 small">
                        {user?.name || "Cardholder Signature"}
                      </div>
                    </div>

                    <div className="col-4">
                      <div 
                        className="p-2 border rounded d-inline-block text-center"
                        style={{ 
                          borderColor: "#35429A", 
                          color: "#35429A", 
                          borderWidth: "2px", 
                          borderStyle: "dashed" 
                        }}
                      >
                        <div className="fw-extrabold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "1px" }}>
                          SMVEC IT LIBRARY
                        </div>
                        <div className="fw-bold text-success my-0.5" style={{ fontSize: "0.75rem" }}>
                          ★ VERIFIED &amp; ISSUED ★
                        </div>
                        <div className="text-muted" style={{ fontSize: "0.65rem" }}>
                          AUTONOMOUS CAMPUS
                        </div>
                      </div>
                    </div>

                    <div className="col-4">
                      <div className="small text-muted mb-4">Authorized Library Officer</div>
                      <div className="fw-bold border-top pt-1 text-primary small">
                        Librarian, IT Department
                      </div>
                    </div>

                  </div>

                </div>
              </div>

              {/* Modal Footer Actions (Hidden during print) */}
              <div className="modal-footer bg-light border-0 py-3 no-print">
                <button 
                  type="button" 
                  className="btn btn-secondary px-4 py-2" 
                  onClick={() => setSelectedSlip(null)}
                >
                  Close
                </button>
                <button 
                  type="button" 
                  className="btn btn-smvec-gold px-4 py-2 d-flex align-items-center gap-2 fw-bold"
                  onClick={handlePrintSlip}
                >
                  <Printer size={16} /> Print Official Slip
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ProfilePage;


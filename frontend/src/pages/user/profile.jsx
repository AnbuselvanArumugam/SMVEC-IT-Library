import React, { useEffect, useState } from "react";
import axios from "axios";
import { User, BookOpen, Clock, AlertTriangle, CheckCircle, RotateCcw, Shield, Mail, Award } from "lucide-react";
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
  const [isLoading, setIsLoading] = useState(true);

  const fetchIssuedBooks = async () => {
    try {
      const response = await axios.get(`${Server_URL}books/issued`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      const books = response.data.issuedBooks || [];
      setIssuedBooks(books.filter((b) => b.status === "Issued"));
      setIssuedRequests(books.filter((b) => b.status === "Requested"));
      setReturnRequests(books.filter((b) => b.status === "Requested Return"));
    } catch (error) {
      console.error("Error fetching issued books:", error);
    }
  };

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${Server_URL}users/profile`, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      setUser(response.data.user);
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
      const response = await axios.put(
        `${Server_URL}books/returnrequest/${borrowId}`,
        {},
        { headers: { Authorization: `Bearer ${getAuthToken()}` } }
      );
      showSuccessToast(response.data.message || "Return request submitted successfully!");
      fetchIssuedBooks();
    } catch (error) {
      showErrorToast(error.response?.data?.message || "Could not submit return request!");
    }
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
          <h4 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
            <BookOpen size={20} className="text-warning" /> Currently Borrowed Textbooks
          </h4>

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
    </div>
  );
}

export default ProfilePage;

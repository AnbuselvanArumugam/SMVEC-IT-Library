import React, { useEffect, useState } from "react";
import axios from "axios";
import { BookMarked, BookOpen } from "lucide-react";
import { Server_URL } from "../../utils/config";
import Preloader from "../../components/Preloader";

export default function BooksBorrowed() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const url = Server_URL + "librarian/bookissued";
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      setRequests(res.data.requests || []);
    } catch (err) {
      console.error("Error fetching issued loans", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) return <Preloader />;

  return (
    <div className="py-4 animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        
        <div className="mb-4">
          <span className="badge badge-smvec-gold mb-1">SMVEC IT Department</span>
          <h2 className="section-title mb-0">Active Book Loans Master Register</h2>
        </div>

        <div className="smvec-card p-4">
          {requests.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <BookOpen size={40} className="text-primary mb-2 mx-auto d-block" />
              <h5>No active loans on record.</h5>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table-styled">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Book Title</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Loan Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td className="fw-bold text-slate-900">{req.userId?.name || "N/A"}</td>
                      <td className="fw-bold text-primary">{req.bookId?.title || "N/A"}</td>
                      <td>{new Date(req.issueDate).toLocaleDateString()}</td>
                      <td>
                        <span className="text-danger fw-semibold">
                          {new Date(req.dueDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td><span className="badge badge-success-soft">{req.status}</span></td>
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

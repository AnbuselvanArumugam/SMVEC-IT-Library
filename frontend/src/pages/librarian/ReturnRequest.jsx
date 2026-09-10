import React, { useEffect, useState } from "react";
import axios from "axios";
import { CheckCircle, RotateCcw, Clock } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import Preloader from "../../components/Preloader";

export default function ReturnRequest() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const url = Server_URL + "librarian/returnrequest";
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      setRequests(res.data.requests || []);
    } catch (err) {
      console.error("Error fetching return requests", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const approveRequest = async (id) => {
    try {
      const url = Server_URL + "librarian/approvereturnrequest/" + id;
      const response = await axios.put(url, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      showSuccessToast(response.data.message || "Book return approved and stock updated!");
      setRequests((prev) => prev.filter((req) => req._id !== id));
    } catch (err) {
      showErrorToast("Failed to approve return request!");
    }
  };

  if (loading) return <Preloader />;

  return (
    <div className="py-4 animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        
        <div className="mb-4">
          <span className="badge badge-smvec-gold mb-1">SMVEC IT Department</span>
          <h2 className="section-title mb-0">Return Verification Queue</h2>
        </div>

        <div className="smvec-card p-4">
          {requests.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <RotateCcw size={40} className="text-info mb-2 mx-auto d-block" />
              <h5>No pending book return requests.</h5>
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
                    <th>Overdue Fine</th>
                    <th>Status</th>
                    <th>Librarian Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td className="fw-bold text-slate-900">{req.userId?.name || "N/A"}</td>
                      <td className="fw-bold text-primary">{req.bookId?.title || "N/A"}</td>
                      <td>{new Date(req.issueDate).toLocaleDateString()}</td>
                      <td>{new Date(req.dueDate).toLocaleDateString()}</td>
                      <td><span className="fw-bold text-danger">₹{req.fine || 0}</span></td>
                      <td><span className="badge badge-warning-soft">{req.status}</span></td>
                      <td>
                        <button
                          className="btn btn-sm btn-smvec-gold"
                          onClick={() => approveRequest(req._id)}
                        >
                          <CheckCircle size={14} /> Confirm Return
                        </button>
                      </td>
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

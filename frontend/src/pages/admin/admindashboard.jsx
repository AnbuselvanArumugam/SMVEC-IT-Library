import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Pie } from "react-chartjs-2";
import "chart.js/auto";
import { 
  LayoutDashboard, Users, UserCheck, BookOpen, BookMarked, 
  CheckCircle, PlusCircle, Layers, ShieldCheck, Activity, Clock, RotateCcw, ExternalLink, Download
} from "lucide-react";
import { Server_URL } from "../../utils/config";
import smvecLogo from "../../assets/smvec-logo.svg";
import fallbackBooksData from "../../assets/all_books.json";
import "./AdminDashboard.css";

const initialCategoryCount = {};
(fallbackBooksData || []).forEach((b) => {
  if (b.category) initialCategoryCount[b.category] = (initialCategoryCount[b.category] || 0) + 1;
});
const initialLabels = Object.keys(initialCategoryCount);
const initialData = Object.values(initialCategoryCount);

const AdminDashboard = () => {
  const [selectedSection, setSelectedSection] = useState("dashboard");
  const [user, setUser] = useState([]);
  const [lib, setLib] = useState([]);
  const [books, setBooks] = useState(fallbackBooksData || []);
  const [latestBooks, setLatestBooks] = useState([]);
  const [totalUser, setTotalUser] = useState(0);
  const [totalLib, setTotalLib] = useState(0);
  const [totalBooks, setTotalBooks] = useState((fallbackBooksData || []).length);
  const [borrowedBooks, setBorrowedBooks] = useState(0);
  const [occupancyPercent, setOccupancyPercent] = useState(0);
  const [categoryData, setCategoryData] = useState({
    labels: initialLabels,
    datasets: [
      {
        data: initialData,
        backgroundColor: [
          "#35429A",
          "#DBA328",
          "#2563eb",
          "#059669",
          "#d97706",
          "#7c3aed",
          "#dc2626",
          "#475569"
        ],
      },
    ],
  });

  const role = localStorage.getItem("role");

  async function getUsers() {
    try {
      const url = Server_URL + "users";
      const token = localStorage.getItem("authToken");
      const result = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!result.data.error) {
        const { user } = result.data;
        const students = (user || []).filter((u) => u.role === "user");
        const librarians = (user || []).filter((u) => u.role === "librarian");
        setUser(students);
        setLib(librarians);
        setTotalUser(students.length);
        setTotalLib(librarians.length);
      }
    } catch (error) {
      console.error("Notice fetching users:", error);
    }
  }

  async function getBooks() {
    try {
      const url = Server_URL + "books";
      const result = await axios.get(url);
      if (!result.data.error) {
        const { books, totalBooks } = result.data;
        const allBooks = books || [];
        setBooks(allBooks);
        setTotalBooks(totalBooks || allBooks.length);

        const categoryCount = allBooks.reduce((acc, book) => {
          acc[book.category] = (acc[book.category] || 0) + 1;
          return acc;
        }, {});

        const labels = Object.keys(categoryCount);
        const data = Object.values(categoryCount);
        setCategoryData({
          labels,
          datasets: [
            {
              data,
              backgroundColor: [
                "#35429A",
                "#DBA328",
                "#2563eb",
                "#059669",
                "#d97706",
                "#7c3aed",
                "#dc2626",
                "#475569"
              ],
            },
          ],
        });

        const borrowed = allBooks.reduce((acc, book) => {
          return acc + ((book.totalCopies || 5) - (book.availableCopies || 0));
        }, 0);
        setBorrowedBooks(borrowed);

        const total = allBooks.reduce((acc, book) => acc + (book.totalCopies || 5), 0);
        const occupancy = total ? Math.round((borrowed / total) * 100) : 0;
        setOccupancyPercent(occupancy);
      }
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  }

  async function getLatestBooks() {
    try {
      const url = Server_URL + "books/new";
      const result = await axios.get(url);
      if (!result.data.error) {
        setLatestBooks(result.data.books || []);
      }
    } catch (error) {
      console.error("Error fetching latest books:", error);
    }
  }

  useEffect(() => {
    getUsers();
    getBooks();
    getLatestBooks();
  }, []);

  return (
    <div className="admin-dashboard container-fluid py-4 px-3 px-md-4 animate-fade-in">
      
      {/* Header Workspace Title Bar */}
      <div className="smvec-card p-4 mb-4 bg-white border shadow-sm">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <div className="bg-white p-2 rounded border shadow-sm">
              <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "45px", width: "auto" }} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge badge-smvec-gold">{role === "admin" ? "System Admin" : "Librarian Workspace"}</span>
                <span className="badge badge-smvec-blue">IT Department</span>
              </div>
              <h2 className="fw-extrabold text-slate-900 mb-0" style={{ fontSize: "1.75rem" }}>
                Library Operations &amp; Management Dashboard
              </h2>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <a
              href="/assets/Final_Book_details.xlsx"
              download="Final_Book_details.xlsx"
              className="btn btn-smvec-gold btn-sm px-3 d-inline-flex align-items-center gap-1.5 fw-bold"
              title="Download Master Excel Book Register Asset"
            >
              <Download size={15} /> Download Book Register (.xlsx)
            </a>
            <Link to="/admin/addbook" className="btn btn-smvec-primary btn-sm px-3 d-inline-flex align-items-center gap-1.5 fw-bold">
              <PlusCircle size={15} /> Add IT Book
            </Link>
            <Link to="/admin/viewbook" className="btn btn-smvec-outline btn-sm px-3 d-inline-flex align-items-center gap-1.5 fw-bold">
              <BookOpen size={15} /> View Inventory
            </Link>
          </div>
        </div>

        {/* Section Filter Tabs */}
        <div className="d-flex flex-wrap gap-2 mt-4 pt-3 border-top">
          <button
            className={`btn btn-sm ${selectedSection === "dashboard" ? "btn-smvec-primary" : "btn-light border"}`}
            onClick={() => setSelectedSection("dashboard")}
          >
            <LayoutDashboard size={15} /> Overview Analytics
          </button>
          <button
            className={`btn btn-sm ${selectedSection === "books" ? "btn-smvec-primary" : "btn-light border"}`}
            onClick={() => setSelectedSection("books")}
          >
            <BookOpen size={15} /> Book Inventory ({totalBooks})
          </button>
          <button
            className={`btn btn-sm ${selectedSection === "users" ? "btn-smvec-primary" : "btn-light border"}`}
            onClick={() => setSelectedSection("users")}
          >
            <Users size={15} /> Registered Students ({totalUser})
          </button>
          {role === "admin" && (
            <button
              className={`btn btn-sm ${selectedSection === "librarians" ? "btn-smvec-primary" : "btn-light border"}`}
              onClick={() => setSelectedSection("librarians")}
            >
              <UserCheck size={15} /> Department Librarians ({totalLib})
            </button>
          )}
        </div>
      </div>

      {/* Main Content Sections */}
      {selectedSection === "dashboard" && (
        <>
          {/* 3 Stat Cards */}
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="stat-card-admin">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-bold">TOTAL INVENTORY</span>
                  <BookOpen size={22} className="text-primary" />
                </div>
                <h2 className="fw-extrabold text-slate-900 mb-1">{totalBooks}</h2>
                <span className="small text-muted">1,023 Real IT Dept Books</span>
              </div>
            </div>

            <div className="col-md-4">
              <div className="stat-card-admin">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-bold">REGISTERED STUDENTS</span>
                  <Users size={22} className="text-success" />
                </div>
                <h2 className="fw-extrabold text-slate-900 mb-1">{totalUser}</h2>
                <span className="small text-muted">Active Student Accounts</span>
              </div>
            </div>

            <div className="col-md-4">
              <div className="stat-card-admin">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-muted fw-bold">SUBJECT CATEGORIES</span>
                  <Layers size={22} className="text-warning" />
                </div>
                <h2 className="fw-extrabold text-slate-900 mb-1">{categoryData.labels.length || 8}</h2>
                <span className="small text-muted">Academic IT Streams</span>
              </div>
            </div>
          </div>

          {/* Quick Staff Action Shortcuts */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="smvec-card p-3.5 bg-white border">
                <h6 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2">
                  <ShieldCheck size={18} className="text-primary" /> Staff Task Shortcuts &amp; Queues
                </h6>
                <div className="row g-2">
                  <div className="col-md-3 col-6">
                    <Link to="/admin/issuerequest" className="btn btn-outline-primary w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 fw-bold small">
                      <Clock size={16} /> Pending Issue Queue
                    </Link>
                  </div>
                  <div className="col-md-3 col-6">
                    <Link to="/admin/returnrequest" className="btn btn-outline-warning text-dark w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 fw-bold small">
                      <RotateCcw size={16} /> Pending Return Queue
                    </Link>
                  </div>
                  <div className="col-md-3 col-6">
                    <Link to="/admin/issued" className="btn btn-outline-secondary w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 fw-bold small">
                      <BookMarked size={16} /> Active Student Loans Log
                    </Link>
                  </div>
                  <div className="col-md-3 col-6">
                    <Link to="/admin/viewbook" className="btn btn-outline-success w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 fw-bold small">
                      <BookOpen size={16} /> Inventory Manager
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts & Activity Feed */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="smvec-card p-4 h-100 bg-white">
                <h5 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2 border-bottom pb-2">
                  <Layers size={18} className="text-warning" /> Subject Category Distribution
                </h5>
                <div style={{ height: "260px" }}>
                  <Pie
                    data={categoryData}
                    options={{
                      plugins: { legend: { position: "bottom", labels: { usePointStyle: true, font: { size: 11 } } } },
                      maintainAspectRatio: false,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="smvec-card p-4 h-100 bg-white">
                <h5 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2 border-bottom pb-2">
                  <Activity size={18} className="text-primary" /> Master Catalog Recent Additions
                </h5>
                <div className="d-flex flex-column gap-2" style={{ maxHeight: "260px", overflowY: "auto" }}>
                  {latestBooks.slice(0, 6).map((book, idx) => (
                    <div key={idx} className="p-2.5 rounded-3 bg-light d-flex align-items-center justify-content-between border">
                      <div>
                        <h6 className="fw-bold text-slate-900 mb-0 small">{book.title}</h6>
                        <span className="small text-muted" style={{ fontSize: "0.75rem" }}>
                          {book.category} • by {book.author}
                        </span>
                      </div>
                      <span className="badge badge-smvec-gold" style={{ fontSize: "0.65rem" }}>
                        {book.rackNo || "Rack 1"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Section: Books Inventory Master List */}
      {selectedSection === "books" && (
        <div className="smvec-card p-4 bg-white border">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h4 className="fw-bold text-slate-900 mb-0">IT Books Master Inventory ({books.length})</h4>
            <Link to="/admin/addbook" className="btn btn-sm btn-smvec-gold font-bold">
              + Add Book
            </Link>
          </div>
          <div className="table-responsive">
            <table className="admin-table-styled">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Book Code / ID</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Rack No</th>
                  <th>Copies</th>
                </tr>
              </thead>
              <tbody>
                {books.slice(0, 50).map((b, idx) => (
                  <tr key={idx}>
                    <td className="fw-bold">{idx + 1}</td>
                    <td><span className="badge bg-dark text-warning font-monospace">{b.bookId || `IT-${idx+1}`}</span></td>
                    <td className="fw-bold text-slate-900">{b.title}</td>
                    <td>{b.author}</td>
                    <td><span className="badge badge-smvec-blue">{b.category}</span></td>
                    <td><span className="badge bg-light text-dark border">{b.rackNo || "Rack 1"}</span></td>
                    <td>
                      <span className={`badge ${b.availableCopies > 0 ? "badge-success-soft" : "badge-danger-soft"}`}>
                        {b.availableCopies ?? b.totalCopies ?? 1} / {b.totalCopies ?? 1} Available
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section: Students List */}
      {selectedSection === "users" && (
        <div className="smvec-card p-4 bg-white border">
          <h4 className="fw-bold text-slate-900 mb-3">Registered IT Department Students ({user.length})</h4>
          <div className="table-responsive">
            <table className="admin-table-styled">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Email Address</th>
                  <th>Branch / Stream</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {user.map((u, idx) => (
                  <tr key={idx}>
                    <td className="fw-bold">{idx + 1}</td>
                    <td className="fw-bold text-slate-900">{u.name}</td>
                    <td className="font-monospace">{u.email}</td>
                    <td><span className="badge badge-smvec-blue">{u.stream || "Information Technology"}</span></td>
                    <td><span className="badge badge-success-soft">STUDENT</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section: Librarians List */}
      {selectedSection === "librarians" && (
        <div className="smvec-card p-4 bg-white border">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h4 className="fw-bold text-slate-900 mb-0">Department Librarians ({lib.length})</h4>
            <Link to="/admin/addlibrarian" className="btn btn-sm btn-smvec-gold fw-bold">
              + Register Librarian
            </Link>
          </div>
          <div className="table-responsive">
            <table className="admin-table-styled">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {lib.map((l, idx) => (
                  <tr key={idx}>
                    <td className="fw-bold">{idx + 1}</td>
                    <td className="fw-bold text-slate-900">{l.name}</td>
                    <td className="font-monospace">{l.email}</td>
                    <td><span className="badge badge-smvec-gold">{l.role?.toUpperCase()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;

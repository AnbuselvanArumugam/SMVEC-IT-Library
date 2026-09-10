import { useState, useEffect } from "react";
import axios from "axios";
import { Edit2, Trash2, Search, BookOpen, Layers, X, PlusCircle, Check, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import Preloader from "../../components/Preloader";
import smvecLogo from "../../assets/smvec-logo.svg";
import fallbackBooksData from "../../assets/all_books.json";

const initialBooks = (fallbackBooksData || []).map((b, i) => ({
  ...b,
  _id: b.bookId || `fallback-${i}`,
  totalCopies: b.totalCopies || 1,
  availableCopies: b.availableCopies ?? b.totalCopies ?? 1
}));

const ViewBooks = () => {
  const [books, setBooks] = useState(initialBooks);
  const [filteredBooks, setFilteredBooks] = useState(initialBooks);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Pagination for 60FPS performance
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 24;

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "",
    isbn: "",
    price: "",
    totalCopies: "",
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      if (books.length === 0) setIsLoading(true);
      const response = await axios.get(`${Server_URL}books`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      if (!response.data.error) {
        const bookList = response.data.books || [];
        setBooks(bookList);
        setFilteredBooks(bookList);
      }
    } catch (error) {
      console.error("Error fetching books:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    setCurrentPage(1);
    if (!q.trim()) {
      setFilteredBooks(books);
    } else {
      const filtered = books.filter(
        (b) =>
          b.title?.toLowerCase().includes(q.toLowerCase()) ||
          b.author?.toLowerCase().includes(q.toLowerCase()) ||
          b.category?.toLowerCase().includes(q.toLowerCase()) ||
          b.isbn?.toLowerCase().includes(q.toLowerCase())
      );
      setFilteredBooks(filtered);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this textbook from inventory?")) return;
    try {
      await axios.delete(`${Server_URL}books/delete/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      showSuccessToast("Book removed from inventory successfully!");
      fetchBooks();
    } catch (error) {
      showErrorToast("Failed to delete book!");
    }
  };

  const handleEdit = (book) => {
    setSelectedBook(book);
    setFormData({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      isbn: book.isbn || "",
      price: book.price || "",
      totalCopies: book.totalCopies || "",
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`${Server_URL}books/update/${selectedBook._id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
      });
      showSuccessToast("Inventory updated successfully!");
      setShowModal(false);
      fetchBooks();
    } catch (error) {
      showErrorToast("Failed to update book!");
    }
  };

  if (isLoading && books.length === 0) return <Preloader />;

  return (
    <div className="py-4 animate-fade-in" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
          <div>
            <span className="badge badge-smvec-gold mb-1">SMVEC IT Department</span>
            <h2 className="section-title mb-0">Inventory Master Management</h2>
          </div>
          <div className="mt-3 mt-md-0 d-flex flex-wrap align-items-center gap-2">
            <a
              href="/assets/Final_Book_details.xlsx"
              download="Final_Book_details.xlsx"
              className="btn btn-sm btn-smvec-gold d-inline-flex align-items-center gap-1.5 fw-bold"
              title="Download Master Excel Book Register Asset"
            >
              <Download size={15} /> Book Register (.xlsx)
            </a>
            <div className="position-relative" style={{ minWidth: "260px" }}>
              <Search size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, author, category..."
                className="smvec-input ps-5"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
          </div>
        </div>

        {/* Books Cards Grid */}
        <div className="row g-4">
          {filteredBooks.slice((currentPage - 1) * booksPerPage, currentPage * booksPerPage).map((book) => (
            <div key={book._id} className="col-lg-3 col-md-4 col-sm-6">
              <div className="smvec-card h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="position-relative" style={{ height: "180px", backgroundColor: "#f1f5f9" }}>
                    <img
                      src={book.coverImage || "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80"}
                      alt={book.title}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80";
                      }}
                    />
                    <span className="badge badge-smvec-blue position-absolute top-0 start-0 m-2">
                      {book.category}
                    </span>
                  </div>
                  
                  <div className="p-3">
                    <h6 className="fw-bold text-slate-900 mb-1 text-truncate" title={book.title}>
                      {book.title}
                    </h6>
                    <p className="text-muted small text-truncate mb-2">by {book.author}</p>
                    <div className="d-flex justify-content-between small text-slate-600 border-top pt-2">
                      <span>ISBN: {book.isbn || "N/A"}</span>
                      <span className="fw-bold text-primary">Copies: {book.availableCopies ?? book.totalCopies ?? 1}/{book.totalCopies ?? 1}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-0 d-flex gap-2">
                  <button className="btn btn-sm btn-smvec-outline flex-grow-1" onClick={() => handleEdit(book)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(book._id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {Math.ceil(filteredBooks.length / booksPerPage) > 1 && (
          <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 mt-4 pt-3 border-top">
            <div className="text-muted small">
              Showing <strong>{((currentPage - 1) * booksPerPage) + 1}</strong> - <strong>{Math.min(currentPage * booksPerPage, filteredBooks.length)}</strong> of <strong>{filteredBooks.length}</strong> Volumes
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 fw-bold"
                onClick={() => { setCurrentPage((prev) => Math.max(prev - 1, 1)); window.scrollTo({ top: 100, behavior: 'smooth' }); }}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={15} /> Previous
              </button>
              <span className="px-2 small fw-bold text-slate-800">
                Page {currentPage} of {Math.ceil(filteredBooks.length / booksPerPage)}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 fw-bold"
                onClick={() => { setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filteredBooks.length / booksPerPage))); window.scrollTo({ top: 100, behavior: 'smooth' }); }}
                disabled={currentPage === Math.ceil(filteredBooks.length / booksPerPage)}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showModal && selectedBook && (
          <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "16px", overflow: "hidden" }}>
                <div className="modal-header bg-dark text-white">
                  <h5 className="modal-title fw-bold text-warning d-flex align-items-center gap-2">
                    <Edit2 size={18} /> Edit Textbook Specifications
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                </div>
                
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-bold">Title</label>
                      <input type="text" className="smvec-input" name="title" value={formData.title} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Author</label>
                      <input type="text" className="smvec-input" name="author" value={formData.author} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Category</label>
                      <input type="text" className="smvec-input" name="category" value={formData.category} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold">ISBN</label>
                      <input type="text" className="smvec-input" name="isbn" value={formData.isbn} onChange={handleChange} />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Total Copies</label>
                      <input type="number" className="smvec-input" name="totalCopies" value={formData.totalCopies} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-secondary px-4" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="button" className="btn btn-smvec-gold px-4" onClick={handleUpdate}>
                    <Check size={16} /> Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ViewBooks;

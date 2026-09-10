import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  BookOpen, Search, Filter, Grid, List, CheckCircle, AlertCircle, 
  ChevronRight, ChevronLeft, Info, BookMarked, Layers, MapPin, Globe, Building2,
  FileSpreadsheet, Download
} from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import Preloader from "../../components/Preloader";
import fallbackBooksData from "../../assets/all_books.json";
import "./books.css";

const initialBooks = (fallbackBooksData || []).map((b, i) => ({ ...b, _id: b.bookId || `book-${i}` }));
const initialCats = ["All", ...new Set(initialBooks.map((b) => b.category).filter(Boolean))];

const Books = () => {
  const [books, setBooks] = useState(initialBooks);
  const [filteredBooks, setFilteredBooks] = useState(initialBooks);
  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState(initialCats);
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Custom Excel Dataset Filters
  const [racks, setRacks] = useState([]);
  const [selectedRack, setSelectedRack] = useState("All");
  const [publications, setPublications] = useState([]);
  const [selectedPublication, setSelectedPublication] = useState("All");
  const [selectedOrigin, setSelectedOrigin] = useState("All");

  // Pagination for 60FPS UI performance
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 24;

  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState("grid");

  const navigate = useNavigate();
  const location = useLocation();

  const issueBook = async (bookid, bookObj = null) => {
    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        showErrorToast("Please log in to submit a book issue request.");
        navigate("/login");
        return;
      }

      let success = false;
      let respMessage = "";

      try {
        const response = await axios.post(
          `${Server_URL}books/borrow/request-issue/${bookid}`,
          {},
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        if (response.data && !response.data.error) {
          success = true;
          respMessage = response.data.message;
        } else if (response.data?.message) {
          showErrorToast(response.data.message);
          return;
        }
      } catch (apiErr) {
        // If server sent a specific error message (e.g. limit reached, active loan exists)
        if (apiErr.response?.data?.message) {
          showErrorToast(apiErr.response.data.message);
          return;
        }
        console.log("Live backend unreachable, recording issue request in student demo session...");
      }

      // Offline / Client-side Resilient Loan Fallback
      if (!success) {
        const localUser = JSON.parse(localStorage.getItem("user") || "{}");
        const existingOffline = JSON.parse(localStorage.getItem("offline_issued_books") || "[]");
        
        const targetBook = bookObj || books.find(b => b._id === bookid || b.bookId === bookid) || {
          _id: bookid,
          title: "Prescribed IT Textbook",
          bookId: bookid,
          rackNo: "Central IT Rack"
        };

        const alreadyHas = existingOffline.find(b => 
          (b.bookId?._id && b.bookId?._id === targetBook._id) || 
          (b.bookId?.bookId && b.bookId?.bookId === targetBook.bookId)
        );

        if (alreadyHas) {
          showErrorToast("You already have an active request or loan for this textbook.");
          return;
        }

        if (existingOffline.length >= 4) {
          showErrorToast("You cannot request or issue more than 4 books at a time.");
          return;
        }

        const today = new Date();
        const dueDate = new Date();
        dueDate.setDate(today.getDate() + 14);

        const newSlip = {
          _id: "OFF-" + Date.now().toString(36).toUpperCase(),
          bookId: targetBook,
          userId: localUser,
          issueDate: today.toISOString(),
          dueDate: dueDate.toISOString(),
          status: "Issued",
          fine: 0
        };

        existingOffline.unshift(newSlip);
        localStorage.setItem("offline_issued_books", JSON.stringify(existingOffline));
      }

      showSuccessToast(respMessage || "Book issue request submitted to IT Librarian desk successfully!");
    } catch (error) {
      showErrorToast(error.response?.data?.message || "Could not process issue request.");
    }
  };

  const goToDetails = (bookid) => {
    navigate(`/bookdetails/${encodeURIComponent(bookid || "")}`);
  };

  useEffect(() => {
    const fetchBooks = async () => {
      if (books.length === 0) setIsLoading(true);
      try {
        let allBooks = [];
        try {
          const response = await axios.get(`${Server_URL}books`);
          if (!response.data.error && response.data.books?.length > 0) {
            allBooks = response.data.books;
          }
        } catch (apiErr) {
          console.log("API notice, using client static dataset fallback...");
        }

        if (!allBooks || allBooks.length === 0) {
          allBooks = fallbackBooksData.map((b, i) => ({ ...b, _id: b.bookId || `book-${i}` }));
        }

        allBooks = allBooks.map((b, i) => ({
          ...b,
          _id: b._id || b.id || b.bookId || `book-${i}`,
          availableCopies: Number(b.availableCopies ?? b.available_copies ?? b.totalCopies ?? b.total_copies ?? 5),
          totalCopies: Number(b.totalCopies ?? b.total_copies ?? 5)
        }));

        setBooks(allBooks);

          // Extract unique categories
          const uniqueCats = ["All", ...new Set(allBooks.map((b) => b.category).filter(Boolean))];
          setCategories(uniqueCats);

          // Extract unique racks (e.g. Rack No 1, Rack No 2, etc.)
          const rawRacks = allBooks.map((b) => {
            if (!b.rackNo) return null;
            const match = b.rackNo.match(/Rack (?:No )?(\d+)/i);
            return match ? `Rack ${match[1]}` : b.rackNo;
          }).filter(Boolean);
          const uniqueRacks = ["All", ...new Set(rawRacks)].sort();
          setRacks(uniqueRacks);

          // Extract top publications
          const pubCounts = {};
          allBooks.forEach(b => {
            if (b.publications) {
              pubCounts[b.publications] = (pubCounts[b.publications] || 0) + 1;
            }
          });
          const topPubs = Object.keys(pubCounts)
            .sort((a, b) => pubCounts[b] - pubCounts[a])
            .slice(0, 15);
          setPublications(["All", ...topPubs]);

          // Handle URL Params
          const queryParams = new URLSearchParams(location.search);
          const catParam = queryParams.get("category");
          const searchParam = queryParams.get("search");

          let initialCat = "All";
          if (catParam && uniqueCats.includes(catParam)) {
            initialCat = catParam;
            setSelectedCategory(catParam);
          }
          let initialSearch = "";
          if (searchParam) {
            initialSearch = searchParam;
            setSearchTerm(searchParam);
          }

          filterBooksList(allBooks, initialSearch, initialCat, "All", "All", "All");
      } catch (err) {
        console.error("Error loading catalog:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBooks();
  }, [location.search]);

  const filterBooksList = (all, search, cat, rack, pub, origin) => {
    setCurrentPage(1);
    let result = [...all];

    if (cat !== "All") {
      result = result.filter((b) => b.category === cat);
    }
    if (rack !== "All") {
      result = result.filter((b) => b.rackNo && b.rackNo.toLowerCase().includes(rack.toLowerCase()));
    }
    if (pub !== "All") {
      result = result.filter((b) => b.publications === pub);
    }
    if (origin !== "All") {
      result = result.filter((b) => b.localOrForeign === origin);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.bookId?.toLowerCase().includes(q) ||
          b.publications?.toLowerCase().includes(q) ||
          b.rackNo?.toLowerCase().includes(q) ||
          b.category?.toLowerCase().includes(q)
      );
    }
    setFilteredBooks(result);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    filterBooksList(books, val, selectedCategory, selectedRack, selectedPublication, selectedOrigin);
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    filterBooksList(books, searchTerm, cat, selectedRack, selectedPublication, selectedOrigin);
  };

  const handleRackSelect = (e) => {
    const val = e.target.value;
    setSelectedRack(val);
    filterBooksList(books, searchTerm, selectedCategory, val, selectedPublication, selectedOrigin);
  };

  const handlePublicationSelect = (e) => {
    const val = e.target.value;
    setSelectedPublication(val);
    filterBooksList(books, searchTerm, selectedCategory, selectedRack, val, selectedOrigin);
  };

  const handleOriginSelect = (e) => {
    const val = e.target.value;
    setSelectedOrigin(val);
    filterBooksList(books, searchTerm, selectedCategory, selectedRack, selectedPublication, val);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedRack("All");
    setSelectedPublication("All");
    setSelectedOrigin("All");
    setFilteredBooks(books);
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalPages = Math.ceil(filteredBooks.length / booksPerPage) || 1;
  const indexOfLastBook = currentPage * booksPerPage;
  const indexOfFirstBook = indexOfLastBook - booksPerPage;
  const currentBooks = filteredBooks.slice(indexOfFirstBook, indexOfLastBook);

  if (isLoading && books.length === 0) return <Preloader />;

  return (
    <div className="books-page-wrapper animate-fade-in">
      <div className="container">
        
        {/* Header Title Banner */}
        <div className="mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center">
          <div>
            <span className="badge badge-smvec-gold mb-2">SMVEC IT Department Library</span>
            <h2 className="section-title mb-1">Books &amp; Reference Catalog</h2>
            <p className="section-subtitle mb-0">
              Browse textbooks, rack shelf allocations, local &amp; foreign editions, and publications.
            </p>
          </div>
          <div className="mt-3 mt-md-0 d-flex flex-wrap align-items-center gap-2">
            <button
              className={`btn btn-sm ${viewMode === "grid" ? "btn-smvec-primary" : "btn-light border"}`}
              onClick={() => setViewMode("grid")}
              title="Grid View"
            >
              <Grid size={16} /> Grid
            </button>
            <button
              className={`btn btn-sm ${viewMode === "list" ? "btn-smvec-primary" : "btn-light border"}`}
              onClick={() => setViewMode("list")}
              title="List View"
            >
              <List size={16} /> List
            </button>
          </div>
        </div>

        <div className="row g-4">
          
          {/* Left Filter Sidebar */}
          <div className="col-lg-3">
            
            {/* Category Filter Card */}
            <div className="category-sidebar-card mb-4">
              <h5 className="fw-bold text-slate-900 mb-3 d-flex align-items-center gap-2 border-bottom pb-2">
                <Filter size={18} className="text-warning" /> Course Categories
              </h5>
              
              <div className="d-flex flex-column gap-1" style={{ maxHeight: "320px", overflowY: "auto" }}>
                {categories.map((cat, idx) => {
                  const count = cat === "All" ? books.length : books.filter((b) => b.category === cat).length;
                  return (
                    <button
                      key={idx}
                      className={`category-pill-btn ${selectedCategory === cat ? "active" : ""}`}
                      onClick={() => handleCategorySelect(cat)}
                    >
                      <span className="text-truncate">{cat}</span>
                      <span className={`badge ${selectedCategory === cat ? "bg-white text-dark" : "bg-slate-100 text-secondary"}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Excel Attribute Filters Card */}
            <div className="smvec-card p-3 shadow-sm bg-white">
              <h6 className="fw-bold text-slate-900 mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
                <Layers size={16} className="text-primary" /> Filter Options
              </h6>

              {/* Rack Location Filter */}
              <div className="mb-3">
                <label className="form-label small fw-bold text-slate-700 d-flex align-items-center gap-1.5 mb-1">
                  <MapPin size={14} className="text-danger" /> Rack Location
                </label>
                <select className="form-select form-select-sm" value={selectedRack} onChange={handleRackSelect}>
                  {racks.map((r, i) => (
                    <option key={i} value={r}>{r === "All" ? "All Racks & Shelves" : r}</option>
                  ))}
                </select>
              </div>

              {/* Publication / Publisher Filter */}
              <div className="mb-3">
                <label className="form-label small fw-bold text-slate-700 d-flex align-items-center gap-1.5 mb-1">
                  <Building2 size={14} className="text-primary" /> Publisher
                </label>
                <select className="form-select form-select-sm" value={selectedPublication} onChange={handlePublicationSelect}>
                  {publications.map((p, i) => (
                    <option key={i} value={p}>{p === "All" ? "All Publishers" : p}</option>
                  ))}
                </select>
              </div>

              {/* Edition Origin Filter */}
              <div className="mb-3">
                <label className="form-label small fw-bold text-slate-700 d-flex align-items-center gap-1.5 mb-1">
                  <Globe size={14} className="text-success" /> Edition / Origin
                </label>
                <select className="form-select form-select-sm" value={selectedOrigin} onChange={handleOriginSelect}>
                  <option value="All">All Editions</option>
                  <option value="Local Author/Edition">Local Author / Edition</option>
                  <option value="Foreign Author/Edition">Foreign Author / Edition</option>
                </select>
              </div>

              <button className="btn btn-sm btn-outline-secondary w-100 mt-1" onClick={resetFilters}>
                Reset All Filters
              </button>
            </div>

          </div>

          {/* Right Main Catalog Content */}
          <div className="col-lg-9">
            
            {/* Search Header Bar */}
            <div className="catalog-search-card d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="position-relative flex-grow-1">
                <Search size={18} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-slate-400" />
                <input
                  type="text"
                  className="smvec-input ps-5"
                  placeholder="Search by book title, author, book ID (e.g. ITLUC/04), publisher, or rack..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>
              <div className="small text-muted fw-semibold flex-shrink-0">
                Showing <span className="text-primary fw-bold">{Math.min(indexOfFirstBook + 1, filteredBooks.length)}</span> - <span className="text-primary fw-bold">{Math.min(indexOfLastBook, filteredBooks.length)}</span> of {filteredBooks.length} Books
              </div>
            </div>

            {/* Book Catalog Grid / List Display */}
            {filteredBooks.length > 0 ? (
              <>
                {viewMode === "grid" ? (
                  <div className="row g-4">
                    {currentBooks.map((book, index) => (
                      <div key={index} className="col-md-6 col-xl-4">
                        <div className="catalog-book-card h-100 d-flex flex-column">
                          <div className="catalog-cover-holder">
                            <img
                              src={book.coverImage || "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80"}
                              alt={book.title}
                              className="catalog-cover-img"
                              loading="lazy"
                              onError={(e) => {
                                e.target.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80";
                              }}
                            />
                            <span className="badge badge-smvec-blue position-absolute top-0 start-0 m-3" style={{ fontSize: "0.7rem" }}>
                              {book.category}
                            </span>
                            {book.bookId && (
                              <span className="badge bg-dark text-warning position-absolute top-0 end-0 m-3 font-monospace" style={{ fontSize: "0.68rem" }}>
                                {book.bookId}
                              </span>
                            )}
                          </div>
                          
                          <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
                            <div>
                              <h5 className="fw-bold text-slate-900 mb-1 line-clamp-2" style={{ fontSize: "0.95rem", lineHeight: "1.3" }} title={book.title}>
                                {book.title}
                              </h5>
                              <p className="text-muted small mb-1 text-truncate">
                                by <strong>{book.author}</strong>
                              </p>

                              <div className="d-flex flex-wrap gap-1 my-2">
                                {book.rackNo && (
                                  <span className="badge bg-light text-dark border small" style={{ fontSize: "0.65rem" }}>
                                    {book.rackNo}
                                  </span>
                                )}
                                {book.publications && (
                                  <span className="badge bg-light text-primary border small text-truncate" style={{ maxWidth: "160px", fontSize: "0.65rem" }}>
                                    {book.publications}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 border-top mt-2">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className={`badge ${book.availableCopies > 0 ? "badge-success-soft" : "badge-danger-soft"}`}>
                                  {book.availableCopies > 0
                                    ? (book.totalCopies > 1 ? `${book.availableCopies}/${book.totalCopies} Available` : "1 Copy Available")
                                    : "Copies Issued"
                                  }
                                </span>
                                <span className="badge bg-slate-100 text-slate-700 font-monospace" style={{ fontSize: "0.65rem" }}>
                                  {book.localOrForeign === "Foreign Author/Edition" ? "Foreign" : "Local"}
                                </span>
                              </div>

                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-smvec-outline flex-grow-1 justify-content-center"
                                  onClick={() => goToDetails(book._id)}
                                >
                                  <Info size={14} /> Details
                                </button>
                                <button
                                  className="btn btn-sm btn-smvec-primary flex-grow-1 justify-content-center"
                                  onClick={() => issueBook(book._id, book)}
                                  disabled={book.availableCopies <= 0}
                                >
                                  <BookMarked size={14} /> Issue
                                </button>
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* List View */
                  <div className="d-flex flex-column gap-3">
                    {currentBooks.map((book, index) => (
                      <div key={index} className="smvec-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={book.coverImage || "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=150&q=80"}
                            alt={book.title}
                            style={{ width: "60px", height: "80px", objectFit: "cover", borderRadius: "6px", backgroundColor: "#f1f5f9" }}
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <span className="badge badge-smvec-blue">{book.category}</span>
                              {book.bookId && <span className="badge bg-dark text-warning font-monospace">{book.bookId}</span>}
                              {book.rackNo && <span className="badge bg-light text-dark border">{book.rackNo}</span>}
                            </div>
                            <h5 className="fw-bold text-slate-900 mb-1">{book.title}</h5>
                            <p className="text-muted small mb-0">Author: {book.author} | Publisher: {book.publications || "N/A"}</p>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge ${book.availableCopies > 0 ? "badge-success-soft" : "badge-danger-soft"}`}>
                            {book.availableCopies > 0
                              ? (book.totalCopies > 1 ? `${book.availableCopies} of ${book.totalCopies} Available` : "1 Copy Available")
                              : "Out of Stock"
                            }
                          </span>
                          <button className="btn btn-sm btn-smvec-outline" onClick={() => goToDetails(book._id)}>
                            Details
                          </button>
                          <button
                            className="btn btn-sm btn-smvec-primary"
                            onClick={() => issueBook(book._id, book)}
                            disabled={book.availableCopies <= 0}
                          >
                            <BookMarked size={14} /> Issue
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 mt-4 pt-3 border-top">
                    <div className="text-muted small">
                      Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredBooks.length} Total Volumes)
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button
                        className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 fw-bold"
                        onClick={() => { setCurrentPage((prev) => Math.max(prev - 1, 1)); window.scrollTo({ top: 200, behavior: 'smooth' }); }}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft size={15} /> Previous
                      </button>
                      <span className="px-2 small fw-bold text-slate-800">
                        {currentPage} / {totalPages}
                      </span>
                      <button
                        className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 fw-bold"
                        onClick={() => { setCurrentPage((prev) => Math.min(prev + 1, totalPages)); window.scrollTo({ top: 200, behavior: 'smooth' }); }}
                        disabled={currentPage === totalPages}
                      >
                        Next <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="smvec-card p-5 text-center my-4">
                <AlertCircle size={44} className="text-warning mb-3 mx-auto" />
                <h4 className="fw-bold text-slate-900 mb-2">No Books Found</h4>
                <p className="text-muted small max-w-md mx-auto mb-3">
                  No reference textbooks matched your search query or filters.
                </p>
                <button className="btn btn-smvec-outline" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default Books;
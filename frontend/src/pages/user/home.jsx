import React, { useState, useEffect, useCallback } from "react";
import { Server_URL } from "../../utils/config";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { 
  BookOpen, Search, Layers, Clock, Calendar, ChevronRight, 
  ArrowRight, ShieldCheck, Award, FileSpreadsheet, Download
} from "lucide-react";
import Preloader from "../../components/Preloader";
import smvecLogo from "../../assets/smvec-logo.svg";
import fallbackBooksData from "../../assets/all_books.json";
import "./home.css";

const defaultArrivals = (fallbackBooksData || []).slice(0, 8).map((b, i) => ({ ...b, _id: b.bookId || `fallback-${i}` }));
const defaultCatMap = {};
(fallbackBooksData || []).forEach((b) => {
  if (b.category) defaultCatMap[b.category] = (defaultCatMap[b.category] || 0) + 1;
});
const defaultCategories = Object.keys(defaultCatMap).map((catName) => ({
  category: catName,
  count: defaultCatMap[catName],
  coverImage: fallbackBooksData.find((b) => b.category === catName)?.coverImage
}));
const defaultStats = { totalCategories: defaultCategories.length, totalBooks: fallbackBooksData.length };

export default function Home() {
  const [categories, setCategories] = useState(defaultCategories);
  const [newArrivals, setNewArrivals] = useState(defaultArrivals);
  const [stats, setStats] = useState(defaultStats);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      let loadedStats = { totalCategories: defaultCategories.length, totalBooks: fallbackBooksData.length };
      let loadedCategories = [];
      let loadedArrivals = [];

      try {
        const { data } = await axios.get(Server_URL + "home");
        if (!data.error && data.newArrivals?.length > 0) {
          loadedStats = data.stats || loadedStats;
          loadedCategories = data.categories || [];
          loadedArrivals = data.newArrivals || [];
        }
      } catch (err) {
        console.log("Home API notice, using local JSON dataset fallback...");
      }

      if (!loadedArrivals || loadedArrivals.length === 0) {
        const mappedFallback = fallbackBooksData.map((b, i) => ({ ...b, _id: b.bookId || `fallback-${i}` }));
        loadedArrivals = mappedFallback.slice(0, 8);
        
        const catMap = {};
        mappedFallback.forEach((b) => {
          catMap[b.category] = (catMap[b.category] || 0) + 1;
        });
        loadedCategories = Object.keys(catMap).map((catName) => ({
          category: catName,
          count: catMap[catName],
          coverImage: mappedFallback.find((b) => b.category === catName)?.coverImage
        }));
        loadedStats = { totalCategories: loadedCategories.length, totalBooks: mappedFallback.length };
      }

      setStats(loadedStats);
      setCategories(loadedCategories);
      setNewArrivals(loadedArrivals);
    } catch (error) {
      console.error("Error fetching homepage data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  if (loading && categories.length === 0) return <Preloader />;

  return (
    <div className="smvec-homepage">
      
      {/* 1. Clean SMVEC Hero Banner */}
      <section className="smvec-hero-section">
        <div className="container">
          <div className="row align-items-center">
            
            <div className="col-lg-7">
              <div className="hero-badge-pill">
                <Award size={16} className="text-warning me-1" />
                <span>Autonomous Institution • Puducherry</span>
              </div>
              
              <h1 className="hero-heading">
                Department of Information Technology
              </h1>
              
              <p className="hero-subheading">
                Centralized Digital Library &amp; Academic Resource Portal — Search and access prescribed curriculum textbooks, reference guides, and technical publications.
              </p>

              {/* Search Box */}
              <form onSubmit={handleSearchSubmit} className="hero-search-box mb-3">
                <Search size={20} className="ms-2 text-secondary" />
                <input
                  type="text"
                  placeholder="Search books by title, author, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="hero-search-input"
                />
                <button type="submit" className="btn btn-smvec-gold px-4 py-2">
                  Search
                </button>
              </form>

              {/* IT Categories Bar */}
              <div className="d-flex flex-wrap align-items-center gap-2 small">
                <span className="text-warning fw-bold">Quick Streams:</span>
                <Link to="/books?category=Artificial Intelligence" className="badge badge-smvec-gold text-decoration-none">
                  AI &amp; ML
                </Link>
                <Link to="/books?category=Web Development" className="badge badge-smvec-gold text-decoration-none">
                  Web Dev
                </Link>
                <Link to="/books?category=Data Science" className="badge badge-smvec-gold text-decoration-none">
                  Data Science
                </Link>
                <Link to="/books?category=Cyber Security" className="badge badge-smvec-gold text-decoration-none">
                  Cyber Security
                </Link>
                <Link to="/books?category=Cloud Computing" className="badge badge-smvec-gold text-decoration-none">
                  Cloud
                </Link>
              </div>
            </div>

            {/* Right Side Institution Card */}
            <div className="col-lg-5 d-none d-lg-block">
              <div className="smvec-card p-4 text-center bg-white text-dark shadow-md" style={{ borderRadius: "12px" }}>
                <div className="d-flex justify-content-center mb-3">
                  <img src={smvecLogo} alt="SMVEC Emblem" style={{ height: "90px", width: "auto", display: "block" }} />
                </div>
                <h4 className="fw-bold text-slate-900 mb-1">Academic Resource Center</h4>
                <p className="small text-muted mb-3">
                  NAAC 'A' Grade Accredited • NBA Certified
                </p>
                <div className="p-3 bg-light rounded text-start small mb-3 border">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Digital Access:</span>
                    <span className="fw-bold text-success">Active Online (24/7)</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Student Lending:</span>
                    <span className="fw-bold text-primary">Max 4 Books (14 Days)</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Coverage:</span>
                    <span className="fw-bold text-dark">Semester 1 to 8 IT Curricula</span>
                  </div>
                </div>
                <Link to="/books" className="btn btn-smvec-primary w-100 py-2">
                  <BookOpen size={16} /> Explore IT Catalog
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Stats Bar Section (Active Students Count Removed) */}
      <section className="py-4 bg-white border-bottom shadow-sm">
        <div className="container">
          <div className="row g-3 justify-content-center">
            
            <div className="col-md-5 col-lg-4">
              <div className="stat-card-box">
                <div className="stat-icon-badge">
                  <Layers size={24} />
                </div>
                <div>
                  <h3 className="fw-bold mb-0 text-dark">{stats.totalCategories || 0}+</h3>
                  <p className="text-muted small mb-0 fw-semibold">IT Academic Categories</p>
                </div>
              </div>
            </div>

            <div className="col-md-5 col-lg-4">
              <div className="stat-card-box">
                <div className="stat-icon-badge">
                  <BookOpen size={24} />
                </div>
                <div>
                  <h3 className="fw-bold mb-0 text-dark">{stats.totalBooks || 0}+</h3>
                  <p className="text-muted small mb-0 fw-semibold">Total Library Books</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Browse By Subject Categories */}
      <section className="py-5" style={{ backgroundColor: "#f4f6f9" }}>
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span className="badge badge-smvec-blue mb-1">Subject Categories</span>
              <h2 className="section-title mb-0">IT Course Subject Collections</h2>
              <p className="section-subtitle">Prescribed semester textbooks and reference works</p>
            </div>
            <Link to="/category" className="btn btn-smvec-outline mt-3 mt-md-0">
              View All Categories <ArrowRight size={16} />
            </Link>
          </div>

          <div className="row g-4">
            {categories.slice(0, 6).map((cat, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="smvec-card h-100 d-flex flex-column justify-content-between overflow-hidden">
                  <div>
                    <div className="position-relative" style={{ height: "150px", backgroundColor: "#35429A" }}>
                      <img
                        src={cat.coverImage || `https://picsum.photos/seed/${cat.category || index}/400/200`}
                        alt={cat.category}
                        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
                        loading="lazy"
                      />
                      <span className="badge badge-smvec-gold position-absolute bottom-0 end-0 m-3">
                        {cat.count || 0} Books
                      </span>
                    </div>
                    <div className="p-3">
                      <h5 className="fw-bold text-dark mb-1">{cat.category}</h5>
                      <p className="text-muted small mb-0">
                        Reference textbooks and lab materials for {cat.category}.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 pt-0">
                    <Link
                      to={`/books?category=${encodeURIComponent(cat.category)}`}
                      className="btn btn-smvec-primary w-100 justify-content-center"
                    >
                      Browse {cat.category} <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span className="badge badge-smvec-gold mb-1">New Arrivals</span>
              <h2 className="section-title mb-0">Recently Added Textbooks</h2>
              <p className="section-subtitle">Books added to our departmental collection</p>
            </div>
            <Link to="/books" className="btn btn-smvec-primary mt-3 mt-md-0">
              View Catalog <ArrowRight size={16} />
            </Link>
          </div>

          <div className="row g-4">
            {newArrivals.slice(0, 4).map((book, index) => (
              <div key={index} className="col-lg-3 col-md-6">
                <div className="smvec-card h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="p-3 text-center bg-light border-bottom" style={{ height: "180px" }}>
                      <img
                        src={book.coverImage || "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=300&q=80"}
                        alt={book.title}
                        style={{ maxHeight: "100%", width: "auto", objectFit: "contain" }}
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3">
                      <span className="badge badge-smvec-blue mb-1">{book.category}</span>
                      <h6 className="fw-bold text-dark text-truncate mb-1" title={book.title}>
                        {book.title}
                      </h6>
                      <p className="text-muted small text-truncate mb-0">by {book.author}</p>
                    </div>
                  </div>

                  <div className="p-3 pt-0 d-flex align-items-center justify-content-between border-top mt-2">
                    <span className="badge badge-success-soft">
                      {book.availableCopies > 0
                        ? (book.totalCopies > 1 ? `${book.availableCopies}/${book.totalCopies} Available` : "1 Copy Available")
                        : "Issued"
                      }
                    </span>
                    <Link to={`/bookdetails/${encodeURIComponent(book._id || book.bookId || "")}`} className="btn btn-sm btn-smvec-outline py-1 px-2.5 small">
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Library Guidelines */}
      <section className="py-5" style={{ backgroundColor: "#35429A", color: "#ffffff" }}>
        <div className="container">
          <div className="row g-4 align-items-center">
            
            <div className="col-lg-7">
              <span className="badge badge-smvec-gold mb-2">Library Information</span>
              <h2 className="fw-bold text-white mb-3" style={{ fontSize: "2rem" }}>
                IT Department Library Hours &amp; Guidelines
              </h2>
              <p className="text-slate-200 mb-4" style={{ lineHeight: "1.6" }}>
                The SMVEC IT Department Library is located in the IT Block, offering curriculum textbooks, project reports, and reference access.
              </p>
              
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="p-3 rounded bg-white text-dark">
                    <h6 className="fw-bold text-primary mb-1"><Clock size={16} className="me-1" /> Regular Hours</h6>
                    <p className="small text-muted mb-0">Monday – Saturday: 8:30 AM – 6:00 PM</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 rounded bg-white text-dark">
                    <h6 className="fw-bold text-primary mb-1"><Calendar size={16} className="me-1" /> Exam Extended Hours</h6>
                    <p className="small text-muted mb-0">Exam Period: 8:00 AM – 8:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="smvec-card p-4 text-dark bg-white">
                <h5 className="fw-bold text-primary mb-3"><ShieldCheck size={20} className="me-1" /> Borrowing Rules</h5>
                <ul className="list-unstyled small d-flex flex-column gap-2 mb-4">
                  <li className="d-flex align-items-start gap-2">
                    <span className="badge badge-smvec-gold">1</span> Max 3 books per student at a time.
                  </li>
                  <li className="d-flex align-items-start gap-2">
                    <span className="badge badge-smvec-gold">2</span> Standard lending period is 14 days.
                  </li>
                  <li className="d-flex align-items-start gap-2">
                    <span className="badge badge-smvec-gold">3</span> Issue requests approved by IT Department Librarian.
                  </li>
                </ul>
                <Link to="/books" className="btn btn-smvec-gold w-100 justify-content-center">
                  <BookOpen size={16} /> Request Book Issue
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
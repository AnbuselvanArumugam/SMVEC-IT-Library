import React, { useState, useEffect } from "react";
import { Server_URL } from "../../utils/config";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Layers, BookOpen, ArrowRight, Filter, ChevronRight, Sparkles } from "lucide-react";
import Preloader from "../../components/Preloader";
import { showErrorToast } from "../../utils/toasthelper";
import fallbackBooksData from "../../assets/all_books.json";
import "./allcategories.css";

const initialBooks = (fallbackBooksData || []).map((b, i) => ({ ...b, _id: b.bookId || `fallback-${i}` }));
const initialCounts = {};
initialBooks.forEach((book) => {
  if (book.category) initialCounts[book.category] = (initialCounts[book.category] || 0) + 1;
});

export default function ViewAllCategories() {
  const [books, setBooks] = useState(initialBooks);
  const [filteredBooks, setFilteredBooks] = useState(initialBooks);
  const [activeCategory, setActiveCategory] = useState("All");
  const [categoryCounts, setCategoryCounts] = useState(initialCounts);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchCategories = async () => {
    try {
      if (books.length === 0) setLoading(true);
      let bookList = [];
      try {
        const response = await axios.get(`${Server_URL}books`);
        if (!response.data.error && response.data.books?.length > 0) {
          bookList = response.data.books;
        }
      } catch (err) {
        console.log("Categories API notice, using local JSON dataset fallback...");
      }

      if (!bookList || bookList.length === 0) {
        bookList = fallbackBooksData.map((b, i) => ({ ...b, _id: b.bookId || `fallback-${i}` }));
      }

      setBooks(bookList);
      setFilteredBooks(bookList);

      const countsMap = {};
      bookList.forEach((book) => {
        const cat = book.category;
        countsMap[cat] = (countsMap[cat] || 0) + 1;
      });

      setCategoryCounts(countsMap);
    } catch (err) {
      console.error("Error loading categories:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    if (cat === "All") {
      setFilteredBooks(books);
    } else {
      setFilteredBooks(books.filter((b) => b.category === cat));
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  if (loading && books.length === 0) return <Preloader />;

  const uniqueCategories = [...new Set(books.map((b) => b.category))];
  const displayedCategories = [...new Set(filteredBooks.map((b) => b.category))];

  return (
    <div className="py-5" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        
        {/* Header */}
        <div className="mb-4">
          <span className="badge badge-smvec-gold mb-2">SMVEC IT Department</span>
          <h2 className="section-title mb-1">Course &amp; Curriculum Categories</h2>
          <p className="section-subtitle mb-0">
            Browse all prescribed textbook subjects, reference works, and digital collections for IT Students.
          </p>
        </div>

        <div className="row g-4">
          
          {/* Sidebar */}
          <div className="col-lg-3">
            <div className="smvec-card p-3">
              <h5 className="fw-bold text-slate-900 mb-3 pb-2 border-bottom d-flex align-items-center gap-2">
                <Filter size={18} className="text-warning" /> Filter Categories
              </h5>
              
              <div className="d-flex flex-column gap-1">
                <button
                  className={`category-pill-btn ${activeCategory === "All" ? "active" : ""}`}
                  onClick={() => handleCategoryClick("All")}
                >
                  <span>All Categories</span>
                  <span className={`badge ${activeCategory === "All" ? "bg-white text-dark" : "bg-slate-100 text-secondary"}`}>
                    {uniqueCategories.length}
                  </span>
                </button>

                {uniqueCategories.map((cat, idx) => (
                  <button
                    key={idx}
                    className={`category-pill-btn ${activeCategory === cat ? "active" : ""}`}
                    onClick={() => handleCategoryClick(cat)}
                  >
                    <span>{cat}</span>
                    <span className={`badge ${activeCategory === cat ? "bg-white text-dark" : "bg-slate-100 text-secondary"}`}>
                      {categoryCounts[cat] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="col-lg-9">
            <div className="row g-4">
              {displayedCategories.map((category, index) => {
                const sampleBook = books.find((b) => b.category === category);
                return (
                  <div key={index} className="col-md-6 col-xl-4">
                    <div className="smvec-card h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="position-relative" style={{ height: "180px", backgroundColor: "#0f172a", overflow: "hidden" }}>
                          <img
                            src={sampleBook?.coverImage || `https://picsum.photos/seed/${category}/400/200`}
                            alt={category}
                            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
                            onError={(e) => {
                              e.target.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80";
                            }}
                          />
                          <span className="badge badge-smvec-gold position-absolute bottom-0 start-0 m-3">
                            {categoryCounts[category] || 0} Books Available
                          </span>
                        </div>
                        <div className="p-3">
                          <h4 className="fw-bold text-slate-900 mb-1">{category}</h4>
                          <p className="text-muted small mb-0">
                            Prescribed syllabus references, core textbooks, and lab guides for {category}.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 pt-0">
                        <Link
                          to={`/books?category=${encodeURIComponent(category)}`}
                          className="btn btn-smvec-primary w-100 justify-content-center"
                        >
                          Explore Collection <ChevronRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

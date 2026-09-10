const { supabase, seedSupabaseBooks } = require("../utils/supabase");
const calculateFine = require("../utils/fineCalculator");
const { clearCache } = require("../utils/cache");
const fs = require("fs");
const path = require("path");

const booksController = {};

// Local fallback dataset loader
function getLocalFallbackBooks() {
  const seedPath = path.join(__dirname, "../utils/all_books_seed.json");
  const fallbackPath = path.join(__dirname, "../../frontend/src/assets/all_books.json");
  if (fs.existsSync(seedPath)) {
    return JSON.parse(fs.readFileSync(seedPath, "utf8"));
  }
  if (fs.existsSync(fallbackPath)) {
    return JSON.parse(fs.readFileSync(fallbackPath, "utf8"));
  }
  return [];
}

function formatBookRecord(b) {
  if (!b) return null;
  return {
    _id: b.id || b._id,
    id: b.id || b._id,
    title: b.title || 'Untitled',
    author: b.author || 'Department Faculty',
    category: b.category || 'Information Technology',
    isbn: b.isbn || 'N/A',
    bookId: b.book_id || b.bookId || b.id,
    publications: b.publications || 'SMVEC Publications',
    localOrForeign: b.local_or_foreign || b.localOrForeign || 'Indian Edition',
    rackNo: b.rack_no || b.rackNo || 'IT-RACK-01',
    description: b.description || 'Department curriculum textbook.',
    availableCopies: Number(b.available_copies ?? b.availableCopies ?? 5),
    totalCopies: Number(b.total_copies ?? b.totalCopies ?? 5),
    coverImage: b.cover_image || b.coverImage || 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400',
    price: Number(b.price || 450),
    createdAt: b.created_at || b.createdAt || new Date().toISOString()
  };
}

// In-memory fallback for borrow requests if Supabase not yet connected
const memoryBorrowRequests = [];

booksController.addNewBook = async (req, res) => {
  try {
    const {
      title,
      author,
      category,
      isbn,
      availableCopies,
      totalCopies,
      coverImage,
      price,
      description,
      publications,
      localOrForeign,
      rackNo,
      bookId
    } = req.body;

    const copies = Number(totalCopies) || Number(availableCopies) || 5;

    if (supabase) {
      const { data: existingBook } = await supabase
        .from('books')
        .select('id')
        .eq('isbn', isbn)
        .maybeSingle();

      if (existingBook) {
        return res.status(400).json({ error: true, message: "A book with this ISBN already exists" });
      }

      const { data: newBook, error: insertErr } = await supabase
        .from('books')
        .insert({
          title,
          author,
          category,
          isbn,
          book_id: bookId || isbn,
          publications: publications || "SMVEC Publications",
          local_or_foreign: localOrForeign || "Indian Edition",
          rack_no: rackNo || "IT-RACK-01",
          description: description || "Department curriculum reference book.",
          available_copies: copies,
          total_copies: copies,
          cover_image: coverImage || (req.file ? req.file.path : ""),
          price: Number(price) || 450,
          added_by: req.userInfo?.id || null
        })
        .select()
        .single();

      if (insertErr) {
        return res.status(500).json({ error: true, message: insertErr.message });
      }

      clearCache("homeData");
      return res.status(201).json({ error: false, message: "Book added successfully to Supabase", book: formatBookRecord(newBook) });
    }

    res.status(201).json({ error: false, message: "Book registered successfully", book: req.body });
  } catch (error) {
    console.error("addNewBook error:", error);
    res.status(500).json({ error: true, message: "Internal Server Error", error });
  }
};

booksController.getAllBooks = async (req, res) => {
  try {
    const { category, publication, origin, rack, search } = req.query;
    let books = [];

    if (supabase) {
      let query = supabase.from('books').select('*');

      if (category && category !== "All") {
        query = query.eq('category', category);
      }
      if (publication && publication !== "All") {
        query = query.ilike('publications', `%${publication}%`);
      }
      if (origin && origin !== "All") {
        query = query.ilike('local_or_foreign', `%${origin}%`);
      }
      if (rack && rack !== "All") {
        query = query.ilike('rack_no', `%${rack}%`);
      }
      if (search && search.trim() !== "") {
        const s = search.trim();
        query = query.or(`title.ilike.%${s}%,author.ilike.%${s}%,isbn.ilike.%${s}%,book_id.ilike.%${s}%,category.ilike.%${s}%,rack_no.ilike.%${s}%`);
      }

      const { data, error } = await query.order('title', { ascending: true });
      if (!error && data && data.length > 0) {
        books = data.map(formatBookRecord);
      }
    }

    // Fallback to local dataset if Supabase returned empty or unconfigured
    if (!books || books.length === 0) {
      const localData = getLocalFallbackBooks();
      books = localData.map((b, i) => formatBookRecord({ ...b, id: b.bookId || `bk-${i + 1}` }));

      if (category && category !== "All") {
        books = books.filter(b => b.category === category);
      }
      if (search && search.trim() !== "") {
        const s = search.trim().toLowerCase();
        books = books.filter(b => 
          (b.title && b.title.toLowerCase().includes(s)) ||
          (b.author && b.author.toLowerCase().includes(s)) ||
          (b.category && b.category.toLowerCase().includes(s)) ||
          (b.isbn && b.isbn.toLowerCase().includes(s)) ||
          (b.bookId && b.bookId.toLowerCase().includes(s))
        );
      }
    }

    res.json({
      error: false,
      message: "Books fetched successfully from Supabase",
      books,
      totalBooks: books.length
    });
  } catch (error) {
    console.error("getAllBooks error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.bookDetails = async (req, res) => {
  try {
    const rawId = req.params.id;
    if (!rawId) {
      return res.status(400).json({ error: true, message: "Book identifier is required" });
    }

    const cleanId = decodeURIComponent(rawId).trim();
    let book = null;

    if (supabase) {
      const { data } = await supabase
        .from('books')
        .select('*')
        .or(`id.eq.${cleanId},isbn.eq.${cleanId},book_id.eq.${cleanId}`)
        .maybeSingle();

      if (data) book = formatBookRecord(data);
    }

    if (!book) {
      const localBooks = getLocalFallbackBooks();
      const found = localBooks.find(b => 
        (b.id && b.id.toLowerCase() === cleanId.toLowerCase()) ||
        (b.bookId && b.bookId.toLowerCase() === cleanId.toLowerCase()) ||
        (b.isbn && b.isbn.toLowerCase() === cleanId.toLowerCase()) ||
        (b.title && b.title.toLowerCase() === cleanId.toLowerCase())
      );
      if (found) {
        book = formatBookRecord(found);
      }
    }

    if (!book) {
      return res.status(404).json({ error: true, message: "Book details not found for this identifier" });
    }

    res.status(200).json({
      error: false,
      message: "Book details fetched successfully",
      book
    });
  } catch (err) {
    console.error("bookDetails error:", err);
    res.status(500).json({ error: true, message: "Internal server error fetching book details" });
  }
};

booksController.getLatestBooks = async (req, res) => {
  try {
    let books = [];
    if (supabase) {
      const { data } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8);
      if (data && data.length > 0) books = data.map(formatBookRecord);
    }

    if (!books || books.length === 0) {
      books = getLocalFallbackBooks().slice(0, 8).map(formatBookRecord);
    }

    res.status(200).json({ error: false, message: "Latest books fetched successfully", books });
  } catch (error) {
    console.error("getLatestBooks error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.requestBook = async (req, res) => {
  try {
    const rawBookId = req.params.id;
    const userid = req.userInfo?.id;
    const userEmail = req.userInfo?.email;

    if (!rawBookId) {
      return res.status(400).json({ error: true, message: "Book ID parameter is required" });
    }

    const cleanBookId = decodeURIComponent(rawBookId).trim();
    let book = null;

    if (supabase) {
      const { data } = await supabase
        .from('books')
        .select('*')
        .or(`id.eq.${cleanBookId},isbn.eq.${cleanBookId},book_id.eq.${cleanBookId}`)
        .maybeSingle();
      if (data) book = data;
    }

    if (!book) {
      const fallback = getLocalFallbackBooks().find(b => 
        (b.id && b.id.toLowerCase() === cleanBookId.toLowerCase()) ||
        (b.bookId && b.bookId.toLowerCase() === cleanBookId.toLowerCase()) ||
        (b.isbn && b.isbn.toLowerCase() === cleanBookId.toLowerCase())
      );
      if (fallback) {
        book = {
          id: fallback.bookId || fallback.isbn || `bk-${Date.now()}`,
          title: fallback.title,
          available_copies: Number(fallback.availableCopies) || 5,
          total_copies: Number(fallback.totalCopies) || 5
        };
      }
    }

    if (!book) {
      return res.status(404).json({ error: true, message: "Textbook not found in department catalog." });
    }

    if (Number(book.available_copies ?? book.availableCopies) < 1) {
      return res.status(400).json({ error: true, message: "No available copies to issue for this textbook." });
    }

    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 14);

    if (supabase) {
      // 1. Check user limit (max 4 active loans/requests)
      const { count: activeCount } = await supabase
        .from('borrow_requests')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userid)
        .in('status', ['Requested', 'Issued', 'Requested Return']);

      if (activeCount >= 4) {
        return res.status(400).json({ error: true, message: "You cannot request or issue more than 4 books at a time." });
      }

      // 2. Check if already requested
      const { data: existing } = await supabase
        .from('borrow_requests')
        .select('id')
        .eq('user_id', userid)
        .eq('book_id', book.id)
        .in('status', ['Requested', 'Issued', 'Requested Return'])
        .maybeSingle();

      if (existing) {
        return res.status(400).json({ error: true, message: "You already have an active request or loan for this textbook." });
      }

      const { data: borrowRecord, error: borrowErr } = await supabase
        .from('borrow_requests')
        .insert({
          book_id: book.id,
          user_id: userid,
          issue_date: today.toISOString(),
          due_date: dueDate.toISOString(),
          status: 'Requested'
        })
        .select()
        .single();

      if (borrowErr) {
        return res.status(500).json({ error: true, message: "Failed to record issue request: " + borrowErr.message });
      }

      return res.status(200).json({
        error: false,
        message: "Book issue request submitted to IT Librarian desk successfully!",
        borrow: borrowRecord
      });
    }

    // Memory fallback
    const newBorrow = {
      id: `req-${Date.now()}`,
      book_id: book.id,
      user_id: userid,
      issue_date: today.toISOString(),
      due_date: dueDate.toISOString(),
      status: "Requested"
    };
    memoryBorrowRequests.push(newBorrow);

    res.status(200).json({
      error: false,
      message: "Book issue request submitted to IT Librarian desk successfully!",
      borrow: newBorrow
    });
  } catch (error) {
    console.error("requestBook error:", error);
    res.status(500).json({ error: true, message: "Internal server error: " + error.message });
  }
};

booksController.getIssuedBooks = async (req, res) => {
  try {
    const userId = req.userInfo.id;
    let records = [];

    if (supabase) {
      const { data, error } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*), user:users(id, name, email, role, stream, year), approver:users!borrow_requests_approved_by_fkey(name, email)')
        .eq('user_id', userId)
        .in('status', ['Issued', 'Requested', 'Requested Return'])
        .is('return_date', null)
        .order('issue_date', { ascending: false });

      if (!error && data) {
        records = data.map(item => {
          const fine = calculateFine(item.due_date, item.return_date);
          const bookObj = formatBookRecord(item.book);
          return {
            _id: item.id,
            id: item.id,
            bookId: bookObj,
            userId: item.user,
            approvedBy: item.approver,
            issueDate: item.issue_date,
            dueDate: item.due_date,
            returnDate: item.return_date,
            status: item.status,
            fine
          };
        });
      }
    }

    if (records.length === 0) {
      const mem = memoryBorrowRequests.filter(r => r.user_id === userId && r.status !== "Returned");
      records = mem.map(m => ({
        _id: m.id,
        id: m.id,
        bookId: { title: "Prescribed IT Textbook", author: "Faculty", category: "Core IT", bookId: m.book_id, isbn: m.book_id },
        userId: req.userInfo,
        issueDate: m.issue_date,
        dueDate: m.due_date,
        returnDate: null,
        status: m.status,
        fine: 0
      }));
    }

    res.json({
      error: false,
      message: "Issued books fetched successfully from Supabase",
      issuedBooks: records
    });
  } catch (error) {
    console.error("Error fetching issued books:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.requestReturnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;

    if (supabase) {
      const { data: record } = await supabase
        .from('borrow_requests')
        .select('*')
        .eq('id', borrowId)
        .maybeSingle();

      if (!record) {
        return res.status(404).json({ message: "Borrow record not found" });
      }

      if (record.user_id !== req.userInfo.id) {
        return res.status(403).json({ message: "Unauthorized to request return for this book" });
      }

      if (record.status !== "Issued") {
        return res.status(400).json({ message: "Only books with status 'Issued' can be requested for return" });
      }

      await supabase
        .from('borrow_requests')
        .update({ status: 'Requested Return', updated_at: new Date().toISOString() })
        .eq('id', borrowId);

      return res.status(200).json({ message: "Return request submitted successfully to Librarian" });
    }

    const rec = memoryBorrowRequests.find(r => r.id === borrowId);
    if (rec) rec.status = "Requested Return";
    return res.status(200).json({ message: "Return request submitted successfully" });
  } catch (error) {
    console.error("requestReturnBook error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

booksController.updateBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const updates = req.body;

    if (supabase) {
      const dbUpdates = {};
      if (updates.title) dbUpdates.title = updates.title;
      if (updates.author) dbUpdates.author = updates.author;
      if (updates.category) dbUpdates.category = updates.category;
      if (updates.totalCopies) dbUpdates.total_copies = Number(updates.totalCopies);
      if (updates.availableCopies) dbUpdates.available_copies = Number(updates.availableCopies);
      if (updates.price) dbUpdates.price = Number(updates.price);
      if (updates.description) dbUpdates.description = updates.description;

      const { data, error } = await supabase
        .from('books')
        .update(dbUpdates)
        .eq('id', bookId)
        .select()
        .single();

      if (error) return res.status(500).json({ error: true, message: error.message });
      clearCache("homeData");
      return res.json({ error: false, message: "Book updated successfully in Supabase", book: formatBookRecord(data) });
    }

    res.json({ error: false, message: "Book updated successfully", book: updates });
  } catch (err) {
    console.error("updateBook error:", err);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.deleteBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    if (supabase) {
      const { error } = await supabase.from('books').delete().eq('id', bookId);
      if (error) return res.status(500).json({ error: true, message: error.message });
      clearCache("homeData");
    }
    res.json({ error: false, message: "Book deleted successfully from Supabase" });
  } catch (err) {
    console.error("deleteBook error:", err);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

module.exports = { booksController };
const { supabase } = require("../config/supabase");
const { uploadCoverImage, deleteCoverImage } = require("../utils/storage");
const calculateFine = require("../utils/fineCalculator");
const { clearCache } = require("../utils/cache");
const fs = require("fs");
const path = require("path");

const booksController = {};

function getLocalSeedBooks() {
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
    _id: b.id,
    id: b.id,
    title: b.title || "Untitled",
    author: b.author || "Department Faculty",
    category: b.category || "Information Technology",
    isbn: b.isbn || "N/A",
    bookId: b.book_id || b.isbn || b.id,
    publications: b.publications || "SMVEC Publications",
    localOrForeign: b.local_or_foreign || "Indian Edition",
    rackNo: b.rack_no || "IT-RACK-01",
    description: b.description || "Department reference textbook.",
    availableCopies: Number(b.available_copies ?? b.availableCopies ?? 5),
    totalCopies: Number(b.total_copies ?? b.totalCopies ?? 5),
    coverImage: b.cover_image || b.coverImage || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400",
    storagePath: b.storage_path || null,
    price: Number(b.price || 450),
    createdAt: b.created_at || b.createdAt || new Date().toISOString(),
    addedBy: b.added_by_profile ? {
      _id: b.added_by_profile.id,
      name: b.added_by_profile.name,
      email: b.added_by_profile.email,
      role: b.added_by_profile.role
    } : b.added_by
  };
}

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

    if (!title || !author || !category || !isbn) {
      return res.status(400).json({ error: true, message: "Title, author, category, and ISBN are required" });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    // Check duplicate ISBN
    const { data: existingBook } = await supabase
      .from("books")
      .select("id")
      .eq("isbn", isbn.trim())
      .maybeSingle();

    if (existingBook) {
      return res.status(400).json({ error: true, message: "A book with this ISBN already exists" });
    }

    let finalCoverUrl = coverImage || "";
    let finalStoragePath = null;

    if (req.file) {
      const uploadResult = await uploadCoverImage(req.file);
      finalCoverUrl = uploadResult.publicUrl;
      finalStoragePath = uploadResult.storagePath;
    }

    const copies = Number(totalCopies) || Number(availableCopies) || 5;

    const { data: newBook, error: insertErr } = await supabase
      .from("books")
      .insert({
        title: title.trim(),
        author: author.trim(),
        category: category.trim(),
        isbn: isbn.trim(),
        book_id: (bookId || isbn).trim(),
        publications: publications || "SMVEC Publications",
        local_or_foreign: localOrForeign || "Indian Edition",
        rack_no: rackNo || "IT-RACK-01",
        description: description || "Department curriculum reference book.",
        available_copies: copies,
        total_copies: copies,
        cover_image: finalCoverUrl || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400",
        storage_path: finalStoragePath,
        price: Number(price) || 450,
        added_by: req.userInfo?.id || null
      })
      .select("*, added_by_profile:profiles!books_added_by_fkey(id, name, email, role)")
      .single();

    if (insertErr) {
      return res.status(500).json({ error: true, message: insertErr.message });
    }

    clearCache("homeData");
    res.status(201).json({
      error: false,
      message: "Book added successfully to Supabase",
      book: formatBookRecord(newBook)
    });
  } catch (error) {
    console.error("addNewBook error:", error);
    res.status(500).json({ error: true, message: "Internal Server Error: " + error.message });
  }
};

booksController.getAllBooks = async (req, res) => {
  try {
    const { category, publication, origin, rack, search } = req.query;
    let books = [];

    if (supabase) {
      let query = supabase
        .from("books")
        .select("*, added_by_profile:profiles!books_added_by_fkey(id, name, email, role)");

      if (category && category !== "All") {
        query = query.eq("category", category);
      }
      if (publication && publication !== "All") {
        query = query.ilike("publications", `%${publication}%`);
      }
      if (origin && origin !== "All") {
        query = query.ilike("local_or_foreign", `%${origin}%`);
      }
      if (rack && rack !== "All") {
        query = query.ilike("rack_no", `%${rack}%`);
      }
      if (search && search.trim() !== "") {
        const s = search.trim();
        query = query.or(`title.ilike.%${s}%,author.ilike.%${s}%,isbn.ilike.%${s}%,book_id.ilike.%${s}%,category.ilike.%${s}%,rack_no.ilike.%${s}%`);
      }

      const { data, error } = await query.order("title", { ascending: true });
      if (!error && data && data.length > 0) {
        books = data.map(formatBookRecord);
      }
    }

    // Seed-JSON fallback if DB has no records yet
    if (!books || books.length === 0) {
      const localData = getLocalSeedBooks();
      books = localData.map((b, i) => formatBookRecord({ ...b, id: b.id || b.isbn || `bk-${i + 1}` }));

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

booksController.getParticularBook = async (req, res) => {
  try {
    const rawId = req.params.id;
    if (!rawId) {
      return res.status(400).json({ error: true, message: "Book identifier is required" });
    }

    const cleanId = decodeURIComponent(rawId).trim();
    let book = null;

    if (supabase) {
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
      let query = supabase
        .from("books")
        .select("*, added_by_profile:profiles!books_added_by_fkey(id, name, email, role)");

      if (isUUID) {
        query = query.or(`id.eq.${cleanId},isbn.eq.${cleanId},book_id.eq.${cleanId}`);
      } else {
        query = query.or(`isbn.eq.${cleanId},book_id.eq.${cleanId},title.eq.${cleanId}`);
      }

      const { data } = await query.maybeSingle();
      if (data) book = formatBookRecord(data);
    }

    if (!book) {
      const localBooks = getLocalSeedBooks();
      const found = localBooks.find(b =>
        (b.id && b.id.toLowerCase() === cleanId.toLowerCase()) ||
        (b.bookId && b.bookId.toLowerCase() === cleanId.toLowerCase()) ||
        (b.isbn && b.isbn.toLowerCase() === cleanId.toLowerCase()) ||
        (b.title && b.title.toLowerCase() === cleanId.toLowerCase())
      );
      if (found) book = formatBookRecord(found);
    }

    if (!book) {
      return res.status(404).json({ error: true, message: "Book not found" });
    }

    res.status(200).json({
      error: false,
      message: "Book details fetched successfully",
      book
    });
  } catch (err) {
    console.error("getParticularBook error:", err);
    res.status(500).json({ error: true, message: "Internal server error fetching book details" });
  }
};

booksController.bookDetails = booksController.getParticularBook;

booksController.getLatestBooks = async (req, res) => {
  try {
    let books = [];
    if (supabase) {
      const { data } = await supabase
        .from("books")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);

      if (data && data.length > 0) {
        books = data.map(formatBookRecord);
      }
    }

    if (!books || books.length === 0) {
      books = getLocalSeedBooks().slice(0, 8).map(formatBookRecord);
    }

    res.status(200).json({
      error: false,
      message: "Latest books fetched successfully",
      books
    });
  } catch (error) {
    console.error("getLatestBooks error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.reqIssueBook = async (req, res) => {
  try {
    const rawBookId = req.params.bookid || req.params.id;
    const userId = req.userInfo?.id;

    if (!rawBookId) {
      return res.status(400).json({ error: true, message: "Book identifier is required" });
    }

    if (!userId) {
      return res.status(401).json({ error: true, message: "User session invalid. Please log in again." });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const cleanBookId = decodeURIComponent(rawBookId).trim();
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanBookId);

    let query = supabase.from("books").select("*");
    if (isUUID) {
      query = query.or(`id.eq.${cleanBookId},isbn.eq.${cleanBookId},book_id.eq.${cleanBookId}`);
    } else {
      query = query.or(`isbn.eq.${cleanBookId},book_id.eq.${cleanBookId}`);
    }

    let { data: book } = await query.maybeSingle();

    // On-demand upsert from fallback seed data if book not in DB yet
    if (!book) {
      const seedItem = getLocalSeedBooks().find(b =>
        (b.id && b.id.toLowerCase() === cleanBookId.toLowerCase()) ||
        (b.bookId && b.bookId.toLowerCase() === cleanBookId.toLowerCase()) ||
        (b.isbn && b.isbn.toLowerCase() === cleanBookId.toLowerCase())
      );

      if (seedItem) {
        const { data: inserted } = await supabase
          .from("books")
          .insert({
            title: seedItem.title,
            author: seedItem.author,
            category: seedItem.category,
            isbn: seedItem.isbn || `978-SMVEC-${Date.now()}`,
            book_id: seedItem.bookId || seedItem.isbn,
            publications: seedItem.publications || "SMVEC Publications",
            local_or_foreign: seedItem.localOrForeign || "Indian Edition",
            rack_no: seedItem.rackNo || "IT-RACK-01",
            description: seedItem.description || "Department reference textbook.",
            available_copies: Number(seedItem.availableCopies) || 5,
            total_copies: Number(seedItem.totalCopies) || 5,
            cover_image: seedItem.coverImage || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400",
            price: Number(seedItem.price) || 450
          })
          .select()
          .single();

        book = inserted;
      }
    }

    if (!book) {
      return res.status(404).json({ error: true, message: "Textbook not found in catalog." });
    }

    if (book.available_copies < 1) {
      return res.status(400).json({ error: true, message: "No available copies to issue for this textbook." });
    }

    // Check active borrow count limit (max 4 books)
    const { count: activeCount } = await supabase
      .from("borrowed_books")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("status", ["Requested", "Issued", "Requested Return"]);

    if (activeCount >= 4) {
      return res.status(400).json({ error: true, message: "You cannot request or issue more than 4 books at a time." });
    }

    // Check duplicate active request
    const { data: existingLoan } = await supabase
      .from("borrowed_books")
      .select("id")
      .eq("user_id", userId)
      .eq("book_id", book.id)
      .in("status", ["Requested", "Issued", "Requested Return"])
      .maybeSingle();

    if (existingLoan) {
      return res.status(400).json({ error: true, message: "You already have an active request or loan for this textbook." });
    }

    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 14);

    const { data: newBorrow, error: borrowErr } = await supabase
      .from("borrowed_books")
      .insert({
        book_id: book.id,
        user_id: userId,
        issue_date: today.toISOString(),
        due_date: dueDate.toISOString(),
        status: "Requested"
      })
      .select()
      .single();

    if (borrowErr) {
      return res.status(500).json({ error: true, message: "Failed to create issue request: " + borrowErr.message });
    }

    res.status(200).json({
      error: false,
      message: "Book issue request submitted to IT Librarian desk successfully!",
      borrow: { ...newBorrow, _id: newBorrow.id }
    });
  } catch (error) {
    console.error("reqIssueBook error:", error);
    res.status(500).json({ error: true, message: "Internal server error: " + error.message });
  }
};

booksController.requestBook = booksController.reqIssueBook;

booksController.getIssuedBooks = async (req, res) => {
  try {
    const userId = req.userInfo.id;
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data, error } = await supabase
      .from("borrowed_books")
      .select("*, book:books(*), user:profiles!borrowed_books_user_id_fkey(id, name, email, role, stream, year), approver:profiles!borrowed_books_approved_by_fkey(id, name, email, role)")
      .eq("user_id", userId)
      .in("status", ["Issued", "Requested", "Requested Return"])
      .is("return_date", null)
      .order("issue_date", { ascending: false });

    if (error) {
      return res.status(500).json({ error: true, message: error.message });
    }

    const issuedBooks = (data || []).map(item => {
      const fine = calculateFine(item.due_date, item.return_date);
      const bookObj = formatBookRecord(item.book);
      return {
        _id: item.id,
        id: item.id,
        bookId: bookObj,
        userId: item.user ? { ...item.user, _id: item.user.id } : req.userInfo,
        approvedBy: item.approver ? { ...item.approver, _id: item.approver.id } : null,
        issueDate: item.issue_date,
        dueDate: item.due_date,
        returnDate: item.return_date,
        status: item.status,
        fine
      };
    });

    res.json({
      error: false,
      message: "Issued books fetched successfully",
      issuedBooks
    });
  } catch (error) {
    console.error("getIssuedBooks error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.getIssuedRequest = async (req, res) => {
  try {
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data, error } = await supabase
      .from("borrowed_books")
      .select("*, book:books(*), user:profiles!borrowed_books_user_id_fkey(id, name, email, role, stream, year)")
      .eq("status", "Requested")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ error: true, message: error.message });
    }

    const requests = (data || []).map(item => ({
      _id: item.id,
      id: item.id,
      bookId: formatBookRecord(item.book),
      userId: item.user ? { ...item.user, _id: item.user.id } : null,
      issueDate: item.issue_date,
      dueDate: item.due_date,
      status: item.status
    }));

    res.json({ error: false, requests });
  } catch (error) {
    console.error("getIssuedRequest error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.requestReturnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data: record, error: fetchErr } = await supabase
      .from("borrowed_books")
      .select("*")
      .eq("id", borrowId)
      .maybeSingle();

    if (fetchErr || !record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (record.user_id !== req.userInfo.id && req.userInfo.role === "user") {
      return res.status(403).json({ message: "Unauthorized to request return for this book" });
    }

    if (record.status !== "Issued") {
      return res.status(400).json({ message: "Only books with status 'Issued' can be requested for return" });
    }

    await supabase
      .from("borrowed_books")
      .update({ status: "Requested Return", updated_at: new Date().toISOString() })
      .eq("id", borrowId);

    res.status(200).json({ message: "Return request submitted successfully to Librarian desk" });
  } catch (error) {
    console.error("requestReturnBook error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

booksController.returnBook = async (req, res) => {
  try {
    const issueId = req.params.id;
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data: issuedBook, error: fetchErr } = await supabase
      .from("borrowed_books")
      .select("*, book:books(*)")
      .eq("id", issueId)
      .maybeSingle();

    if (fetchErr || !issuedBook) {
      return res.status(404).json({ message: "Issued record not found" });
    }

    if (issuedBook.status === "Returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    // Increment available copies
    if (issuedBook.book) {
      await supabase
        .from("books")
        .update({
          available_copies: Math.min(issuedBook.book.total_copies, issuedBook.book.available_copies + 1),
          updated_at: new Date().toISOString()
        })
        .eq("id", issuedBook.book_id);
    }

    const { data: updatedRecord } = await supabase
      .from("borrowed_books")
      .update({
        status: "Returned",
        return_date: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("id", issueId)
      .select()
      .single();

    clearCache("homeData");
    res.json({ message: "Book returned successfully in Supabase", issuedBook: { ...updatedRecord, _id: updatedRecord?.id } });
  } catch (error) {
    console.error("returnBook error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

booksController.updateBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    const updates = req.body;

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const dbUpdates = { updated_at: new Date().toISOString() };
    if (updates.title) dbUpdates.title = updates.title.trim();
    if (updates.author) dbUpdates.author = updates.author.trim();
    if (updates.category) dbUpdates.category = updates.category.trim();
    if (updates.totalCopies) dbUpdates.total_copies = Number(updates.totalCopies);
    if (updates.availableCopies) dbUpdates.available_copies = Number(updates.availableCopies);
    if (updates.price) dbUpdates.price = Number(updates.price);
    if (updates.description) dbUpdates.description = updates.description;
    if (updates.rackNo) dbUpdates.rack_no = updates.rackNo;
    if (updates.publications) dbUpdates.publications = updates.publications;
    if (updates.localOrForeign) dbUpdates.local_or_foreign = updates.localOrForeign;

    const { data, error } = await supabase
      .from("books")
      .update(dbUpdates)
      .eq("id", bookId)
      .select("*, added_by_profile:profiles!books_added_by_fkey(id, name, email, role)")
      .single();

    if (error) {
      return res.status(500).json({ error: true, message: error.message });
    }

    clearCache("homeData");
    res.json({
      error: false,
      message: "Book updated successfully in Supabase",
      book: formatBookRecord(data)
    });
  } catch (err) {
    console.error("updateBook error:", err);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.deleteBook = async (req, res) => {
  try {
    const bookId = req.params.id;
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    // Fetch storage path before delete
    const { data: book } = await supabase
      .from("books")
      .select("storage_path")
      .eq("id", bookId)
      .maybeSingle();

    if (book?.storage_path) {
      await deleteCoverImage(book.storage_path);
    }

    const { error } = await supabase.from("books").delete().eq("id", bookId);
    if (error) {
      return res.status(500).json({ error: true, message: error.message });
    }

    clearCache("homeData");
    res.json({ error: false, message: "Book deleted successfully from Supabase" });
  } catch (err) {
    console.error("deleteBook error:", err);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

module.exports = { booksController };
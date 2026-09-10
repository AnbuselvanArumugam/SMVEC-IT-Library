const { supabase } = require("../utils/supabase");
const calculateFine = require("../utils/fineCalculator");
const { clearCache } = require("../utils/cache");

const librarianController = {};

function formatBorrowForLibrarian(item) {
  if (!item) return null;
  const fine = calculateFine(item.due_date, item.return_date);
  return {
    _id: item.id,
    id: item.id,
    bookId: {
      _id: item.book?.id || item.book_id,
      title: item.book?.title || "Prescribed IT Textbook",
      isbn: item.book?.isbn,
      category: item.book?.category,
      coverImage: item.book?.cover_image
    },
    userId: {
      _id: item.user?.id || item.user_id,
      name: item.user?.name || "Enrolled Student",
      email: item.user?.email || "student@smvec.ac.in",
      stream: item.user?.stream || "Information Technology",
      year: item.user?.year || 1
    },
    approvedBy: item.approver ? { name: item.approver.name, email: item.approver.email } : null,
    issueDate: item.issue_date,
    dueDate: item.due_date,
    returnDate: item.return_date,
    status: item.status,
    fine
  };
}

librarianController.bookIssued = async (req, res) => {
  try {
    let requests = [];
    if (supabase) {
      const { data, error } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*), user:users(id, name, email, stream, year)')
        .eq('status', 'Issued')
        .order('created_at', { ascending: false });

      if (!error && data) {
        requests = data.map(formatBorrowForLibrarian);
      }
    }

    res.status(200).json({
      error: false,
      message: "Issued books fetched successfully from Supabase",
      requests
    });
  } catch (err) {
    console.error("Error fetching issued requests:", err);
    res.status(500).json({ error: "Server error" });
  }
};

librarianController.issueRequest = async (req, res) => {
  try {
    let requests = [];
    if (supabase) {
      const { data, error } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*), user:users(id, name, email, stream, year)')
        .eq('status', 'Requested')
        .order('created_at', { ascending: false });

      if (!error && data) {
        requests = data.map(formatBorrowForLibrarian);
      }
    }

    res.status(200).json({
      error: false,
      message: "Requested books fetched successfully from Supabase",
      requests
    });
  } catch (err) {
    console.error("Error fetching issue requests:", err);
    res.status(500).json({ error: "Server error" });
  }
};

librarianController.approveRequest = async (req, res) => {
  const requestId = req.params.id;

  try {
    if (supabase) {
      const { data: borrowRequest, error: fetchErr } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*)')
        .eq('id', requestId)
        .maybeSingle();

      if (!borrowRequest) {
        return res.status(404).json({ error: "Borrow request not found" });
      }

      // Check student quota
      const { count: activeIssuedCount } = await supabase
        .from('borrow_requests')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', borrowRequest.user_id)
        .eq('status', 'Issued');

      if (activeIssuedCount >= 4) {
        return res.status(400).json({ error: "Student already has 4 issued books" });
      }

      const book = borrowRequest.book;
      if (!book) {
        return res.status(404).json({ error: "Book not found" });
      }

      if (book.available_copies < 1) {
        return res.status(400).json({ error: "No copies available to issue" });
      }

      // Deduct available copies
      await supabase
        .from('books')
        .update({ available_copies: book.available_copies - 1 })
        .eq('id', book.id);

      // Approve borrow request
      const { data: updatedBorrow, error: updateErr } = await supabase
        .from('borrow_requests')
        .update({
          status: 'Issued',
          approved_by: req.userInfo.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()
        .single();

      if (updateErr) {
        return res.status(500).json({ error: updateErr.message });
      }

      clearCache("homeData");
      return res.json({ message: "Book issued successfully in Supabase", borrow: updatedBorrow });
    }

    res.json({ message: "Book issued successfully", borrow: { id: requestId, status: "Issued" } });
  } catch (err) {
    console.error("Error approving request:", err);
    res.status(500).json({ error: "Server error" });
  }
};

librarianController.returnRequest = async (req, res) => {
  try {
    let requests = [];
    if (supabase) {
      const { data, error } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*), user:users(id, name, email, stream, year)')
        .eq('status', 'Requested Return')
        .order('created_at', { ascending: false });

      if (!error && data) {
        requests = data.map(formatBorrowForLibrarian);
      }
    }

    res.status(200).json({
      error: false,
      message: "Return requests fetched successfully from Supabase",
      requests
    });
  } catch (err) {
    console.error("Error fetching return requests:", err);
    res.status(500).json({ error: "Server error" });
  }
};

librarianController.approveReturnRequest = async (req, res) => {
  try {
    const borrowId = req.params.id;

    if (supabase) {
      const { data: borrow, error: fetchErr } = await supabase
        .from('borrow_requests')
        .select('*, book:books(*)')
        .eq('id', borrowId)
        .maybeSingle();

      if (!borrow) {
        return res.status(404).json({ message: "Borrow record not found" });
      }

      if (borrow.status !== "Requested Return") {
        return res.status(400).json({ message: "Book return not requested or already processed" });
      }

      const book = borrow.book;
      if (book) {
        await supabase
          .from('books')
          .update({ available_copies: Math.min(book.total_copies, book.available_copies + 1) })
          .eq('id', book.id);
      }

      await supabase
        .from('borrow_requests')
        .update({
          status: 'Returned',
          return_date: new Date().toISOString(),
          approved_by: req.userInfo.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', borrowId);

      clearCache("homeData");
      return res.status(200).json({ message: "Book return approved and updated successfully in Supabase" });
    }

    res.status(200).json({ message: "Book return approved and updated successfully" });
  } catch (error) {
    console.error("Error approving return request:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { librarianController };

const booksController = {};
const { BookModel } = require("../model/BookModel");
const {BorrowModel} = require("../model/BorrowModel")
const cloudinary = require("cloudinary").v2;
const calculateFine = require("../utils/fineCalculator")
const { clearCache } = require("../utils/cache");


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
    } = req.body;
    console.log(req.body);
    const {id} = req.userInfo;

    const existingBook = await BookModel.findOne({ isbn });
    if (existingBook) {
      return res
        .status(400)
        .json({error:true, message: "Book with this ISBN already exists" });
    }
    console.log("req.file")
    console.log(req.file)

    let coverImageUrl = req.file ? req.file.path : "";
    let cloudinaryId = req.file ? req.file.filename : "";
    console.log(coverImageUrl);

    const newBook = new BookModel({
      title,
      author,
      category,
      isbn,
      availableCopies: totalCopies,
      totalCopies,
      addedBy:id,
      coverImage:coverImageUrl,
      cloudinaryId: cloudinaryId,
      price,
      description,
    });

    await newBook.save();
    clearCache("homeData");
    res.status(201).json({error:false , message: "Book added successfully", book: newBook });
  } catch (error) {
    console.log(error);
    res.status(500).json({error:true, message: "Internal Server Error", error });
  }
};

booksController.getAllBooks = async (req, res) => {
  try {
    const { category, publication, origin, rack, search } = req.query;
    let queryFilter = {};

    if (category && category !== "All") {
      queryFilter.category = category;
    }
    if (publication && publication !== "All") {
      queryFilter.publications = new RegExp(publication, "i");
    }
    if (origin && origin !== "All") {
      queryFilter.localOrForeign = new RegExp(origin, "i");
    }
    if (rack && rack !== "All") {
      queryFilter.rackNo = new RegExp(rack, "i");
    }
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), "i");
      queryFilter.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { bookId: searchRegex },
        { publications: searchRegex },
        { category: searchRegex },
        { rackNo: searchRegex }
      ];
    }

    let books = [];
    try {
      books = await BookModel.find(queryFilter).populate("addedBy", "name email role").sort({ title: 1 });
    } catch (dbErr) {
      console.log("DB query notice, using local JSON dataset fallback...");
    }

    // Instant Fallback if DB is empty or still seeding
    if (!books || books.length === 0) {
      const fs = require("fs");
      const path = require("path");
      const seedFile = path.join(__dirname, "../utils/all_books_seed.json");
      if (fs.existsSync(seedFile)) {
        let rawList = JSON.parse(fs.readFileSync(seedFile, "utf-8"));
        if (category && category !== "All") {
          rawList = rawList.filter((b) => b.category === category);
        }
        if (publication && publication !== "All") {
          rawList = rawList.filter((b) => b.publications && b.publications.toLowerCase().includes(publication.toLowerCase()));
        }
        if (origin && origin !== "All") {
          rawList = rawList.filter((b) => b.localOrForeign === origin);
        }
        if (rack && rack !== "All") {
          rawList = rawList.filter((b) => b.rackNo && b.rackNo.toLowerCase().includes(rack.toLowerCase()));
        }
        if (search && search.trim() !== "") {
          const q = search.toLowerCase().trim();
          rawList = rawList.filter((b) =>
            b.title?.toLowerCase().includes(q) ||
            b.author?.toLowerCase().includes(q) ||
            b.bookId?.toLowerCase().includes(q) ||
            b.publications?.toLowerCase().includes(q) ||
            b.rackNo?.toLowerCase().includes(q) ||
            b.category?.toLowerCase().includes(q)
          );
        }
        books = rawList.map((b, i) => ({ ...b, _id: b.bookId || `fallback-${i}` }));
      }
    }

    const totalBooks = books.length;
    res.status(200).json({ error: false, message: "Books fetched successfully", books, totalBooks });
  } catch (error) {
    res.status(500).json({
      error: true,
      message: "Internal Server Error",
      details: error.message,
    });
  }
};


booksController.getIssuedRequest = async (req, res) => {
  try {
    const requestedBooks = await BorrowModel.find({ status: 'Requested' });
    const totalRequestedBooks = requestedBooks.length;
    if(!requestedBooks || requestedBooks.length === 0){
      return res.status(200).json({ error: false, message: "No Books Found", requestedBooks: [], totalRequestedBooks: 0 });
    }


    res.status(200).json({error:false,message:"Books fetched Successfully",requestedBooks,totalRequestedBooks});
  } catch (error) {
    res.status(500).json({error:true,  message: "Internal Server Error",
      details: error.message, });
  }
};

booksController.getLatestBooks = async (req, res) => {
  try {
    const books = await BookModel.find().populate("addedBy", "name email role").sort({ createdAt: -1 }) ;
    console.log(books);
    const totalBooks = books ? books.length : 0;
    if(!books || books.length === 0){
      return res.status(200).json({ error: false, message: "No Books Found", books: [], totalBooks: 0, totalCategories: 0, totalActiveStudents: 0 });
    }

    const uniqueCategories = new Set(books.map(book => book.category)); // Assuming the 'category' field in each book
    const totalCategories = uniqueCategories.size;

    const bookIds = books.map(book => book._id);

    // Fetch the issues related to these books
    const issuedBooks = await BorrowModel.find({
      bookId: { $in: bookIds },
      status: 'Issued',  // Only consider issued books
    }).populate('userId'); // Populate student details from the 'Student' collection

    // Get the unique active students from the issued books
    const activeStudents = new Set(issuedBooks.map(issue => issue.userId._id.toString()));
    const totalActiveStudents = activeStudents.size;



    res.status(200).json({error:false,message:"Books fetched Successfully",books,totalBooks,totalCategories,totalActiveStudents});
  } catch (error) {
    res.status(500).json({error:true,  message: "Internal Server Error",
      details: error.message, });
  }
};


booksController.getParticularBook = async (req, res) => {
  try {
    const rawId = req.params.id;
    const id = decodeURIComponent(rawId).trim();
    const mongoose = require("mongoose");
    let book = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      book = await BookModel.findById(id).populate("addedBy", "name email role");
    }
    if (!book) {
      book = await BookModel.findOne({
        $or: [
          { bookId: id },
          { isbn: id },
          { title: new RegExp(`^${id}$`, "i") }
        ]
      }).populate("addedBy", "name email role");
    }
    if (!book) {
      const fs = require("fs");
      const path = require("path");
      const seedFile = path.join(__dirname, "../utils/all_books_seed.json");
      if (fs.existsSync(seedFile)) {
        const seedList = JSON.parse(fs.readFileSync(seedFile, "utf-8"));
        const match = seedList.find(b => 
          b.bookId === id || 
          b.isbn === id || 
          b.title?.toLowerCase() === id.toLowerCase() ||
          b.bookId?.toLowerCase() === id.toLowerCase()
        );
        if (match) {
          book = { ...match, _id: match.bookId };
        }
      }
    }
    if (!book) {
      return res.status(404).json({ error: true, message: "Book not found" });
    }
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ error: true, message: "Internal server error", details: error.message });
  }
};

booksController.updateBook = async (req, res) => {
  try {
    const {
      title,
      author,
      category,
      isbn,
      availableCopies,
      totalCopies,
      addedBy,
      coverImage,
      price,
    } = req.body;

    const bookUpdate = await BookModel.findByIdAndUpdate(
      req.params.id,
      {
        title,
        author,
        category,
        availableCopies,
        totalCopies,
        // coverImage,
        price,
      },
      { new: true }
    );
    if (!bookUpdate) {
      return res.status(404).json({ message: "Book not found" });
    }
    clearCache("homeData");
    res
      .status(200)
      .json({ message: "Book updated successfully", book: bookUpdate });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

booksController.deleteBook = async (req, res) => {
  try {
    const book = await BookModel.findById(req.params.id);
    if (!book) return res.status(404).json({ error: true, message: "Book not found" });
    if (book.cloudinaryId) {
      await cloudinary.uploader.destroy(book.cloudinaryId);
    }
    await BookModel.findByIdAndDelete(req.params.id);
    clearCache("homeData");
    res.status(200).json({ message: "Book Deleted Successfully" });
  } catch (error) {
    // console.log(deletedBook)
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

booksController.issueBook = async(req,res)=>{
  try {
    const {bookid} = req.params;
  const userid = req.userInfo.id;
  const book = await BookModel.findById(bookid);
  if (!book) return res.status(404).json({ message: "Book not found!" });

  const issuedBooksCount = await BorrowModel.countDocuments({ userId: userid, status: "Issued" });
  console.log("issuedBooksCount");
  console.log(issuedBooksCount);

  if (issuedBooksCount >= 4) {
    return res.status(400).json({ message: "You can issue a maximum of 4 books at a time." });
  }

  if (book.availableCopies <= 0) {
    return res.status(400).json({ message: "No copies available to issue!" });
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 15);

  const borrow = new BorrowModel({
    bookId:bookid,
    userId:userid,
    issueDate: new Date(),
    dueDate,
    returnDate: null,
    fineAmount:0,
     status: "Issued"
  })

  await borrow.save();

  book.availableCopies-=1
  await book.save();

  res.status(200).json({ message: "Book issued successfully!", dueDate });
    
  } catch (error) {
    console.error("Error issuing book:", error);
    res.status(500).json({ message: "Internal server error" });    
  }
}

booksController.reqIssueBook = async (req, res) => {
  try {
    const userid = req.userInfo?.id;
    const userEmail = req.userInfo?.email ? req.userInfo.email.trim().toLowerCase() : "";
    const { bookid } = req.params;
    const mongoose = require("mongoose");
    const { UserModel } = require("../model/UserModel");

    // 1. Check if book exists in MongoDB by ObjectId, bookId, or isbn
    let book = null;
    if (mongoose.Types.ObjectId.isValid(bookid)) {
      book = await BookModel.findById(bookid);
    }
    if (!book) {
      book = await BookModel.findOne({ $or: [{ bookId: bookid }, { isbn: bookid }, { title: new RegExp(`^${bookid}$`, "i") }] });
    }

    // If still not found in MongoDB, search seed file and auto-insert into DB
    if (!book) {
      const fs = require("fs");
      const path = require("path");
      const seedFile = path.join(__dirname, "../utils/all_books_seed.json");
      if (fs.existsSync(seedFile)) {
        const seedList = JSON.parse(fs.readFileSync(seedFile, "utf-8"));
        const match = seedList.find(b => b.bookId === bookid || b.isbn === bookid || b.title?.toLowerCase() === bookid.toLowerCase());
        if (match) {
          book = new BookModel({
            ...match,
            availableCopies: match.availableCopies ?? 1,
            totalCopies: match.totalCopies ?? 1
          });
          await book.save();
        }
      }
    }

    if (!book) {
      return res.status(404).json({ error: true, message: "Book record not found in inventory." });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ error: true, message: "No available copies to issue for this textbook." });
    }

    // 2. Resolve or upsert user in MongoDB
    let user = null;
    if (mongoose.Types.ObjectId.isValid(userid)) {
      user = await UserModel.findById(userid);
    }
    if (!user && userEmail) {
      user = await UserModel.findOne({ email: userEmail });
    }
    if (!user && userEmail) {
      // Auto-create user record for authenticated session if not present in DB
      user = new UserModel({
        name: req.userInfo.name || userEmail.split("@")[0],
        email: userEmail,
        password: "hash_placeholder",
        role: req.userInfo.role || "user",
        stream: req.userInfo.stream || "Department of Information Technology"
      });
      await user.save();
    }

    const realUserId = user ? user._id : (mongoose.Types.ObjectId.isValid(userid) ? userid : null);
    if (!realUserId) {
      return res.status(401).json({ error: true, message: "User session invalid. Please log in again." });
    }

    // 3. Check limit of 4 active books (Requested, Issued, Requested Return)
    const currentCount = await BorrowModel.countDocuments({
      userId: realUserId,
      status: { $in: ["Requested", "Issued", "Requested Return"] }
    });

    if (currentCount >= 4) {
      return res.status(400).json({ error: true, message: "You cannot request or issue more than 4 books at a time." });
    }

    // 4. Check if this specific book is already requested/issued by this user
    const existingRequest = await BorrowModel.findOne({
      userId: realUserId,
      bookId: book._id,
      status: { $in: ["Requested", "Issued", "Requested Return"] }
    });

    if (existingRequest) {
      return res.status(400).json({ error: true, message: "You already have an active request or loan for this textbook." });
    }

    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 14);

    const newBorrow = new BorrowModel({
      bookId: book._id,
      userId: realUserId,
      issueDate: today,
      dueDate,
      status: "Requested",
    });

    await newBorrow.save();

    res.status(200).json({
      error: false,
      message: "Book issue request submitted to IT Librarian desk successfully!",
      borrow: newBorrow
    });

  } catch (error) {
    console.error("reqIssueBook error:", error);
    res.status(500).json({ error: true, message: "Internal server error: " + error.message });
  }
};


// booksController.getIssuedBooks = async (req, res) => {
//   try {
//     const userId = req.userInfo.id; 
//     console.log("Fetching issued books for user:", userId);

//     const issuedBooks = await BorrowModel.find({ userId, returnDate: null }) 
//       .populate("bookId", "title author category isbn price coverImage")
//       .populate("userId", "name email role"); 

//     if (!issuedBooks || issuedBooks.length === 0) {
//       return res.status(404).json({ error: true, message: "No issued books found." });
//     }

//     res.json({ error: false, message: "Issued books fetched successfully", issuedBooks });
//   } catch (error) {
//     console.error("Error fetching issued books:", error);
//     res.status(500).json({ error: true, message: "Internal server error" });
//   }
// };

booksController.getIssuedBooks = async (req, res) => {
  try {
    const userId = req.userInfo.id;

    const issuedBooks = await BorrowModel.find({
      userId,
      returnDate: null,
      status: { $in: ["Issued", "Requested", "Requested Return"] }
    })
      .populate("bookId", "title author category isbn price coverImage bookId rackNo publications localOrForeign")
      .populate("userId", "name email role stream year department rollNo")
      .populate("approvedBy", "name email role")
      .sort({ issueDate: -1 });

    if (!issuedBooks || issuedBooks.length === 0) {
      return res.status(200).json({
        error: false,
        message: "No issued books found.",
        issuedBooks: []
      });
    }

    const booksWithFine = issuedBooks.map(book => {
      const fine = calculateFine(book.dueDate, book.returnDate); // returnDate may be null
      return { ...book.toObject(), fine };
    });

    res.json({
      error: false,
      message: "Issued books fetched successfully",
      issuedBooks: booksWithFine
    });

  } catch (error) {
    console.error("Error fetching issued books:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

booksController.returnBook = async (req, res) => {
  try {
  const issueId = req.params.id;
  console.log("issueId")
  console.log(issueId)

  // Find issued book entry
  const issuedBook = await BorrowModel.findById(issueId);
  if (!issuedBook) {
      return res.status(404).json({ message: "Issued record not found" });
  }

  if (issuedBook.status === "Returned") {
      return res.status(400).json({ message: "Book already returned" });
  }

  // Update status and set return date
  issuedBook.status = "Returned";
  issuedBook.returnDate = new Date();
  await issuedBook.save();

  // Increment available copies in the Book model
  await BookModel.findByIdAndUpdate(issuedBook.bookId, {
      $inc: { availableCopies: 1 }  // Increase available copies by 1
  });

  res.json({ message: "Book returned successfully", issuedBook });
} catch (error) {
  console.error("Error returning book:", error);
  res.status(500).json({ message: "Server error" });
}
};

booksController.requestReturnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;

    const borrowRecord = await BorrowModel.findById(borrowId);
    if (!borrowRecord) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    // Check if the book belongs to the logged-in user
    if (borrowRecord.userId.toString() !== req.userInfo.id.toString()) {
      return res.status(403).json({ message: "Unauthorized to request return for this book" });
    }

    // Check if status is 'Issued'
    if (borrowRecord.status !== "Issued") {
      return res.status(400).json({ message: "Only books with status 'Issued' can be requested for return" });
    }

    // Update status to "Requested Return"
    borrowRecord.status = "Requested Return";
    await borrowRecord.save();

    return res.status(200).json({ message: "Return request submitted successfully" });

  } catch (error) {
    console.error("Error in return request:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { booksController };

// status:"Issued"
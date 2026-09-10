const { UserModel } = require("../model/UserModel");
const { BookModel } = require("../model/BookModel");
const { hashPassword } = require("./hash");
const fs = require("fs");
const path = require("path");

const seedInitialData = async () => {
  try {
    // 1. Seed / Update Default Admin User with SHA-256 password
    const hashedAdminPassword = hashPassword("admin123");
    let adminUser = await UserModel.findOne({ email: "admin@smvec.ac.in" });
    if (!adminUser) {
      adminUser = new UserModel({
        name: "SMVEC System Admin",
        email: "admin@smvec.ac.in",
        password: hashedAdminPassword,
        role: "admin"
      });
      await adminUser.save();
    } else {
      adminUser.password = hashedAdminPassword;
      await adminUser.save();
    }
    console.log("Default Admin Account Ready (SHA-256): admin@smvec.ac.in / admin123");

    // 2. Seed / Update Default Librarian User with SHA-256 password
    const hashedLibPassword = hashPassword("librarian123");
    let libUser = await UserModel.findOne({ email: "librarian@smvec.ac.in" });
    if (!libUser) {
      libUser = new UserModel({
        name: "IT Dept Librarian",
        email: "librarian@smvec.ac.in",
        password: hashedLibPassword,
        role: "librarian"
      });
      await libUser.save();
    } else {
      libUser.password = hashedLibPassword;
      await libUser.save();
    }
    console.log("Default Librarian Account Ready (SHA-256): librarian@smvec.ac.in / librarian123");

    // 3. Seed / Update Default Student User with SHA-256 password
    const hashedStudentPassword = hashPassword("student123");
    let studentUser = await UserModel.findOne({ email: "student@smvec.ac.in" });
    if (!studentUser) {
      studentUser = new UserModel({
        name: "Anbuselvan",
        email: "student@smvec.ac.in",
        password: hashedStudentPassword,
        role: "user",
        stream: "Information Technology",
        year: 3
      });
      await studentUser.save();
    } else {
      studentUser.password = hashedStudentPassword;
      await studentUser.save();
    }
    console.log("Default Student Account Ready (SHA-256): student@smvec.ac.in / student123");

    // 4. Seed Full 1,023 IT Department Textbooks with exact calculated physical copy counts
    const seedFilePath = path.join(__dirname, "all_books_seed.json");
    if (fs.existsSync(seedFilePath)) {
      const rawData = fs.readFileSync(seedFilePath, "utf-8");
      const booksList = JSON.parse(rawData);

      // Check if existing records need refreshing (e.g. legacy totalCopies === 8)
      const sample = await BookModel.findOne({ isbn: "ITPOECSD/01" });
      if (!sample || sample.totalCopies === 8) {
        await BookModel.deleteMany({});
        const formattedBooks = booksList.map((b) => ({
          ...b,
          addedBy: adminUser._id
        }));
        await BookModel.insertMany(formattedBooks);
        console.log(`Successfully Seeded ${formattedBooks.length} Real IT Dept Books with exact copy counts!`);
      }
    }

  } catch (error) {
    console.error("Error seeding initial data:", error.message);
  }
};

module.exports = { seedInitialData };

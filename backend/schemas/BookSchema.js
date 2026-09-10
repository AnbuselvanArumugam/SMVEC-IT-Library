const { Schema } = require("mongoose");

const BookSchema = new Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    isbn: { type: String, unique: true, required: true },
    bookId: { type: String },
    publications: { type: String },
    localOrForeign: { type: String },
    rackNo: { type: String },
    description: { type: String },
    availableCopies: { type: Number, default: 5 },
    totalCopies: { type: Number, default: 5 },
    addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    coverImage: { type: String },
    cloudinaryId: { type: String, default: "sample_cover" },
    price: { type: Number, default: 450 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = { BookSchema };
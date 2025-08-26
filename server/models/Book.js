// server/models/Book.js
const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  genre: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  keywords: [String],
  manuscriptPath: { type: String, required: true },
  coverPath: { type: String, default: '' },
  status: { type: String, enum: ['Processing', 'Published'], default: 'Processing' },
  uploadDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Book', BookSchema);
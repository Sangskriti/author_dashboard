const express = require('express');

const authController = require('../controllers/authController');
const bookController = require('../controllers/bookController');

module.exports = (upload) => {
  // Authentication Routes

  const router = express.Router();

  router.post('/auth/login', authController.login);

  // Book Routes
  router.post('/books/upload', upload.single('manuscript'), bookController.uploadBook);
  router.post('/books/ai-description', bookController.generateAIDescription);
  router.put('/books/:id', bookController.updateBookDetails);
  router.get('/books/:authorId', bookController.getBooksByAuthor);
  router.get('/books/details/:id', bookController.getBookById);
  router.post('/books/upload-cover/:bookId', upload.single('cover'), bookController.uploadCover); 

  router.get('/export/:bookId', bookController.exportMetadata);
  router.post('/publish', bookController.publishBook);
  


  return router;
};


const { OpenAI } = require('openai');
const Book = require('../models/Book');
const User = require('../models/User');


const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });


exports.uploadBook = async (req, res) => {
  const { title, genre, price, authorId } = req.body;
  try {
    const newBook = new Book({
      authorId,
      title,
      genre,
      price,
      manuscriptPath: req.file.path,
      status: 'Processing', 
    });
    await newBook.save();

    
    setTimeout(async () => {
      try {
        await Book.findByIdAndUpdate(newBook._id, { status: 'Published' });
        console.log(`Book "${newBook.title}" status updated to Published.`);
      } catch (err) {
        console.error('Failed to update book status:', err);
      }
    }, 5000); 

    res.status(201).json({ message: 'Book uploaded successfully', book: newBook });
  } catch (error) {
    console.error('Upload Book Error:', error);
    res.status(500).json({ message: 'Error uploading book', error });
  }
};


exports.generateAIDescription = async (req, res) => {
  const { title, genre } = req.body;
  try {
    if (!title || !genre) {
      return res.status(400).json({ message: 'Title and genre are required' });
    }

    const prompt = `Generate a compelling book description and a list of 5 keywords for a book titled "${title}" in the ${genre} genre. The description should be engaging and concise. The keywords should be separated by commas. Format the response strictly as a JSON object with 'description' and 'keywords' fields.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 200,
    });

    let aiText = response.choices[0].message.content.trim();
    let aiResponse;
    try {
      aiResponse = JSON.parse(aiText);
    } catch (e) {
      return res.status(500).json({ message: 'Invalid AI response format', raw: aiText });
    }

    res.json(aiResponse);
  } catch (error) {
    res.status(500).json({ message: 'Error generating description', error: error.message });
  }
};


exports.uploadCover = async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const book = await Book.findByIdAndUpdate(
      bookId,
      { coverPath: req.file.path }, 
      { new: true }
    );
    res.json({ message: 'Cover uploaded successfully', book });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading cover', error });
  }
};


exports.updateBookDetails = async (req, res) => {
  const { description, keywords } = req.body;
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { description, keywords },
      { new: true }
    );
    res.json({ message: 'Book updated successfully', book });
  } catch (error) {
    res.status(500).json({ message: 'Error updating book', error });
  }
};


exports.getBooksByAuthor = async (req, res) => {
  try {
    const books = await Book.find({ authorId: req.params.authorId });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching books', error });
  }
};


// exports.getBookById = async (req, res) => {
//   try {
//     const book = await Book.findById(req.params.id);
//     if (!book) {
//       return res.status(404).json({ message: 'Book not found' });
//     }
//     res.json(book);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching book', error });
//   }
// };



exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const author = await User.findById(book.authorId);
    const authorName = author ? author.name : 'Unknown Author';

    res.json({ book, authorName });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching book', error });
  }
};


exports.exportMetadata = async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const metadata = {
      title: book.title,
      description: book.description,
      keywords: book.keywords,
      price: book.price,
      genre: book.genre,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="metadata-${book.title}.json"`);
    res.send(JSON.stringify(metadata, null, 2));

  } catch (error) {
    res.status(500).json({ message: 'Error exporting metadata', error });
  }
};

exports.publishBook = (req, res) => {
  res.json({ success: true, platform: "Amazon" });
};
// client/src/components/BookForm.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './BookForm.css';

function BookForm({ user }) {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [price, setPrice] = useState('');
  const [manuscript, setManuscript] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('genre', genre);
    formData.append('price', price);
    formData.append('manuscript', manuscript);
    formData.append('authorId', user.id);

    try {
      const response = await axios.post('http://localhost:5000/api/books/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Book uploaded successfully! Redirecting to cover designer...');
      navigate(`/design-cover/${response.data.book._id}`);
    } catch (error) {
      console.error('Error uploading book:', error);
      alert('Error uploading book.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>Upload New Book</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required /><br/>
        <input type="text" placeholder="Genre" value={genre} onChange={(e) => setGenre(e.target.value)} required /><br/>
        <input type="number" step="0.01" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} required /><br/>
        <label>Manuscript (PDF, max 20MB):</label><br/>
        <input type="file" accept=".pdf" onChange={(e) => setManuscript(e.target.files[0])} required /><br/>
        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload Book'}
        </button>
      </form>
    </div>
  );
}

export default BookForm;
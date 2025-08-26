import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

function Dashboard({ user }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true; 

    const fetchBooks = async () => {
      try {
        if (!user || !user.id) return;
        const response = await axios.get(`http://localhost:5000/api/books/${user.id}`);
        if (isMounted) {
          setBooks(response.data);
        }
      } catch (error) {
        console.error('Error fetching books:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    const interval = setInterval(fetchBooks, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user]);

  const handleExport = async (bookId, title) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/export/${bookId}`, {
        responseType: 'blob', 
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title}-metadata.json`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      alert('Metadata downloaded successfully!');

    } catch (error) {
      console.error('Error exporting metadata:', error);
      alert('Failed to export metadata.');
    }
  };

  if (loading) {
    return <div className="loading-message">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <h2>Dashboard</h2>
      <Link to="/upload" className="upload-link">Upload New Book</Link>
      <div className="book-list">
        {books.length > 0 ? (
          books.map(book => (
            <div key={book._id} className="book-card">
              <div className="book-cover">
                {book.coverPath ? (
                  <img src={`http://localhost:5000/${book.coverPath}`} alt="Book Cover" />
                ) : (
                  <div className="placeholder-cover">No Cover</div>
                )}
              </div>
              <div className="book-info">
                <h3>{book.title}</h3>
                <p>Genre: {book.genre}</p>
                <p>Status: <span className={`status-${book.status.toLowerCase()}`}>{book.status}</span></p>
                <p>Upload Date: {new Date(book.uploadDate).toLocaleDateString()}</p>
                {book.description && <p>Description: {book.description}</p>}
                
                <div className="book-actions">
                  {!book.coverPath && <Link to={`/design-cover/${book._id}`}>Design Cover</Link>}
                  
                  <button onClick={() => handleExport(book._id, book.title)} className="export-button">
                    Export Metadata
                  </button>
                  
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No books found. Upload your first book!</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
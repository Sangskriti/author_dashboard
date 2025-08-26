import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { toPng } from 'html-to-image';
import './CoverDesigner.css';

function CoverDesigner() {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [background, setBackground] = useState('#ccc');
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [titlePosition, setTitlePosition] = useState('center');
  
  const [coverText, setCoverText] = useState({ title: '', author: '' });
  const [aiDescription, setAiDescription] = useState({ description: '', keywords: [] });
  const [editingDescription, setEditingDescription] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const coverRef = useRef(null);
  const navigate = useNavigate();

  // useEffect(() => {
  //   const fetchBook = async () => {
  //     try {
  //       const response = await axios.get(`http://localhost:5000/api/books/details/${bookId}`);
  //       const fetchedBook = response.data;
  //       setBook(fetchedBook);
  //       setCoverText({ title: fetchedBook.title, author: 'Your Name' });
  //     } catch (error) {
  //       console.error('Error fetching book details:', error);
  //     }
  //   };
  //   fetchBook();
  // }, [bookId]);

   useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/books/details/${bookId}`);
       
        const { book, authorName } = response.data;
        setBook(book);
        
        setCoverText({ title: book.title, author: authorName });
      } catch (error) {
        console.error('Error fetching book details:', error);
      }
    };
    fetchBook();
  }, [bookId]);

  
  const generateAI = async () => {
    setLoadingAI(true);
    try {
      const response = await axios.post('http://localhost:5000/api/books/ai-description', {
        title: book.title,
        genre: book.genre,
      });
      setAiDescription(response.data);
      setEditingDescription(true);
    } catch (error) {
      console.error('Error generating AI description:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBackgroundImage(URL.createObjectURL(file));
      setBackground('transparent'); 
    }
  };

  const saveCoverAndDescription = async () => {
    if (coverRef.current === null) return;

    try {
      const dataUrl = await toPng(coverRef.current);
      
      const blob = await (await fetch(dataUrl)).blob();
      const coverFile = new File([blob], 'cover.png', { type: 'image/png' });

      const formData = new FormData();
      formData.append('cover', coverFile);
      
      const coverUploadResponse = await axios.post(`http://localhost:5000/api/books/upload-cover/${bookId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      await axios.put(`http://localhost:5000/api/books/${bookId}`, {
        description: aiDescription.description,
        keywords: aiDescription.keywords,
      });

      alert('Cover and description saved!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving cover and description:', error);
    }
  };

  if (!book) return <div>Loading...</div>;

  return (
    <div className="cover-designer-container">
      <h2>Design Your Cover & Write Description</h2>
      <div className="designer-area">
        <div className="cover-preview-container">
          <div
            ref={coverRef}
            className="cover-preview"
            style={{
              backgroundColor: background,
              backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="cover-text-container" style={{ fontFamily }}>
              <h1 className={`cover-title title-position-${titlePosition}`}>{coverText.title}</h1>
              <p className="cover-author">{coverText.author}</p>
            </div>
          </div>
        </div>

        
        <div className="controls">
          <label>Background Color:</label>
          <input
            type="color"
            value={background}
            onChange={(e) => {
              setBackground(e.target.value);
              setBackgroundImage(null); 
            }}
          />

          <label>Background Image:</label>
          <input type="file" accept="image/*" onChange={handleImageUpload} />

          <label>Font Family:</label>
          <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Times New Roman, serif">Times New Roman</option>
            <option value="Courier New, monospace">Courier New</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="Verdana, sans-serif">Verdana</option>
          </select>
          
          <label>Title Position:</label>
          <select value={titlePosition} onChange={(e) => setTitlePosition(e.target.value)}>
            <option value="top">Top</option>
            <option value="center">Center</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>
      </div>
      
      <div className="ai-section">
        <h3>AI-Suggested Description</h3>
        <button onClick={generateAI} disabled={loadingAI}>
          {loadingAI ? 'Generating...' : 'Generate Description'}
        </button>
        {editingDescription && (
          <div className="ai-output">
            <textarea
              value={aiDescription.description}
              onChange={(e) => setAiDescription({ ...aiDescription, description: e.target.value })}
              rows="5"
            ></textarea>
            <p><strong>Keywords:</strong></p>
            <input
              type="text"
              value={aiDescription.keywords.join(', ')}
              onChange={(e) => setAiDescription({ ...aiDescription, keywords: e.target.value.split(',').map(k => k.trim()) })}
            />
          </div>
        )}
      </div>

      <button onClick={saveCoverAndDescription}>Save & Publish</button>
    </div>
  );
}

export default CoverDesigner;
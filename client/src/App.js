// client/src/App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import BookForm from './components/BookForm';
import CoverDesigner from './components/CoverDesigner';
import './App.css'; // For basic styling

function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <Router>
      <div className="App">
        {user && <button onClick={logout} style={{ position: 'absolute', top: 10, right: 10 }}>Logout</button>}
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
          <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/" />} />
          <Route path="/upload" element={user ? <BookForm user={user} /> : <Navigate to="/" />} />
          <Route path="/design-cover/:bookId" element={user ? <CoverDesigner /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
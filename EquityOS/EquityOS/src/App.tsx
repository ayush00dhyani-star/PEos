import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Targets from './pages/Targets';
import Portfolio from './pages/Portfolio';
import DCFCalculator from './pages/DCFCalculator';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
        <Route 
          path="/dashboard" 
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/targets" 
          element={isAuthenticated ? <Targets /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/portfolio" 
          element={isAuthenticated ? <Portfolio /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/dcf" 
          element={isAuthenticated ? <DCFCalculator /> : <Navigate to="/login" />} 
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout Components
import Header from './components/layouts/Header';
import Footer from './components/layouts/Footer';
import CompareDrawer from './components/features/CompareDrawer';

// Pages
import Home from './pages/Home';
import Directory from './pages/Directory';
import Detail from './pages/Detail';
import Compare from './pages/Compare';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

// Automatically scroll to top when route changes
function ScrollToTop() {
  const { pathname } = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  
  return null;
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col font-sans">
        <Toaster position="top-right" />
        <Header />
        
        <main className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/colleges" element={<Directory />} />
            <Route path="/colleges/:identifier" element={<Detail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
        
        <CompareDrawer />
        <Footer />
      </div>
    </Router>
  );
}

export default App;

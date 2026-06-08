import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Items } from './pages/Items';
import { ItemDetails } from './pages/ItemDetails';
import { Dashboard } from './pages/Dashboard';
import { Chat } from './pages/Chat';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/items" element={<Items />} />
              <Route path="/items/:id" element={<ItemDetails />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/chat" element={<Chat />} />
            </Routes>
          </main>
          
          <footer style={{
            borderTop: '1px solid var(--border-color)',
            padding: '24px 20px',
            textAlign: 'center',
            fontSize: '13px',
            color: 'var(--text-muted)',
            marginTop: 'auto'
          }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <span>© 2026 Stashly Inc. Hyperlocal secure sharing.</span>
              <div style={{ display: 'flex', gap: '20px' }}>
                <a href="/docs" target="_blank" rel="noreferrer">API OpenAPI Specs</a>
                <span>|</span>
                <span>Vanilla CSS Glassmorphism v1.0</span>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Home from './pages/Home';
import MatchDetails from './pages/MatchDetails';
import Series from './pages/Series';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/match/:id" element={<MatchDetails />} />
              <Route path="/series" element={<Series />} />
            </Routes>
          </main>
          <footer className="py-6 text-center text-sm text-[var(--text-secondary)] border-t border-white/10">
            <p>🏏 CricScores - Live Cricket Scores & Updates</p>
          </footer>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

import { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import AdminUpdates from './pages/AdminUpdates';

function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  );

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const toggleTheme = () => setDarkMode((current) => !current);

  if (window.location.pathname === '/admin') {
    return <AdminUpdates darkMode={darkMode} onToggleTheme={toggleTheme} />;
  }

  return (
    <>
      <Header darkMode={darkMode} onToggleTheme={toggleTheme} />

      <main>
        <Home />
      </main>

      <Footer />
    </>
  );

}

export default App;
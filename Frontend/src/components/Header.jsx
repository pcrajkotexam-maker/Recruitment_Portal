import { useEffect, useState } from 'react';
import logo from '../assets/patel-computer-logo.jpg';

function Header({ darkMode, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };

  }, []);

  return (
    <nav className={`navbar navbar-expand-lg navbar-custom fixed-top ${scrolled ? 'scrolled' : ''}`}>

      <div className="container">

        <a className="navbar-brand d-flex align-items-center" href="#home">

          <img
            src={logo}
            alt="Patel Computers logo"
          />

        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <i className="fas fa-bars"></i>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">

          <ul className="navbar-nav mx-auto">

            <li className="nav-item">
              <a className="nav-link" href="#home">Home</a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#categories">Categories</a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#about">About Us</a>
            </li>

          </ul>

          <div className="d-flex gap-3 align-items-center">

            <button
              className="theme-toggle"
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            <a href="#jobs" className="btn btn-orange">
              Browse Jobs
            </a>

          </div>

        </div>

      </div>

    </nav>
  );
}

export default Header;
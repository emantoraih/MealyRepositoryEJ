import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-semibold text-gray-900">
              Mealy
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-[var(--accent)] transition-colors">
              Home
            </Link>
            <Link to="/login" className="text-gray-700 hover:text-[var(--accent)] transition-colors">
              Login
            </Link>
            <Link to="/signup" className="text-gray-700 hover:text-[var(--accent)] transition-colors">
              Sign Up
            </Link>
            <Link
              to="/waitlist"
              className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Waitlist
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <Link to="/" className="block py-2 text-gray-700 hover:text-[var(--accent)]">
              Home
            </Link>
            <Link to="/login" className="block py-2 text-gray-700 hover:text-[var(--accent)]">
              Login
            </Link>
            <Link to="/signup" className="block py-2 text-gray-700 hover:text-[var(--accent)]">
              Sign Up
            </Link>
            <Link
              to="/waitlist"
              className="block py-2 px-4 bg-[var(--accent)] text-white rounded-lg text-center"
            >
              Waitlist
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

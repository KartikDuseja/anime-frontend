import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, LogIn, LogOut } from 'lucide-react';
import SearchPage from './pages/Search';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import AnimeDetails from './pages/AnimeDetails';

// "Smart" Navbar Component
function Navbar() {
  const navigate = useNavigate();
  const location = useLocation(); // Keeps the navbar updated when you switch pages

  // Check if the user is logged in (has a token)
  const isLoggedIn = !!localStorage.getItem('token');

  const handleLogout = () => {
    // 1. Delete the "VIP Badge"
    localStorage.removeItem('token');
    // 2. Send them to login page
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          AnimeTracker
        </Link>

        {/* Navigation Links */}
        <div className="flex gap-6 items-center">
          <Link 
            to="/" 
            className={`hover:text-blue-400 flex items-center gap-2 ${location.pathname === '/' ? 'text-blue-400' : ''}`}
          >
            <Search size={18}/> <span className="hidden md:inline">Search</span>
          </Link>
          
          {isLoggedIn ? (
            /* SHOW THESE IF LOGGED IN */
            <>
              <Link 
                to="/profile" 
                className={`hover:text-blue-400 flex items-center gap-2 ${location.pathname === '/profile' ? 'text-blue-400' : ''}`}
              >
                <User size={18}/> <span className="hidden md:inline">Profile</span>
              </Link>
              
              <button 
                onClick={handleLogout} 
                className="bg-red-500/10 hover:bg-red-600 hover:text-white text-red-400 px-4 py-2 rounded-lg flex items-center gap-2 transition border border-red-500/20"
              >
                <LogOut size={18}/> Logout
              </button>
            </>
          ) : (
            /* SHOW THIS IF LOGGED OUT */
            <Link 
              to="/login" 
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-lg shadow-blue-900/20"
            >
              <LogIn size={18}/> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <Navbar />
        <div className="container mx-auto p-4">
          <Routes>
            <Route path="/" element={<SearchPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/anime/:id" element={<AnimeDetails />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
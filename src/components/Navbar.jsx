import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold text-blue-400">AnimeTracker</Link>
      
      <div className="space-x-4">
        <Link to="/" className="hover:text-blue-300">Search</Link>
        <Link to="/mylist" className="hover:text-blue-300">My List</Link>
        <Link to="/login" className="hover:text-blue-300">Login</Link>
        <Link to="/signup" className="bg-blue-500 px-4 py-2 rounded hover:bg-blue-600">Sign Up</Link>
      </div>
    </nav>
  );
};

export default Navbar;
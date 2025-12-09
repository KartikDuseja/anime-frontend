import { useState } from 'react';
import { Search as SearchIcon, Plus, Check } from 'lucide-react';
import { useNavigate,Link } from 'react-router-dom';
import API_BASE_URL from '../config'; // <--- Import at the top

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const searchAnime = async (e) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/anime/search?q=${query}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setResults(data.data || []);
    } catch (err) {
      console.error(err);
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async (anime) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert("Please login to save anime!");
        navigate('/login');
        return;
    }

    const payload = {
        animeId: anime.mal_id.toString(),
        title: anime.title,
        image: anime.images.jpg.image_url,
        status: "watching", // Default status
        score: 0,
        episodesWatched: 0
    };

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/animelist`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert(`Added ${anime.title} to your list!`);
        } else {
            alert("Could not add anime (maybe it's already in your list?)");
        }
    } catch (err) {
        console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold mb-4 text-slate-800">Find Your Next Anime</h1>
        <form onSubmit={searchAnime} className="flex gap-2 justify-center max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Search e.g. Naruto..."
            className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition shadow-md">
            <SearchIcon />
          </button>
        </form>
      </div>

      {loading && <p className="text-center text-slate-500">Searching...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {results.map((anime) => (
          <div key={anime.mal_id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full">
          <Link to={`/anime/${anime.mal_id}`} className="h-64 overflow-hidden relative group bg-slate-200 block">
    <img 
      src={anime.images?.jpg?.image_url} 
      alt={anime.title} 
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
    />
</Link>
            
            <div className="p-4 flex flex-col flex-grow">
              <h3 className="font-bold text-sm mb-1 line-clamp-2 leading-tight" title={anime.title}>{anime.title}</h3>
              <p className="text-xs text-slate-500 mb-4">{anime.type} • {anime.score || '?'}/10</p>
              
              <button 
                onClick={() => addToWatchlist(anime)}
                className="mt-auto w-full bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 py-2 rounded-lg flex justify-center items-center gap-2 transition font-medium text-sm"
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
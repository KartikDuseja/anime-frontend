import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Edit3, Star, User, X, Save, MessageSquare } from 'lucide-react';
import API_BASE_URL from '../config'; // <--- Import at the top

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for Modals
  const [editingAnime, setEditingAnime] = useState(null); 
  const [reviewingAnime, setReviewingAnime] = useState(null); // New State for Review
  const [reviewText, setReviewText] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login'); 
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch profile');
      setUser(data);
    } catch (err) {
      console.error(err);
      setError("Session expired. Please login again.");
      localStorage.removeItem('token');
      setTimeout(() => navigate('/login'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (animeId) => {
    if(!confirm("Remove this anime from your list?")) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/animelist/${animeId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setUser(prev => ({
            ...prev,
            animeList: prev.animeList.filter(a => a.animeId !== animeId)
        }));
      }
    } catch (err) { alert("Failed to delete"); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/animelist`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingAnime)
      });
      if (res.ok) {
        setUser(prev => ({
            ...prev,
            animeList: prev.animeList.map(a => 
                a.animeId === editingAnime.animeId ? editingAnime : a
            )
        }));
        setEditingAnime(null);
      } else { alert("Failed to update."); }
    } catch (err) { alert("Error updating anime."); }
  };

  // --- NEW: Handle Posting Review ---
  const handlePostReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const payload = {
        animeId: reviewingAnime.animeId,
        animeTitle: reviewingAnime.title,
        content: reviewText
    };

    try {
        const res = await fetch(`${API_BASE_URL}/api/reviews`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
            alert("Review posted successfully!");
            setReviewingAnime(null); // Close modal
            setReviewText('');       // Clear text
        } else {
            alert(data.message || "Failed to post review");
        }
    } catch (err) {
        alert("Server error");
    }
  };

  if (loading) return <div className="text-center mt-20 text-slate-500">Loading your profile...</div>;
  if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 relative">
      
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-8 rounded-2xl shadow-xl flex items-center gap-6 mb-10">
        <div className="bg-blue-500 p-4 rounded-full bg-opacity-20 backdrop-blur-sm">
            <User size={40} className="text-blue-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold">Hello, {user?.username}!</h1>
            <p className="text-slate-400">{user?.email}</p>
        </div>
        <div className="ml-auto text-right">
             <p className="text-2xl font-bold text-blue-400">{user?.animeList?.length || 0}</p>
             <p className="text-xs uppercase tracking-wider text-slate-500">Anime Watched</p>
        </div>
      </div>

      {/* ANIME GRID */}
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-l-4 border-blue-500 pl-4">My Watchlist</h2>
      
      {user?.animeList?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 mb-4 text-lg">Your list is looking empty.</p>
          <Link to="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2">
             Find Anime to Add
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {user.animeList.map((anime) => (
            <div key={anime.animeId} className="bg-white rounded-xl shadow border border-slate-100 overflow-hidden flex group">
              <img src={anime.image} alt={anime.title} className="w-32 object-cover" />
              <div className="p-4 flex flex-col flex-grow relative">
                
                {/* --- UPDATED ACTION BUTTONS --- */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur p-1 rounded-lg shadow-sm border border-slate-100">
                    <button 
                        onClick={() => setReviewingAnime(anime)} 
                        className="text-slate-400 hover:text-purple-500 hover:bg-purple-50 p-1.5 rounded transition" 
                        title="Write Review"
                    >
                        <MessageSquare size={16} />
                    </button>
                    <button 
                        onClick={() => setEditingAnime(anime)} 
                        className="text-slate-400 hover:text-blue-500 hover:bg-blue-50 p-1.5 rounded transition" 
                        title="Edit Details"
                    >
                        <Edit3 size={16} />
                    </button>
                    <button 
                        onClick={() => handleDelete(anime.animeId)} 
                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition" 
                        title="Delete"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                <h3 className="font-bold text-slate-800 line-clamp-1 pr-12" title={anime.title}>{anime.title}</h3>
                
                <div className="mt-2 space-y-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${anime.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {anime.status}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        <span className="font-bold text-slate-700">{anime.score}</span>/10
                    </div>
                     <p className="text-xs text-slate-400 mt-auto pt-2">
                        {anime.episodesWatched} episodes
                    </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {editingAnime && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-lg text-slate-800">Edit Entry</h3>
                    <button onClick={() => setEditingAnime(null)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleUpdate} className="p-6 space-y-4">
                     {/* ... (Existing Edit Form Fields) ... */}
                     <div className="flex gap-4 mb-4">
                        <img src={editingAnime.image} className="w-16 h-24 object-cover rounded-md" />
                        <div>
                             <h4 className="font-bold">{editingAnime.title}</h4>
                             <p className="text-sm text-slate-500">Update your progress</p>
                        </div>
                     </div>
                     
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                            <select 
                                className="w-full p-2 border rounded-lg bg-slate-50"
                                value={editingAnime.status}
                                onChange={(e) => setEditingAnime({...editingAnime, status: e.target.value})}
                            >
                                <option value="watching">Watching</option>
                                <option value="completed">Completed</option>
                                <option value="on-hold">On Hold</option>
                                <option value="dropped">Dropped</option>
                                <option value="plan-to-watch">Plan to Watch</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Score</label>
                            <input 
                                type="number" min="0" max="10"
                                className="w-full p-2 border rounded-lg bg-slate-50"
                                value={editingAnime.score}
                                onChange={(e) => setEditingAnime({...editingAnime, score: parseInt(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Episodes</label>
                        <input 
                            type="number" min="0"
                            className="w-full p-2 border rounded-lg bg-slate-50"
                            value={editingAnime.episodesWatched}
                            onChange={(e) => setEditingAnime({...editingAnime, episodesWatched: parseInt(e.target.value)})}
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 mt-4">
                        <Save size={18} /> Save Changes
                    </button>
                </form>
            </div>
        </div>
      )}

      {/* --- NEW: REVIEW MODAL --- */}
      {reviewingAnime && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-lg text-slate-800">Write a Review</h3>
                    <button onClick={() => setReviewingAnime(null)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handlePostReview} className="p-6">
                    <div className="flex gap-4 mb-4 items-center">
                        <img src={reviewingAnime.image} className="w-12 h-12 object-cover rounded-full border border-slate-200" />
                        <div>
                            <h4 className="font-bold text-slate-700 line-clamp-1">{reviewingAnime.title}</h4>
                            <p className="text-xs text-slate-500">Share your thoughts with the community</p>
                        </div>
                    </div>

                    <textarea 
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none h-32 text-sm mb-4 resize-none"
                        placeholder="What did you like? What did you hate?"
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        required
                    />

                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2">
                        <MessageSquare size={18} /> Post Review
                    </button>
                </form>
            </div>
        </div>
      )}

    </div>
  );
}
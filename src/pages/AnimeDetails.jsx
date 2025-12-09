import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, Calendar, Trash2, MessageSquare } from 'lucide-react';
import API_BASE_URL from '../config'; // <--- Import at the top

export default function AnimeDetails() {
  const { id } = useParams();
  const [anime, setAnime] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Get Anime Details (Jikan API)
        const animeRes = await fetch(`https://api.jikan.moe/v4/anime/${id}`);
        const animeData = await animeRes.json();
        setAnime(animeData.data);

        // 2. Get Community Reviews (Your Backend)
        const reviewsRes = await fetch(`${API_BASE_URL}/api/reviews/${id}`);
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData);

        // 3. Identify Current User (Only for deleting their own previous reviews)
        const token = localStorage.getItem('token');
        if (token) {
           const userRes = await fetch(`${API_BASE_URL}/api/auth/me`, {
             headers: { 'Authorization': `Bearer ${token}` }
           });
           if(userRes.ok) {
             const userData = await userRes.json();
             setCurrentUser(userData);
           }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const deleteReview = async (reviewId) => {
    if(!confirm("Delete this review?")) return;
    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_BASE_URL}/api/reviews/${reviewId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            setReviews(reviews.filter(r => r._id !== reviewId));
        }
    } catch (err) {
        alert("Could not delete");
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (!anime) return <div className="text-center mt-20">Anime not found.</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      {/* --- TOP SECTION: Anime Info --- */}
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        <img 
          src={anime.images.jpg.large_image_url} 
          alt={anime.title} 
          className="w-full md:w-80 rounded-xl shadow-2xl object-cover"
        />
        <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">{anime.title}</h1>
            <p className="text-xl text-slate-500 mb-6">{anime.title_japanese}</p>
            
            <div className="flex flex-wrap gap-4 mb-6 text-sm font-semibold text-slate-600">
                <span className="flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-full text-blue-600"><Star size={16}/> {anime.score}</span>
                <span className="flex items-center gap-1 bg-purple-50 px-3 py-1 rounded-full text-purple-600"><Clock size={16}/> {anime.duration}</span>
                <span className="flex items-center gap-1 bg-green-50 px-3 py-1 rounded-full text-green-600"><Calendar size={16}/> {anime.year || 'N/A'}</span>
            </div>

            <p className="text-slate-600 leading-relaxed max-w-2xl mb-6">{anime.synopsis}</p>
            
            <a href={anime.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">
                View on MyAnimeList
            </a>
        </div>
      </div>

      {/* --- BOTTOM SECTION: Read Only Reviews --- */}
      <div className="border-t border-slate-200 pt-10">
        <div className="flex items-center gap-3 mb-8">
            <MessageSquare className="text-blue-500" size={28} />
            <h3 className="text-2xl font-bold text-slate-800">Community Reviews ({reviews.length})</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
            {reviews.length === 0 && (
                <div className="col-span-2 text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <p className="text-slate-500">No reviews yet. Add this anime to your list to write one!</p>
                </div>
            )}
            
            {reviews.map(review => (
                <div key={review._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative hover:shadow-md transition">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                            {review.username[0].toUpperCase()}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">{review.username}</h4>
                            <p className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                        
                        {/* Only show Delete if it is YOUR review */}
                        {currentUser && (currentUser.id === review.userId || currentUser._id === review.userId) && (
                            <button 
                                onClick={() => deleteReview(review._id)}
                                className="ml-auto text-slate-300 hover:text-red-500 transition p-2"
                                title="Delete your review"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                    <p className="text-slate-600 leading-relaxed">{review.content}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
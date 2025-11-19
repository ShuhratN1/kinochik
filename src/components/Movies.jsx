import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import MovieDetails from "./MovieDetails.jsx";
import PrivateRouter from "./PrivateRouter.jsx";
import { Heart, Trash2 } from "lucide-react";

const API_KEY = "c331e966af5c9e27ef3b804f938f6db3";

export default function Movies({ searchQuery }) {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showLoginMessage, setShowLoginMessage] = useState(false);

  const usernameKey = user?.username || "guest";

  useEffect(() => {
    const storedFavs = JSON.parse(
      localStorage.getItem(`favorites_${usernameKey}`)
    ) || [];
    setFavorites(storedFavs);

    const storedShowFav = localStorage.getItem(`showFavorites_${usernameKey}`);
    if (storedShowFav === "true") setShowFavorites(true);
  }, [usernameKey]);

  useEffect(() => {
    localStorage.setItem(`favorites_${usernameKey}`, JSON.stringify(favorites));
    localStorage.setItem(`showFavorites_${usernameKey}`, showFavorites);
  }, [favorites, showFavorites, usernameKey]);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        let url;
        
        if (searchQuery) {
          url = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${searchQuery}&page=${currentPage}`;
        } else {
          url = `https://api.themoviedb.org/3/trending/movie/day?api_key=${API_KEY}&page=${currentPage}`;
        }

        const res = await fetch(url);
        const data = await res.json();
        
        if (currentPage === 1) {
          setMovies(data.results || []);
        } else {
          setMovies((prev) => [...prev, ...(data.results || [])]);
        }
        setTotalPages(data.total_pages || 1);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [searchQuery, currentPage]);

  const toggleFavorite = (movie) => {
    if (favorites.some((f) => f.id === movie.id)) {
      setFavorites(favorites.filter((f) => f.id !== movie.id));
    } else {
      setFavorites([...favorites, movie]);
    }
  };

  const loadMore = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handleMovieClick = (movie) => {
    if (!user) {
      setShowLoginMessage(true);
      setTimeout(() => setShowLoginMessage(false), 3000);
      return;
    }
    setSelectedMovie(movie);
  };

  if (selectedMovie) {
    return (
      <PrivateRouter>
        <MovieDetails
          movieId={selectedMovie.id}
          onBack={() => setSelectedMovie(null)}
        />
      </PrivateRouter>
    );
  }

  if (showFavorites) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-[1200px] mx-auto">
          <button
            onClick={() => setShowFavorites(false)}
            className="mb-6 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
          >
            ⬅ Back
          </button>

          <h1 className="text-3xl font-bold mb-6 text-center">
            ❤️ Favorite Movies
          </h1>

          {favorites.length === 0 ? (
            <p className="text-gray-400 text-center">No favorite movies 😢</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {favorites.map((movie) => (
                <div
                  key={movie.id}
                  className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:scale-105 transition relative cursor-pointer"
                  onClick={() => handleMovieClick(movie)}
                >
                  <img
                    src={
                      movie.poster_path
                        ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                        : "https://via.placeholder.com/300x450?text=No+Image"
                    }
                    alt={movie.title}
                    className="w-full h-72 object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFavorites(favorites.filter((f) => f.id !== movie.id));
                    }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-600"
                  >
                    <Trash2 size={20} />
                  </button>

                  <div className="p-3 text-center">
                    <h3 className="text-lg font-semibold truncate">
                      {movie.title}
                    </h3>
                    <p className="text-yellow-400 mt-1">
                      ⭐ {movie.vote_average?.toFixed(1) || "N/A"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-[1200px] mx-auto">
  
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-yellow-400">
            {searchQuery ? `🔍 Results for "${searchQuery}"` : "🎥 Trending Movies"}
          </h2>
          <button
            onClick={() => setShowFavorites(true)}
            className="px-4 py-2 bg-pink-600 hover:bg-pink-700 rounded-lg"
          >
            ❤️ Favorites
          </button>
        </div>

    
        {showLoginMessage && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-black px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔒</span>
              <div>
                <p className="font-semibold">Please Sign In first!</p>
                <p className="text-sm">You need to login to view movie details</p>
              </div>
            </div>
          </div>
        )}

        {movies.length === 0 && !loading ? (
          <p className="text-center text-gray-400">No movies found 😕</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {movies.map((movie) => {
              const isFavorite = favorites.some((fav) => fav.id === movie.id);

              return (
                <div
                  key={movie.id}
                  className="bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-yellow-500/20 cursor-pointer transform hover:scale-105 transition relative"
                  onClick={() => handleMovieClick(movie)}
                >
                  <img
                    src={
                      movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : "https://via.placeholder.com/500x750?text=No+Image"
                    }
                    alt={movie.title}
                    className="w-full h-80 object-cover"
                  />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(movie);
                    }}
                    className={`absolute top-3 right-3 p-2 rounded-full ${
                      isFavorite ? "bg-pink-600" : "bg-gray-700"
                    }`}
                  >
                    <Heart
                      size={20}
                      fill={isFavorite ? "red" : "none"}
                      className="text-white"
                    />
                  </button>

                  <div className="p-3 text-center">
                    <h3 className="text-lg font-semibold truncate text-white">
                      {movie.title}
                    </h3>
                    <p className="text-yellow-400 mt-1">
                      ⭐ {movie.vote_average?.toFixed(1) || "N/A"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {currentPage < totalPages && (
          <div className="flex justify-center mt-8">
            <button
              onClick={loadMore}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg"
            >
              Load More
            </button>
          </div>
        )}

        {loading && (
          <p className="text-center text-yellow-400 mt-4 animate-pulse">
            Loading movies...
          </p>
        )}
      </div>
    </div>
  );
}
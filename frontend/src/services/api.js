// TMDB request helpers and normalized responses shared by the movie pages.

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

// Centralize authentication, query serialization, and HTTP error handling.
const request = async (path, params = {}) => {
  if (!API_KEY) {
    throw new Error("TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file.");
  }

  const query = new URLSearchParams({ api_key: API_KEY, ...params });
  const response = await fetch(`${BASE_URL}${path}?${query}`);

  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.status}`);
  }

  return response.json();
};

// Collection endpoints return movie arrays with consistent pagination metadata.
export const getPopularMovies = async (page = 1) => {
  const data = await request("/movie/popular", { page });
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
};

export const getTopRatedMovies = async (page = 1) => {
  const data = await request("/movie/top_rated", { page });
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
};

export const getUpcomingMovies = async (page = 1) => {
  const data = await request("/movie/upcoming", { page });
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
};

export const getNowPlayingMovies = async (page = 1) => {
  const data = await request("/movie/now_playing", { page });
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
};

export const searchMovies = async (query, page = 1) => {
  const data = await request("/search/movie", { query, page });
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
};

// Retrieve the movie, trailers, cast, and recommendations in one request.
export const getMovieDetails = async (movieId) => {
  return request(`/movie/${movieId}`, {
    append_to_response: "videos,credits,recommendations",
  });
};

export const getMovieGenres = async () => {
  const data = await request("/genre/movie/list", {
    language: "en-US",
  });
  return data.genres;
};

export const discoverMovies = async ({
  genreIds = [],
  releaseYear = "",
  minimumRating = 0,
  sortBy = "popularity.desc",
  page = 1,
}) => {
  const params = {
    language: "en-US",
    include_adult: false,
    page,
    sort_by: sortBy,
  };

  // TMDB treats pipe-separated genre IDs as an OR filter.
  if (genreIds.length > 0) {
    params.with_genres = genreIds.join("|");
  }

  if (releaseYear) params.primary_release_year = releaseYear;

  if (Number(minimumRating) > 0) params["vote_average.gte"] = minimumRating;

  // Prevent a movie with one perfect vote from dominating
  // rating-based sorting.
  if (sortBy === "vote_average.desc") params["vote_count.gte"] = 200;

  // The request helper serializes filters into the query string.
  const data = await request("/discover/movie", params);
  return {
    movies: data.results,
    currentPage: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };

};

export const getTrendingMovies = async () => {
  const data = await request("/trending/movie/week");
  return data.results;
};

export const getPersonDetails = async (personId) => {
  return request(`/person/${personId}`, {
    language: "en-US",
    append_to_response: "movie_credits",
  });
};

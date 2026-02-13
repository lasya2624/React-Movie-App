import Search from "./Search.jsx";
import Spinner from "./Spinner.jsx";
import { useState,useEffect} from "react";
import MovieCard from "./MovieCard.jsx";
import {useDebounce} from "react-use";
import {UpdateSearchDate, getTrendingMovies} from "./appwrite.js";

// import { getTrendingMovies, updateSearchCount } from './appwrite.js'

const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_TOKEN;
const API_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${API_KEY}`
    }
}


function App() {
    const [search, setSearch] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const [movieList, setMovieList] = useState([]);
    const [DebouncedSearch, setDebouncedSearch] = useState('');
    const [TrendingMovies, setTrendingMovies] = useState([]);

    // const [trendingMovies, setTrendingMovies] = useState([]);
    useDebounce(()=>{setDebouncedSearch(search)},500,[search])
    // debouncing is used to help to not search the movie for each letter in the search prevents multiple API calls reducing your no.of fetches
    const fetchMovies = async(query = '')=> {
        setLoading(true);
        setErrorMsg('');
        try {
            const endpoint = query
                ? `${BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
                :`${BASE_URL}/discover/movie?sort_by=popularity.desc`;

            const response = await fetch(endpoint, API_OPTIONS);

            if (!response.ok) {
                throw new Error("failed in fetching movie list");
            }

            const data = await response.json();

            if(data.Response === 'False') {
                setErrorMsg(data.Error || 'Failed to fetch movies');
                setMovieList([]);
                return;
            }
            // console.log(data);
            setMovieList(data.results || []); //assign data to movies state


            if(query && data.results.length > 0){
                await UpdateSearchDate(query, data.results[0]);
            }

        } catch (error){
            setErrorMsg(error.message); //set errorMsg
            // console.log(error.message);
        } finally {
           setLoading(false);
        }
    }

    const loadTrendingMovies = async () => {
        try {
            const movies = await getTrendingMovies();

            setTrendingMovies(movies);
        } catch (error) {
            console.error(`Error fetching trending movies: ${error}`);
        }
    }

    useEffect(()=>{
        (async()=>{
            fetchMovies(DebouncedSearch);
        })();
    },[DebouncedSearch]);

    useEffect(() => {
        loadTrendingMovies();
    }, []);


    return (
        <main>
            <div className="pattern"/>

            <div className="wrapper">
                <header>
                    <img src= "./hero.png" alt = "hero-image"/>
                    <h2 style={{marginLeft: "250px",alignContent :"center", display:"inline-block", justifyContent:"center"}}>Find Your <span className="text-gradient "> Movies </span> here and Go Ahead to Watch! </h2>

                    <Search search = {search} setSearch={setSearch}/>
                </header>

                <section className="all-movies">
                    <h2 className="mt-[40px]"> All Movies </h2>
                    {loading? (
                       <Spinner/>
                    ) : (errorMsg? (
                        <p className="text-red-500">{errorMsg}</p>
                        ) : (
                            <li>
                                <ul>
                                    {movieList.map(movie => <MovieCard key={movie.id} movie = {movie}/>)}
                                </ul>
                            </li>
                    ))}
                </section>
                <h5 className="text-white"> {search}</h5>
            </div>
        </main>
    )
}
export default App;


// uses npm run dev to run and to install dependency npm i react-use
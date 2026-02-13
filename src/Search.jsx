import React from 'react'
const  Search = ({search, setSearch}) => {
    return(
        <div className="search">
            <img src="search.png" alt="searchIcon"/>
            {/*//style={{  }}*/}
            <input type="text"
                   placeholder="Search for a movie"
                   onChange={(event) => setSearch(event.target.value)}
                   value={search}/>
        </div>
)
}
export default Search;
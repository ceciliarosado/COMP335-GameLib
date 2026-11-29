

// imports React so this file can use JSX
// useState lets the component remmeber a value and update page when the value changes
import React, { useState } from 'react';

// defines the App component, which describes the page's content
function App() {
	// stores the text entered in the search field in an empty string
	const [searchText, setSearchText] = useState('');
	// stores the term the user submitted in an empty string
	const [submittedSearch, setSubmittedSearch] = useState('');
	// atores the games returned by IGDB in an empty array
	const [games, setGames] = useState([]);
	// tracks whether games are currently loading
	const [loading, setLoading] = useState(false);
	//runs when the user clicks the search button
	function handleSearch() {
	    //save the current search text as the submitted search
	    setSubmittedSearch(searchText);
	}
	// Function that searches for games using the backend
	async function handleSearch() {

    		// Make sure the search box isn't empty
    		if (searchText.trim() === '') {
        		return;
    		}

    		// update the submitted search term
    		setSubmittedSearch(searchText);

    		// indicate that a search is happening
    		setLoading(true);

    		try {
        		//send a request to the backend with the search term
        		const response = await fetch(
            	`http://localhost:3001/api/games?search=${encodeURIComponent(searchText)}`
        	);

        		// convert the response into JavaScript data
        		const data = await response.json();

        		// store the returned games in React state
        		setGames(data);

    		} 
		catch (error) {
        	// display an error if the request fails
        	console.error('Error searching for games:', error);

    		} 
		finally {
        		// stop the loading indicator whether the search works or fails
        		setLoading(false);
    		}
	}
    // returns the JSX that React will display
    return (
        <div>
            {/* the header contains the site title and subtitle */}
            <header>
                <h1>GameLiB</h1>
                <p>your personal game collection</p>
            </header>

            {/* the navigation bar contains links to different sections/pages */}
            <nav>
                <a href="/">Home</a>
                <a href="/playing">Playing</a>
                <a href="/want-to-play">Want to Play</a>
                <a href="/completed">Completed</a>
            </nav>

            {/* the main element contains the central page content */}
            <main>
               
                <h2>welcome to your game collection!</h2>
                <p>
                    keep track of the games you are playing, want to play,
                    and have completed.
                </p>

                {/* a section for searching for games */}
                  <section>
                      <h2>find a game</h2>
                  
                      {/* search input */}
                      <input
                          type="text"
                          placeholder="search for a game..."
                          value={searchText}
                          onChange={(event) => setSearchText(event.target.value)}
                      />
                  
                      {/* button that starts the game search */}
                      <button onClick={handleSearch}>Search</button>
                  
                      {/* display the search term entered by user (only if submitted search is not ' ')*/}
                      {submittedSearch && <p>You searched for: {submittedSearch}</p>}
                  
                      {/* display a message while games are loading */}
                      {loading && <p>Searching games...</p>}
                  
                      {/* display the games returned by igdb */}
                      <div>
                      	{/*.map processes every item in the arrat */}
                          {games.map((game) => (
                              // create a separate element for each game
                              //each game gets its unique key based on its IGDB id
                              <div key={game.id}> 
                                  {/* display the game's name */}
                                  <h3>{game.name}</h3>
                              </div>
                          ))}
                      </div>
                </section>
            </main>
        </div>
    );
}

// makes app available for other files to import
export default App;



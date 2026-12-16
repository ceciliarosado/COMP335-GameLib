

// imports React so this file can use JSX
// useState lets the component remmeber a value and update page when the value changes
import React, { useState, useEffect } from 'react';
import GameInfo from './GameInfo';

const BACKEND = window.location.hostname === 'localhost' ? 'http://localhost:3001' : 'https://comp335-gamelib.onrender.com';
// defines the App component, which describes the page's content
function App() {
    // stores the text entered in the search field in an empty string
    const [searchText, setSearchText] = useState('');
    // stores the term the user submitted in an empty string
    const [submittedSearch, setSubmittedSearch] = useState('');
    // atores the games returned by IGDB in an empty array
    const [games, setGames] = useState([]);

    
    // reads the error/success message from the backend
    const params = new URLSearchParams(window.location.search);
    // show the page according to the /(page name)
    const currentPage = window.location.pathname;

    // get the game id from the url
    const gameId = currentPage.substring(1);
    
    // check whether the url contains only digits
    const isGamePage = /^\d+$/.test(gameId);

    const pageStatuses = { 
        '/playing' : 'playing',
        '/want-to-play' : 'want_to_play',
        '/completed' : 'completed'
    };

    const currentStatus = pageStatuses[currentPage];

    const pageTitles = {
        '/playing' : 'Playing',
        '/want-to-play' : 'Want to Play',
        '/completed': 'Completed'
    };
    // stores error message
    const loginError = params.get('err');
    // stores sucess message
    const loginMessage = params.get('msg');
    // stores username of who logged in
    const accountMessage = params.get('created');
    const [user, setUser] = useState(null);  
    // when loading the page asks the backend who is logged in (Written with assistance of Claude -FZD)
    useEffect(() => {
        fetch(`${BACKEND}/whoami`, { credentials: 'include'})
        .then((response) => response.json())
        .then((data) => {
            if (data.loggedIn) {
                setUser(data.username);
            }
        })
        .catch((error) => console.error('Error with login check:', error));
    }, []);
    // tracks whether games are currently loading
    const [loading, setLoading] = useState(false);

	const [commentData, setCommentData] = React.useState({ gameid: '', username: '', published: '', comment: ''});
	const [comment, setComment] = React.useState({}); // initialize it as an empty object
	

	async function addComment() {
		commentData["gameid"] = gameId;
		commentData["username"] = user;
		commentData["published"] = new Date().toLocaleDateString('en-CA');
		
		console.log(commentData);
		
		if (isGamePage) {
			const response = await fetch(
				`${BACKEND}/api/comments`,
				{
					method: 'POST',
					headers: {'Content-Type': 'application/json;charset=UTF-8',},
					body: JSON.stringify(commentData),
				}
			);
		}	
	}

	const handleCommentChange = ({ target: { name, value } }) => {
	  setCommentData((prev) => ({ ...prev, [name]: value }));
	};

	const [gameComments, setGameComments] = useState([]);
	
    async function getComments() {
    	if(isGamePage) {
    		console.log(gameId);
    		const response = await fetch(
                `${BACKEND}/api/comments/${encodeURIComponent(gameId)}`
            );
            
			const data = await response.json();
            setGameComments(data);
				
			// return;
    	}
    }
    // Function that searches for games, async because it waits for backend response with await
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
                `${BACKEND}/api/games?search=${encodeURIComponent(searchText)}`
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
    const [libraryGames, setLibraryGames] = useState([]);

    useEffect(() => {
        if (currentStatus){
            fetch(`${BACKEND}/api/library?status=${currentStatus}`, { credentials: 'include'})
            .then((response) => response.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    setLibraryGames(data);
                }
            })
            .catch((error) => console.error('Error loading games currently playing:', error));
        }
    }, []);

    // reloads page to display the games played after adding
    useEffect(() => {
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                window.location.reload();
            }
        });
    }, []);

    const [libraryMessage, setlibraryMessage] = useState('');

    async function addToLibrary(game, status){
        try {
            const response = await fetch(`${BACKEND}/api/library`, {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ igdb_id: game.id, name: game.name, status: status, cover_image_id: game.cover ? game.cover.image_id : null })
            });

            const data = await response.json();

            setlibraryMessage(data.msg || data.error);
        }
        catch (error) {
            console.error('Error adding game:', error);
        }
    };

    async function removeFromLibrary(igdbId){
        try {
            const response = await fetch(`${BACKEND}/api/library/${igdbId}`,{
                method: 'DELETE',
                credentials: 'include'
            });

            if (response.ok) {
                setLibraryGames(libraryGames.filter((game) => game.igdb_id !== igdbId));
            }
        }
        catch (error){
            console.error('Error removing game:', error);
        }

    };
	let gameContent; //stores the search results or selected games details


	if (isGamePage) {
		getComments();
	}
	
    // returns the JSX that React will display
    return (
        <div>
            {/* the header contains the site title and subtitle */}
            <header>
                <h1>GameLiB</h1>
                <p>your personal game collection</p>
                {/* small log out button in the top right corner (only shows when logged in) */}
                {user && (
                    <form
                        method="get"
                        action={`${BACKEND}/logout`}
                        style={{ position: 'absolute', top: '10px', right: '10px' }}
                        >
                        <button type="submit" style={{ fontSize: '12px', padding: '4px 8px' }}>
                            Log Out
                        </button>
                    </form>
                )}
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

                {/* a section for login */}
                {!user && (
                    <section>
                        <h2>Login</h2>

                        {/* display the error message from the backend (if there is one) */}
                        {loginError && <p style={{ color: 'red' }}>{loginError}</p>}

                        {/* display the message after an account is created (if there is one) */}
                        {accountMessage && <p>{accountMessage}</p>}

                        {/* display the success message from the backend (if there is one) */}
                        {loginMessage && <p>{loginMessage}</p>}

                        {/* login form that sends the username and password to the backend */}
                        <form method="post" action={`${BACKEND}/login`}>
                            {/* username input */}
                            <input type="text" name="username" placeholder="username" />

                            {/* password input */}
                            <input type="password" name="password" placeholder="password" />

                            {/* button that submits the login form */}
                            <button type="submit">Login</button>
                        </form>
                        {/* form that creates a new account with the backend */}
                        <h2>create account</h2>
                        <form method="post" action={`${BACKEND}/register`}>
                            {/* new username input */}
                            <input type="text" name="username" placeholder="new username" required />

                            {/* new password input */}
                            <input type="password" name="password" placeholder="new password" required />

                            {/* button that submits the create account form */}
                            <button type="submit">Create Account</button>
                        </form>
                    </section>
                )}
                
                {/* a section for searching for games , checks that the user is on the home page*/}
                {user && currentPage === '/' && (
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

                        {/* display the message after a game is added to the library */}
                        {/* {libraryMessage && <p>{libraryMessage}</p>} */}

                        {/* display the games returned by igdb in a grid format */}
                        <div className = "game-grid">
                            {/*.map processes every item in the arrat */}
                            {games.map((game) => (
                                // create a separate element for each game
                                //each game gets its unique key based on its IGDB id
                               <div className = "game-card" key={game.id} >
                               		{/*display the games name as a clickable link that will bring them to a url containing IGDBs game id*/}
                           			<h3 className = "game-title">
                                    	<a href={'/' + game.id}>{game.name}</a>
                                    </h3>
                                    {/* display the game's cover (only if IGDB has one) */}
                                    {game.cover && (
                                        <img
                                            src={`https://images.igdb.com/igdb/image/upload/t_cover_small/${game.cover.image_id}.jpg`}
                                            alt={game.name}
                                        />
                                    )}
                            
                                </div>
                            ))}
                        </div>
                    </section>
                )}
              {/*this sections displays game's information */}
              {user && isGamePage && (


				  
              	  <>
                  <section>
                      {libraryMessage && <p>{libraryMessage}</p>}

                      <GameInfo
                          gameId={gameId}
                          BACKEND={BACKEND}
                          addToLibrary={addToLibrary}
                      />
                      
                      
                  </section>
                  
                  
				  <section>
				  	<div className = "game-details">
				  		<span display="block">
					  	<input width="100%" type="text" name="comment" value={commentData.comment} onChange={handleCommentChange} placeholder="type comment here" required/>
						</span>
	                  	<button type="submit" onClick={() => addComment()}>Add Comment</button>
					</div> 
					<div>
					
					{gameComments.length > 0 && (
						gameComments.map((c) => (
						<div key={c.id} className = "game-details">
							<h2>{c.username}</h2>
							<h4>{c.published}</h4>
							<p>{c.content}</p>
						</div>
						))
					)}
					</div>
				  </section>

				  
				  </>

                  
              )}
                {/* a section that lists the games in the user's playing list */}
                {user && currentStatus && (
                    <section>
                        <h2>{pageTitles[currentPage]}</h2>

                        {/* display a message if the playing list is empty */}
                        {libraryGames.length === 0 && <p>You have no games in your {pageTitles[currentPage]} list yet.</p>}

                        {/* display the playing list as a grid of game cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                            {libraryGames.map((game) => (
                                // each game gets its own card, with a unique key based on its IGDB id
                                <div key={game.igdb_id} style={{ textAlign: 'center' }}>
                                    {/* display the game's name */}
                                    <h3>{game.name}</h3>
                                    {/* display the game's full cover art (only if one was saved) */}
                                    {game.cover_image_id && (
                                        <img
                                            src={`https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover_image_id}.jpg`}
                                            alt={game.name}
                                            style={{ width: '100%' }}
                                        />
                                    )}
                                    {/* display the date the game was added to the list */}
                                    <p>Added: {new Date(game.added_at).toLocaleDateString()}</p>
                                    {/* button that removes this game from the playing list */}
                                    <button onClick={() => removeFromLibrary(game.igdb_id)}>Remove from List</button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

            </main>
        </div>
    );
}

// makes app available for other files to import
export default App;



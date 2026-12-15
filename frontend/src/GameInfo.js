import React, { useState, useEffect } from 'react';



function GameInfo({ gameId, BACKEND, addToLibrary }) {

    // stores the information about the game
    const [game, setGame] = useState(null);
    // stores an error message if the game cant be loaded
    const [error, setError] = useState('');

    async function getGameInfo() {

    
        try {
            // send a request to the backend using the game's id
            const response = await fetch(`${BACKEND}/api/games/${gameId}`);


            // check if the request was successful
            if (!response.ok) {
                setError('Could not load game');
                return;
            }

            // convert response into javascript data
            const data = await response.json();

            // store the game's information
            setGame(data);
        }
        catch (error) {
            console.error('Error loading game:', error);
            setError('Could not load game');
        }
    }

    // call getGameInfo when the component loads or the game id changes
    useEffect(() => {
        getGameInfo();
    }, [gameId]);

    // display an error if the request failed
    if (error) {
        return <p>{error}</p>;
    }

    // wait until the game information has been retrieved
    if (game === null) {
        return <p>Loading game...</p>;
    }

    return (
        <section className = "game-details">

            <div className = "game-info-layout">

                {/* display the game's cover */}
                {game.cover && (
                    <img
                        className = "game-info-cover"
                        src={`https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`}
                        alt={game.name}
                    />
                )}

                <div className = "game-info-text">

                    {/* display the game's name */}
                    <h2>{game.name}</h2>

                    {/* shows games release date */}
                    {game.first_release_date && (
                        <p>Release Date: {new Date(game.first_release_date * 1000).toLocaleDateString()}</p>
                    )}

                    {/* shows game description */}
                    <h3>Description</h3>
                    <p>{game.summary}</p>

                    {/* buttons for adding games to the library */}
                    <div className = "game-info-buttons">
                        <button onClick={() => addToLibrary(game, 'playing')}>Add to Playing</button>
                        <button onClick={() => addToLibrary(game, 'want_to_play')}>Add to Want to Play</button>
                        <button onClick={() => addToLibrary(game, 'completed')}>Add to Completed</button>
                    </div>

                </div>

            </div>

            {/* link that returns to the homepage */}
            <a href="/">Back to Home Page</a>

        </section>
    );
}

export default GameInfo;

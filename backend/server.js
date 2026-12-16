// loads environment variables 
require('dotenv').config();

// imports Express to create the backend server
const express = require('express');

// imports cors so the frontend can make requests to this backend
const cors = require('cors');

// creates the Express application
const app = express();

//imports bcrpytjs to check hashed passwords when logging in
const bcrypt = require('bcryptjs');

// creates the Express session so the server remembers a users log-ins between redirects
const session = require('express-session');

// imports passport to handle authentication
const passport = require('passport');

// imports the LocalStrategy to check credentials at login
const LocalStrategy = require('passport-local').Strategy;

// test connection to postgreSQL database
const client = require('./db');
app.use(express.urlencoded({ extended: false }));

// allows requests from the frontend during development
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true })) // line Written by Claue Code -FZD

// allows the server to read JSON request bodies
app.use(express.json());

// true when running on Render, false when running locally
const isProduction = process.env.NODE_ENV === 'production';

// Render runs the backend behind a proxy, which secure cookies need to know about
app.set('trust proxy', 1);

app.use(session({
    secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
    // on Render: cookie only sent over https, and allowed between the frontend and backend sites
    cookie: { secure: isProduction, sameSite: isProduction ? 'none' : 'lax' }
}));

app.use(passport.authenticate('session'));
passport.use(new LocalStrategy(function(username, password, done){
    client.query('SELECT id, username, password FROM users where username=$1', [username], function(err, result){
        if (err){
            console.log("unable to query SELECT")
            return done(err);
        }

        if (result.rows.length === 0) {
            console.log('User does not exist');
            return done(null,false);
        }

        if (!bcrypt.compareSync(password, result.rows[0].password)){
            console.log("Incorrect password");
            return done(null, false);
        }

        console.log("Successful login", result.rows[0].username);
        return done(null, result.rows[0]);

    })
}));

passport.serializeUser(function(user, done) {
    done(null, user.id);
});

passport.deserializeUser(function(id, done){
    client.query('SELECT id, username FROM users where id=$1', [id], function(err, result){
        if (err) {
            return done(err);
        }
        done(null, result.rows[0]);
    })
});

// Get an access token from Twitch
async function getAccessToken() {
    // Send a POST request to Twitch's OAuth endpoint
    const response = await fetch('https://id.twitch.tv/oauth2/token', {
        method: 'POST',

        // Tell Twitch that the request body is form data
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },

        // send the credentials stored in backend/.env
        body: new URLSearchParams({
            client_id: process.env.client_id,
            client_secret: process.env.client_secret,
            grant_type: 'client_credentials'
        })
    });

    // stop if Twitch did not accept the request
    if (!response.ok) {
        throw new Error('could not get Twitch access token');
    }

    // convert Twitch's JSON response into a javascript object
    return response.json();
}
// a route to check that the backend is running
app.get('/', (req, res) => {
    res.send('GameLiB backend is running');
});




// search IGDB for games using the search term from the url
app.get('/api/games', async (req, res) => {
    try {
        //get the search text from a URL like /api/games?search=minecraft
        const searchText = req.query.search;

        //make sure the user provided something to search for
        if (!searchText) {
            return res.status(400).json({ error: 'please provide a search term' });
        }

        //get a Twitch access token
        const tokenData = await getAccessToken();

        //send a search request to IGDB
        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.client_id,
                'Authorization': `Bearer ${tokenData.access_token}`,
                'Content-Type': 'text/plain'
            },
            // ask IGDB for matching game names and release dates
            body: `search "${searchText}"; fields name, first_release_date, cover.image_id; limit 30;`
        });

        // check whether IGDB accepted the request
        if (!response.ok) {
            throw new Error('IGDB search failed');
        }

        // convert IGDB's response to javascript data
        const games = await response.json();

        // Send the game results to the frontend
        res.json(games);
        
    } catch (error) {
        // show details in the backend terminal for debugging
        console.error(error.message);

        // send error to the browser
        res.status(500).json({ error: 'could not search IGDB' });
    }
});


// sets the port the backend will use
const PORT = process.env.PORT || 3001;

// address of React frontend which redirects user back after login
const FRONTEND = process.env.FRONTEND_URL;

// created the account and stores the username and password in the Postgres database
app.post('/register', function(req, res, next) {
    const username = req.body.username;
    const password = req.body.password;
    // checks to see if password and username were left blank redirects if blank
    if (!username || !password) {
        return res.redirect(FRONTEND + '/?err='+"Cannot leave username or password empty");
    }
    // check to see if username entered is already being used in database
    client.query('SELECT username FROM users where username=$1', [username], function(err, result){
        if (err){
            console.log("unable to query SELECT");
            return next(err);
        }

        if (result.rows.length > 0) {
            return res.redirect(FRONTEND + '/?err=' + "Username is already in use, try again");
        }
        // hashes the password using bcrypt
        const hashedPassword = bcrypt.hashSync(password, 10);

        // sucessfully adds the username and password to databse for login
        client.query('INSERT INTO users (username, password) VALUES ($1, $2)', [username, hashedPassword], function(err,result){
            if (err) {
                console.log("unable to query INSERT");
                return next(err);
            }
            console.log("Account Created", username);
            return res.redirect(FRONTEND + '/?created=' + 'Account was succesfully created!');
        })
    })
})

//Redirects to login and checks the database for username and password
app.post('/login', passport.authenticate('local', {
    // username or password is wrong, send user back to the login
    failureRedirect: FRONTEND + '/?err=' + 'Incorrect username or password'// line from Claude Code - FZD
}), function(req, res, next) {
    // login worked and passport saved the user in the session
    console.log("Logged in as", req.user.username);
    return res.redirect(FRONTEND + '/?msg=' + 'Login successful');
});

app.get('/whoami', function(req,res) {
    if (req.user) {
        return res.json({ loggedIn: true, username: req.user.username });// line written by Claude Code- FZD
    }
    return res.json({ loggedIn: false });
});

app.get('/logout', function(req, res, next){
    req.logout(function(err) {
        if (err){
            return next(err);
        }
        return res.redirect(FRONTEND + '/');
    });
});

// adds a game to the user's library with a status (playing, want_to_play, or completed)
app.post('/api/library', function(req, res, next) {
    // stop if nobody is logged in
    if (!req.user) {
        return res.status(401).json({ error: 'You must be logged in' });
    }

    const igdbId = req.body.igdb_id;
    const name = req.body.name;
    const status = req.body.status;
    const coverImageId = req.body.cover_image_id;

    // stop if the status is not one of the three lists
    if (!['playing', 'want_to_play', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    // saves the game in the games table (query written by Cluade)-FZD
    client.query('INSERT INTO games (igdb_id, name, cover_image_id) VALUES ($1, $2, $3) ON CONFLICT (igdb_id) DO UPDATE SET cover_image_id = EXCLUDED.cover_image_id', [igdbId, name, coverImageId], function(err, result){ 
        if (err) {
            console.log("unable to query INSERT games");
            return next(err);
        }

        // adds the game to this user's library, or moves it to the new list if it's already there (query written using Claude)- FZD
        client.query('INSERT INTO user_games (user_id, igdb_id, status) VALUES ($1, $2, $3) ON CONFLICT (user_id, igdb_id) DO UPDATE SET status = EXCLUDED.status', [req.user.id, igdbId, status], function(err, result){
            if (err) {
                console.log("unable to query INSERT user_games");
                return next(err);
            }
            console.log("Added", name, "to", status, "for", req.user.username);
            return res.json({ msg: name + ' added to your library' });
        })
    })
});

// returns the logged-in user's games for one list
app.get('/api/library', function(req, res, next) {
    // stop if nobody is logged in
    if (!req.user) {
        return res.status(401).json({ error: 'Login before trying again' });
    }

    const status = req.query.status;

    // gets this user's games with that status (Query written by Claude-FZD)
    client.query('SELECT g.igdb_id, g.name, g.cover_image_id, ug.status, ug.rating, ug.added_at FROM user_games ug JOIN games g ON g.igdb_id = ug.igdb_id WHERE ug.user_id = $1 AND ug.status = $2 ORDER BY ug.added_at DESC', [req.user.id, status], function(err, result){
        if (err) {
            console.log("unable to query SELECT library");
            return next(err);
        }
        return res.json(result.rows);
    })
});

app.delete('/api/library/:igdbId', function(req, res, next){
    if (!req.user) {
        return res.status(401).json({error: 'Login before trying again'});
    }

    const igdbId = req.params.igdbId;

    client.query('DELETE FROM user_games WHERE user_id = $1 AND igdb_id = $2', [req.user.id, igdbId], function (err, result){
        if (err) {
            console.log('unable to query DELETE');
            return next(err);
        }
        
        if (result.rowCount == 0){
            return res.stats(401).json({ error: 'Game not found in your library' });
        }

        console.log("Removed", igdbId, "For", req.user.username);
        return res.json({ msg: 'Game removed from your library'});
    })
});


// get information about a specific game using its IGDB id
app.get('/api/games/:id', async (req, res) => {
    try {
        // get the game id from the url
        const gameId = req.params.id;

        // make sure the game id contains only numbers
        if (!/^\d+$/.test(gameId)) {
            return res.status(400).json({ error: 'Invalid game id' });
        }

        // get the twitch access token
        const tokenData = await getAccessToken();

        // request the game's information from IGDB
        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.client_id,
                'Authorization': `Bearer ${tokenData.access_token}`,
                'Content-Type': 'text/plain'
            },
            body: `fields id, name, cover.image_id, first_release_date, summary; where id = ${gameId};`
        });

        // check if the request was successful
        if (!response.ok) {
            throw new Error('IGDB request failed');
        }

        // convert the response into javascript data
        const data = await response.json();
        

        // check if the game exists
        if (data.length === 0) {
            return res.status(404).json({ error: 'Game not found' });
        }

        // send the game's information to the frontend
        res.json(data[0]);
    }
    catch (error) {
        console.error('Error retrieving game:', error);
        res.status(500).json({ error: 'Could not retrieve game' });
    }
});

// gets the comments for the specified game
app.get("/api/comments/:id", function (req, res) {
	try {
		const gameId = req.params.id;
		
		if (!/^\d+$/.test(gameId)) {
			console.log("Invalid id");
			console.log(gameId);
		    return res.status(400).json({ error: 'Invalid game id' });
		} else {
			
			client.query(`SELECT game_id, username, published, content FROM comment WHERE game_id = $1`, [gameId], function(err, results) {
				if (err) {
					console.log("ERROR: ");
					console.log(err);
					next(err);
					return res.status(500).json({ error: 'Couldnt select from comments database' });
				}	
				
				if(results.rowCount > 0) {
					
					res.json(results.rows);
				} else {
					console.log("ERROR: no results found");
					
					res.status(500).json({ error: `Couldnt find any comments for the ${gameId}` });
				}
			});
		}
	
	} catch (error) {
        console.error('Error retrieving game:', error);
        res.status(500).json({ error: 'Could not retrieve comments' });
    }
	
});


app.post("/api/comments", function(req, res) {
	try {
		const username = req.body.username;
		const gameId = req.body.gameid;
		const published = req.body.published;
		const comment = req.body.comment;

		console.log(username);
		console.log(gameId);
		console.log(published);
		console.log(comment);


		client.query(`INSERT into comment(game_id,username,published,content) values($1,$2,$3,$4)`, [gameId, username, published,comment], function(err, result) {
			if (err) {
				console.log("couldnt insert into comment");
				next(err);
				return res.status(500).json({ error: 'upload comment' });
			} else {
				console.log("successfully created ");
				res.json({});
			}
		});
		
	} catch (error) {
        console.error('Error creating comment:', error);
        res.status(500).json({ error: 'Could not retrieve comments' });
    }
});

// starts the backend server
app.listen(PORT, () => {
    console.log(`Backend is running on http://localhost:${PORT}`);
});


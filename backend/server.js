// loads environment variables 
require('dotenv').config();

// imports Express to create the backend server
const express = require('express');

// imports cors so the frontend can make requests to this backend
const cors = require('cors');

// creates the Express application
const app = express();

//imports bjcrpytjs to check hashed passwords when logging in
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
app.use(cors());

// allows the server to read JSON request bodies
app.use(express.json());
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
            body: `search "${searchText}"; fields name, first_release_date; limit 10;`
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
const PORT = 3001;

// address of React frontend which redirects user back after login
const FRONTEND = process.env.FRONTEND_URL;

//Redirects to login and checks the database for Username and Password
app.post('/login', function(req, res, next) {
  const username = req.body.username;
  const password = req.body.password;
  client.query('SELECT password FROM users where username=$1', [username], function(err, result){
    if (err) {
      console.log("unable to query SELECT");
      return next(err);
    }
    // runs a query that checks datahase for any matching rows
    if (result.rows.length === 0) {
      return res.redirect(FRONTEND + '/?err=' + 'User does not exist');
    }
    // Checks for password in database for a matching value
    if (!bcrypt.compareSync(password, result.rows[0].password)) {
      return res.redirect(FRONTEND + '/?err=' + 'Incorrect password');
    }
    console.log("Successful login", username);
    return res.redirect(FRONTEND + '/?msg=' + 'Login successful');
  })
})

// starts the backend server
app.listen(PORT, () => {
    console.log(`Backend is running on http://localhost:${PORT}`);
});


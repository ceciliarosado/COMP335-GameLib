# GameLiB

url: https://comp335-gamelib-frontend.onrender.com/


GameLiB is a personal game library web application. Users can search for video games using the IGDB API and organize games into their personal libraries.
API link: https://api-docs.igdb.com/#getting-started

## Current progress
Cecilia:
- initial project setup with the help of chatGPT
- connected to api IGDB with the help of API documentation
- basic styling with the help of chatGPT
- frontend game search and backend game search
- Created a function to retrieve a twitch access token with the help of the APIs documentation
- Made game titles clickable to link to individual game information pages
- created a backend endpoint to retrieve individual game information using IGDB IDs
- created the GameInfo.js component to display game covers, release dates, and descriptions.
- used the current URL to determine which page to display 
- integrated the existing playing, want to Play, and completed functionality into individual game pages.

Felipe:
- created the PostgreSQL tables (users, games, and user_games) locally and on Render with the help of Claude
- created the create account function, which checks for duplicate usernames and saves passwords hashed with bcrypt
- set up login with Passport.js and express-session with the help of Claude
- created the whoami and logout routes so users stay logged in until they log out, with the help of Claude
- added a log out button that only shows when a user is logged in
- hid the login and create account forms after logging in and showed the game search instead
- created the backend endpoints to add, move, and remove games in a user's library with the help of Claude
- added Add to Playing, Add to Want to Play, and Add to Completed buttons to the search results
- displayed game cover images in the search results using the IGDB API with the help of Claude
- built the Playing, Want to Play, and Completed pages as one reusable section that changes based on the page, with the help of Claude
- displayed each list as a grid of cards showing the game's name, cover art, and date added
- added a Remove from List button, and an Add to Completed button on the Playing page
- deployed the backend, frontend, and PostgreSQL database on Render with the help of Claude
- fixed deployment issues on Render (environment variables, session cookies, page routing, and the production build) with the help of Claude
- debugged and fixed errors in the login, register, and library routes with the help of Claude

Luke:
- created comment tables on postgres
- created comment input on games page where it finds comments created with a gameid in the comment table
- created backend handling of comment insertions and selections for the frontend
- ennumerate comments from database and display them as boxes on the individual game pages
  
  
  
## Technologies Used

- JavaScript
- React
- JSX
- Node.js
- Express
- Webpack
- Babel 7
- IGDB API
- Twitch OAuth authentication

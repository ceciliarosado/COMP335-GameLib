# Game Library
## Cecilia Rosado, Luke Niemiec, Felipe-Ziyad Desouza 

GameLibrary is a personal video game library website that allows users to search for video games and view information about them. The project uses the IGDB API to retrieve game information. 

API: https://api-docs.igdb.com/#endpoints

The website currently allows users to search for games and view their title and cover artwork.The goal is to allow users to create their own accounts and build personal collections of games. 

## Current Features

Cecilia:

- Search for video games by name.
- Get game information using the IGDB API
- view game titles and cover artwork.
- Display search results in a grid layout.
- React frontend connected to a Node.js/Express backend.

## Technologies Used

### Frontend
- React
- JavaScript (JSX)
- CSS
- Vite

### Backend
- Node.js
- Express.js
- JavaScript
- IGDB API
- Twitch Authentication API

### Planned Technologies
- PostgreSQL for database storage
- User authentication and account management

## Project Structure

to do

## How to get started

### 1. Clone the Repository
git clone <repository-url>

cd game-lib


### 2. Set Up the Backend

cd backend

npm install

Create a .env file in the backend directory and add your Twitch API credentials:

TWITCH_CLIENT_ID=your_client_id

TWITCH_CLIENT_SECRET=your_client_secret

These credentials are used to authenticate with Twitch and access the IGDB API.

Start the backend server:

npm run dev

The backend runs at:
http://localhost:3000

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:
cd game-lib/frontend

Install the frontend dependencies:
npm install

Start the Vite development server:
npm run dev

The frontend runs at:
http://localhost:5173

Open this address in your browser to use GameLibrary.

## Future Features

Planned features:

- User registration and login
- Personal game collections
- User should be able to add and remove games from a user's collection
- Playing, want to play, completed games pages
- PostgreSQL database integration
- Better website styling and user interface
- Deployment using Render

## Important

- Both the frontend and backend development servers must be running to use the application locally.
- the .env file should be included in .gitignore.


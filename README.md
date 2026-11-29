# GameLiB

GameLiB is a personal game library web application. Users can search for video games using the IGDB API and organize games into their personal libraries.
API link: https://api-docs.igdb.com/#getting-started

## Current progress
Cecilia:
- initial project setup
- connected to api IGDB
- basic styling
- frontend game search and backend game search
- Created a function to retrieve a twitch access token


## Next steps
  -get cover image information from IGDB and display it with game names.
  
  -set up postgreSQL database to store users,games, ratings, and library info
  
  -create user accounts
  
  -let users add to their playing, want to play and completed list
  
  -make pages for playing, want to play and completed
  
  -add user ratings
  
  -improve styling
  
  
  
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

## Requirements

Before setting up the project, install:

1. **Node.js and npm** – [Download Node.js](https://nodejs.org/)
2. **Git** – [Download Git](https://git-scm.com/)
3. A code editor such as VS Code.

Node.js 18 or newer is recommended because the backend uses the built-in `fetch` function.

## 1. Clone the Repository

Open a terminal and run:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd COMP335-GameLib
```

## 2. Install Dependencies

The frontend and backend have separate `package.json` files. Dependencies must be installed separately.

### Backend Dependencies

The backend uses Node.js and Express.

Navigate into the backend folder:

```bash
cd backend
npm install
```

Main backend packages:

- **Express:** Creates the backend server and API routes.
- **CORS:** Allows the frontend and backend to communicate across different ports.
- **Dotenv:** Loads environment variables from the `.env` file.

### Frontend Dependencies

Navigate into the frontend folder:

```bash
cd ../frontend
npm install
```

The frontend uses React, Webpack, and Babel 7.

Main frontend packages:

- **React:** Builds the user interface.
- **React DOM:** Renders React components in the browser.
- **Webpack:** Bundles JavaScript and other frontend resources.
- **Webpack CLI:** Allows Webpack to be run from the terminal.
- **Webpack Dev Server:** Runs the local development server.
- **Babel 7:** Transforms modern JavaScript and JSX into browser-compatible JavaScript.
- **Babel Core:** The main Babel compiler.
- **Babel Preset Env:** Transforms modern JavaScript.
- **Babel Preset React:** Allows Babel to process React JSX.
- **Babel Loader:** Connects Babel to Webpack.

The project uses these Babel 7 packages:

- `@babel/core`
- `@babel/preset-env`
- `@babel/preset-react`
- `babel-loader`

No separate global installation of Webpack or Babel is required. These packages are installed through `npm install` using the dependencies listed in `frontend/package.json`.

## 3. Configure Twitch Authentication for IGDB

GameLiB uses the IGDB API to search for video games.

IGDB requires Twitch authentication. Each developer needs their own Twitch application credentials.

### Create a Twitch Developer Application

1. Go to the [Twitch Developer Console](https://dev.twitch.tv/console).
2. Sign in with a Twitch account.
3. Open the Applications section.
4. Register a new application.
5. Follow the instructions on to create the application. https://api-docs.igdb.com/#getting-started
6. Generate a Client Secret.
7. Keep your Client ID and Client Secret private.

You will need both values to connect to IGDB.

### Create Your Environment File

Inside the `backend` folder, create a file named:

```text
.env
```

Add the following:

```env
client_id=YOUR_TWITCH_CLIENT_ID
client_secret=YOUR_TWITCH_CLIENT_SECRET
```

Replace the placeholders with your own Twitch application credentials.

**IMPORTANT:**

- Never upload your `.env` file to GitHub.
- Never share your Client Secret publicly.
- Each person in the group should create their own `.env` file.
- Do not include quotation marks around the credential values.
- Restart the backend after changing your `.env` file.

The backend uses `dotenv` to load these environment variables.

## 4. Run the Application

You need to run the frontend and backend in two separate terminals.

### Terminal 1: Start the Backend

```bash
cd backend
npm start
```

The backend runs at:

```text
http://localhost:3001
```

### Terminal 2: Start the Frontend

```bash
cd frontend
npm start
```

The frontend runs at:

```text
http://localhost:3000
```

Open the frontend address in your browser:

[http://localhost:3000](http://localhost:3000)

## 5. Testing the IGDB API

You can test the backend game search directly in your browser:

```text
http://localhost:3001/api/games?search=mario
```

You should receive JSON data containing matching games from IGDB.

## Current Project Structure

```text
COMP335-GameLib/
|
|── backend/
|   __ .env
|   __ package.json
|   __ server.js
|
|── frontend/
|    ── package.json
|    ── package-lock.json
|    ── webpack.config.js
|    ── babel.config.js
|   
|    ── public/
│       __ index.html
│   
│    ── src/
│        __ index.js
│        __ App.js
│        __ style.css
│      
 ── .gitignore
 ── README.md
```

## Troubleshooting

**The frontend cannot connect to the backend**
- Make sure the backend server is running.
- Check that the backend is using port 3001.
- Check that the frontend is requesting the correct backend URL.

**IGDB authentication fails**
- Check that your `.env` file is inside the backend folder.
- Make sure your Client ID and Client Secret are correct.
- Make sure the environment variable names match the ones shown above.
- Restart the backend after changing `.env`.

**Dependencies are missing**
- Run `npm install` inside the frontend or backend directory, depending on which part has the issue.

**Webpack or Babel errors**
- Make sure you ran `npm install` inside the frontend directory.
- Check that `package.json` and `package-lock.json` are up to date.
- Make sure the Babel configuration file is present..

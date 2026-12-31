# Top Level Furniture website (React + Node + MongoDB)

    npm install      # first time only
    npm run build    # after changing the code
    npm start        # website on http://localhost:7172, admin on /admin
    npm run dev      # only for editing the code, same address (stop npm start first)

## Private settings
They live in `.env` (see `.env.example` for the names). Never share that file or put it on GitHub.
On hosting, enter the same names and values in the "environment variables" screen.

## First admin login
Open `/admin`, enter the SETUP_CODE from `.env`, and choose your email and password.
If you forget the password, press "Forgot password" there and use the same code.

## Hosting
The site needs hosting that runs Node.js 20.19 or newer. Uploading files to a plain `public_html` folder is not enough.
- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`
- In MongoDB Atlas, Network Access must allow the hosting server.

## Where things are
- `server/` API, login, email    `src/admin/` admin panel    `src/pages/` website pages
- `shared/defaults.js` starting text and products. After the first run, change these in the admin panel.

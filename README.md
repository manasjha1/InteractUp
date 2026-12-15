# InteractUp

InteractUp is a confidence and communication practice platform. It provides the Speaker Booth, Circle Match, Streak Arena, and a member dashboard.

## Frontend

```powershell
cd interactUp_frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Firebase Authentication handles email/password and Google sign-in, including email verification. The browser obtains a Firebase ID token and sends it to the Express API as a bearer token. Profile, Circle Match, and Speaker Booth practice data are stored in MySQL through that API. Profile images continue to use Firebase Storage.

For GitHub Pages deployment, add the Firebase web app configuration as repository Actions variables (or secrets) named `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`. These are public client configuration values; never add a Firebase service-account key to the frontend. The deployment workflow checks that the required values are present before building. Also enable Google as a sign-in provider and add the GitHub Pages hostname (for example, `manasjha1.github.io`) to Firebase Authentication's authorized domains.

Set `VITE_API_URL` to the backend API base URL. For local development it defaults to `http://localhost:5000/api/v1`.

## Backend and MySQL

```powershell
cd interactUp_backend
npm install
Copy-Item .env.example .env
# Set the MySQL connection and Firebase project values in .env.
npm run db:migrate
npm run dev
```

The backend uses Node.js, Express, Sequelize, and MySQL. Set `GOOGLE_APPLICATION_CREDENTIALS` for the backend process to a private Firebase service-account JSON file, or use Google Application Default Credentials in the deployment environment. Never put service-account credentials in the frontend or commit them.

The API checks Firebase ID-token signatures, expiration, project audience, and verified email status before accessing member records. It does not implement password, email-code, or session-cookie authentication. Backend migrations and the `SequelizeMeta` ledger manage the MySQL schema; do not use `sequelize.sync({ alter: true })`.

## Competition and event announcements

Run `npm run db:migrate` in `interactUp_backend` to add announcement details,
soft-skill focus, and action-link fields. Administrators manage posts at
`/admin/announcements`; signed-in members can browse published posts from the
navbar notification menu. Drafts remain private. All
announcement APIs require a signed-in account, and admin listing and write
endpoints additionally require a MySQL `users.role` of
`admin` or `super_admin`; grant that role through a trusted database operation.
Members see the event status (Active, Live, Ongoing, or closed); administrators
manage it separately from Draft/Published visibility.

The checked-in Firebase CLI config has no Hosting target. Firebase Storage rules remain in `interactUp_frontend/storage.rules` for member profile images.

# MySQL database

The API stores member profiles, Circle Match preferences, Speaker Booth practice sessions, and the other InteractUp application records in MySQL. Firebase Authentication owns account creation, email verification, and sign-in. Express only verifies Firebase ID tokens and uses the verified UID to associate API records with the signed-in member.

Apply pending migrations with `npm run db:migrate`. Roll back the latest migration with `npm run db:rollback`. The migration ledger is `SequelizeMeta`. Migrations are additive for the Firebase member data integration; old migration files remain unchanged. Do not use `sequelize.sync({ alter: true })` to evolve the schema.

## Local configuration

Set the MySQL connection values, `FIREBASE_PROJECT_ID`, and `FRONTEND_ORIGIN` in `interactUp_backend/.env`. The Firebase Admin SDK uses Application Default Credentials. Locally, set `GOOGLE_APPLICATION_CREDENTIALS` to a private service-account JSON file outside the repository. In deployment, use the platform's workload identity or secret manager.

The API currently exposes:

- `GET, PUT /api/v1/me` for a member's profile.
- `GET, PUT /api/v1/circle-match` for Circle Match preferences.
- `GET /api/v1/practice-sessions/summary` for practice totals.
- `POST /api/v1/practice-sessions` to record a completed Speaker Booth session.

All member data routes require `Authorization: Bearer <Firebase ID token>` and a verified Firebase email. The UID comes from the verified token, never from a client-supplied UID.

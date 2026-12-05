# Database foundation

## Relationships

- A user has one member profile.
- Users and events connect through event registrations. A composite unique index prevents duplicate registration rows for the same pair.
- A user can own certificates, submitted applications, refresh tokens, password reset tokens, email verification tokens, and audit records.
- Applications can reference both an applicant account and a reviewing administrator. These are separate foreign keys and aliases.
- Audit records can retain an action after the actor account is removed.
- Refresh tokens can point to the token that replaced them.

## Retention and deletion

Member profiles, registrations, certificates, and token records restrict user deletion. Events with registrations also restrict deletion. Certificates and audit history are retained; they are not cascade-deleted. Audit actors and application applicant/reviewer references become null if their user is removed. A replaced refresh-token reference becomes null when that replacement row is removed.

## Migrations

Apply pending migrations with `npm run db:migrate`. Roll back the latest migration with `npm run db:rollback`; this initial migration rollback drops the schema it created. For a compiled deployment, run `npm run build` first, then use `npm run db:migrate:prod` or `npm run db:rollback:prod`.

The migration ledger is stored by Umzug in `SequelizeMeta`. Do not use `sequelize.sync({ alter: true })` to evolve the schema.

## Seed data

No sample members, events, initiatives, or administrative accounts are created. Those would be fabricated project data, and an admin account must be bootstrapped through the protected workflow planned for the authentication phase. `npm run db:seed` currently verifies the configured database and reports that there is no approved seed data.

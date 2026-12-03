# Database notes

## Starting fresh (removing demo / test projects)

- `npm run reset:projects` previews what would be deleted (projects, votes, project images). Nothing is removed.
- `npm run reset:projects -- --confirm` deletes them for real. User accounts are kept, and profile photos are never deleted.
- `maintenance/reset_projects.sql` is the same thing as plain SQL for a database client (it does not delete image files).
- The database in `.env` is shared by the whole team, and this cannot be undone.


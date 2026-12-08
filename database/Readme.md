# Database notes

## Starting fresh (removing demo / test projects)

- `npm run reset:projects` previews what would be deleted (projects, votes, project images). Nothing is removed.
- `npm run reset:projects -- --confirm` deletes them for real. User accounts are kept, and profile photos are never deleted.
- `maintenance/reset_projects.sql` is the same thing as plain SQL for a database client (it does not delete image files).
- The database in `.env` is shared by the whole team, and this cannot be undone.

<<<<<<< HEAD


## Shared project teams

The backend automatically creates the `project_members` table on startup. The equivalent manual migration is `migrations/20261208_project_members.sql`. A project's submitter remains its owner; added members can see the project in My Projects and on their public profile, but only the owner can edit or delete it.
=======
>>>>>>> origin/main

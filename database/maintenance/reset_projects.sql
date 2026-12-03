-- FRESH START: removes every project and every vote. User accounts are kept.
-- This is permanent and the database in .env is shared by the whole team - double check
-- you are connected to the right one first. Prefer `node backend/scripts/reset-projects.js`,
-- which previews first and also removes the uploaded project images.

DELETE FROM votes;
DELETE FROM projects;
ALTER TABLE projects AUTO_INCREMENT = 1;

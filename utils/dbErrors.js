// Turns "column/table doesn't exist" database errors into a message a person can act on,
// instead of a vague "something went wrong". The real error is always logged in the terminal.
function friendlyDbError(err, fallback) {
  if (err && (err.code === 'ER_BAD_FIELD_ERROR' || err.code === 'ER_NO_SUCH_TABLE')) {
    return 'The database needs an update. Restart the backend (it applies updates when it starts) and try again.';
  }
  return fallback;
}

module.exports = { friendlyDbError };

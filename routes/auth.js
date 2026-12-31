const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const verifyToken = require('../middleware/auth');
const upload = require('../middleware/upload');
const { friendlyDbError } = require('../utils/dbErrors');
const { sendAccountVerificationEmail } = require('../utils/mailer');
const JWT_SECRET = process.env.JWT_SECRET || 'hackathon_secret_key';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

router.post('/register', async (req, res) => {
  const displayName = String(req.body.displayName || req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = req.body.password;
  const confirmPassword = req.body.confirmPassword;
  if (!displayName || !email || !password || !confirmPassword)
    return res.status(400).json({ error: 'Display name, email, password and password confirmation are required.' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  if (password !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match.' });
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE LOWER(email) = ?', [email]);
    if (existing.length) return res.status(409).json({ error: 'Email is already registered.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, display_name, email, password_hash, email_verified) VALUES (?, ?, ?, ?, 0)',
      [displayName, displayName, email, passwordHash]
    );
    const token = crypto.randomBytes(32).toString('hex');
    await pool.query('INSERT INTO account_verification_tokens (user_id, token_hash, purpose, expires_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))', [result.insertId, hashToken(token), 'signup']);
    const link = `${FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;
    await sendAccountVerificationEmail(email, link, 'signup');
    return res.status(201).json({ message: 'Account created. Check your email for a verification link before logging in.', requiresVerification: true });
  } catch (err) {
    console.error('Registration error:', err.code, err.message);
    return res.status(500).json({ error: friendlyDbError(err, 'Could not create your account. Please try again.') });
  }
});

router.post('/verify-email', async (req, res) => {
  const token = String(req.body.token || '');
  if (!token) return res.status(400).json({ error: 'Verification token is required.' });
  try {
    const [rows] = await pool.query(
      `SELECT t.id AS token_id, t.user_id, t.purpose, t.pending_password_hash, u.id, u.name, u.display_name, u.email, u.avatar, u.bio, u.github, u.website, u.show_email, u.show_projects, u.role
       FROM account_verification_tokens t JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = ? AND t.expires_at > NOW() LIMIT 1`, [hashToken(token)]
    );
    if (!rows.length) return res.status(400).json({ error: 'This verification link is invalid or has expired. Please request a new one.' });
    const row = rows[0];
    if (row.purpose === 'signup') {
      await pool.query('UPDATE users SET email_verified = 1 WHERE id = ?', [row.user_id]);
    } else if (row.purpose === 'password-change' && row.pending_password_hash) {
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [row.pending_password_hash, row.user_id]);
    } else return res.status(400).json({ error: 'Unsupported verification request.' });
    await pool.query('DELETE FROM account_verification_tokens WHERE user_id = ? AND purpose = ?', [row.user_id, row.purpose]);
    const response = { message: row.purpose === 'signup' ? 'Email verified. Your account is ready; you can now log in.' : 'Password change confirmed successfully.' };
    if (row.purpose === 'signup') {
      response.token = jwt.sign({ id: row.id, email: row.email, role: row.role || 'user' }, JWT_SECRET, { expiresIn: '24h' });
      response.user = { id: row.id, name: row.name, displayName: row.display_name || row.name, email: row.email, avatar: row.avatar || null, bio: row.bio || '', github: row.github || '', website: row.website || '', showEmail: !!row.show_email, showProjects: row.show_projects !== 0, role: row.role || 'user' };
    }
    return res.json(response);
  } catch (err) {
    console.error('Email verification error:', err);
    return res.status(500).json({ error: 'Could not verify this request. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = req.body.password;
  if (!email || !password) return res.status(400).json({ error: 'Please provide email and password.' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE LOWER(email) = ?', [email]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash)))
      return res.status(400).json({ error: 'Invalid email or password.' });
    const user = rows[0];
    if (user.email_verified === 0) return res.status(403).json({ error: 'Please verify your email address using the link we sent before logging in.' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, displayName: user.display_name || user.name, email: user.email, avatar: user.avatar || null, bio: user.bio || '', github: user.github || '', website: user.website || '', showEmail: !!user.show_email, showProjects: user.show_projects !== 0, role: user.role } });
  } catch (err) { console.error('Login error:', err); res.status(500).json({ error: 'Server error during login.' }); }
});

router.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, display_name, email, avatar, bio, github, website, show_email, show_projects, role FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found.' });
    const u = rows[0];
    res.json({ user: { id: u.id, name: u.display_name || u.name, displayName: u.display_name || u.name, email: u.email, avatar: u.avatar, bio: u.bio || '', github: u.github || '', website: u.website || '', showEmail: !!u.show_email, showProjects: u.show_projects !== 0, role: u.role } });
  } catch (err) { console.error('Load profile error:', err); res.status(500).json({ error: friendlyDbError(err, 'Could not load profile.') }); }
});

router.patch('/profile', verifyToken, upload.single('avatar'), async (req, res) => {
  try {
    const displayName = String(req.body.displayName || '').trim();
    const { bio = '', github = '', website = '', showEmail = 'true', showProjects = 'true' } = req.body;
    if (!displayName) return res.status(400).json({ error: 'Display name is required.' });
    const [existing] = await pool.query('SELECT avatar FROM users WHERE id = ?', [req.user.id]);
    if (!existing.length) return res.status(404).json({ error: 'User not found.' });
    const avatar = req.file ? `/uploads/${req.file.filename}` : (req.body.removeAvatar === 'true' ? null : existing[0].avatar);
    await pool.query('UPDATE users SET name = ?, display_name = ?, bio = ?, github = ?, website = ?, avatar = ?, show_email = ?, show_projects = ? WHERE id = ?',
      [displayName, displayName, bio.trim(), github.trim(), website.trim(), avatar, showEmail === 'true' ? 1 : 0, showProjects === 'true' ? 1 : 0, req.user.id]);
    const [rows] = await pool.query('SELECT id, name, display_name, email, avatar, bio, github, website, show_email, show_projects, role FROM users WHERE id = ?', [req.user.id]);
    const u = rows[0];
    res.json({ message: 'Profile updated successfully.', user: { id: u.id, name: u.display_name || u.name, displayName: u.display_name || u.name, email: u.email, avatar: u.avatar, bio: u.bio || '', github: u.github || '', website: u.website || '', showEmail: !!u.show_email, showProjects: u.show_projects !== 0, role: u.role } });
  } catch (err) { console.error('Update profile error:', err); res.status(500).json({ error: friendlyDbError(err, 'Could not update profile.') }); }
});

router.patch('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || typeof newPassword !== 'string' || newPassword.length < 8) return res.status(400).json({ error: 'Enter your current password and a new password of at least 8 characters.' });
    const [rows] = await pool.query('SELECT email, password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found.' });
    if (!(await bcrypt.compare(currentPassword, rows[0].password_hash))) return res.status(400).json({ error: 'Current password is incorrect.' });
    const pendingHash = await bcrypt.hash(newPassword, 12);
    const token = crypto.randomBytes(32).toString('hex');
    await pool.query("DELETE FROM account_verification_tokens WHERE user_id = ? AND purpose = 'password-change'", [req.user.id]);
    await pool.query('INSERT INTO account_verification_tokens (user_id, token_hash, purpose, pending_password_hash, expires_at) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))', [req.user.id, hashToken(token), 'password-change', pendingHash]);
    const link = `${FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}&purpose=password`;
    await sendAccountVerificationEmail(rows[0].email, link, 'password-change');
    res.json({ message: 'A confirmation link has been sent to your account email. Your password will change after you confirm it.' });
  } catch (err) { console.error('Password change request error:', err); res.status(500).json({ error: 'Could not send password confirmation. Please try again.' }); }
});

module.exports = router;

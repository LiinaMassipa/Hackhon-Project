const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
<<<<<<< HEAD
=======
const verifyToken = require('../middleware/auth');
const upload = require('../middleware/upload');
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Please provide name, email, and password.' });
    }

    try {
        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already in use.' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const [result] = await pool.query(
<<<<<<< HEAD
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            [name, email, passwordHash]
=======
            'INSERT INTO users (name, display_name, email, password_hash) VALUES (?, ?, ?, ?)',
            [name, name, email, passwordHash]
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
        );

        const token = jwt.sign(
            { id: result.insertId, email, role: 'user' },
            process.env.JWT_SECRET || 'hackathon_secret_key',
            { expiresIn: '24h' }
        );

        res.status(201).json({
            token,
<<<<<<< HEAD
            user: { id: result.insertId, name, email, role: 'user' }
=======
            user: { id: result.insertId, name, fullName: name, displayName: name, email, role: 'user' }
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Please provide email and password.' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(400).json({ error: 'Invalid email or password.' });
        }

        const user = rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid email or password.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'hackathon_secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            token,
<<<<<<< HEAD
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
=======
            user: { id: user.id, name: user.name, fullName: user.name, displayName: user.display_name || user.name, email: user.email, avatar: user.avatar || null, bio: user.bio || '', github: user.github || '', website: user.website || '', showEmail: !!user.show_email, showProjects: user.show_projects !== 0, role: user.role }
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error during login.' });
    }
});

<<<<<<< HEAD
=======
// GET /api/auth/profile and PATCH /api/auth/profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, display_name, email, avatar, bio, github, website, show_email, show_projects, role FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found.' });
    const u = rows[0];
    res.json({ user: { id: u.id, fullName: u.name, name: u.name, displayName: u.display_name || u.name, email: u.email, avatar: u.avatar, bio: u.bio || '', github: u.github || '', website: u.website || '', showEmail: !!u.show_email, showProjects: u.show_projects !== 0, role: u.role } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Could not load profile.' }); }
});

router.patch('/profile', verifyToken, upload.single('avatar'), async (req, res) => {
  try {
    const { fullName, displayName, bio = '', github = '', website = '', showEmail = 'true', showProjects = 'true' } = req.body;
    if (!fullName?.trim() || !displayName?.trim()) return res.status(400).json({ error: 'Full name and display name are required.' });
    const [existing] = await pool.query('SELECT avatar FROM users WHERE id = ?', [req.user.id]);
    if (!existing.length) return res.status(404).json({ error: 'User not found.' });
    const avatar = req.file ? `/uploads/${req.file.filename}` : (req.body.removeAvatar === 'true' ? null : existing[0].avatar);
    await pool.query(
      'UPDATE users SET name = ?, display_name = ?, bio = ?, github = ?, website = ?, avatar = ?, show_email = ?, show_projects = ? WHERE id = ?',
      [fullName.trim(), displayName.trim(), bio.trim(), github.trim(), website.trim(), avatar, showEmail === 'true' ? 1 : 0, showProjects === 'true' ? 1 : 0, req.user.id]
    );
    const [rows] = await pool.query('SELECT id, name, display_name, email, avatar, bio, github, website, show_email, show_projects, role FROM users WHERE id = ?', [req.user.id]);
    const u = rows[0];
    res.json({ message: 'Profile updated successfully.', user: { id: u.id, name: u.name, fullName: u.name, displayName: u.display_name || u.name, email: u.email, avatar: u.avatar, bio: u.bio, github: u.github, website: u.website, showEmail: !!u.show_email, showProjects: !!u.show_projects, role: u.role } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Could not update profile.' }); }
});


// Change password requires the current password (recent re-authentication).
router.patch('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) return res.status(400).json({ error: 'Enter your current password and a new password of at least 8 characters.' });
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found.' });
    const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect.' });
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
    res.json({ message: 'Password updated successfully.' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Could not update password.' }); }
});

>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
module.exports = router;
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Connexion
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    
    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        schoolName: user.school_name,
        name: user.name
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Inscription école
router.post('/register-school', async (req, res) => {
  const { email, password, schoolName } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [result] = await db.query(
      'INSERT INTO users (email, password, role, school_name, is_validated) VALUES (?, ?, "school", ?, false)',
      [email, hashedPassword, schoolName]
    );
    
    res.status(201).json({ message: 'Inscription réussie, en attente de validation' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
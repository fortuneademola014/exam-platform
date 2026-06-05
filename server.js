const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ========== MIDDLEWARE D'AUTHENTIFICATION ==========
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Non authentifié' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalide' });
  }
};

// ========== ROUTES PUBLIQUES ==========
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Connexion
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', email);
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ error: 'Identifiants invalides' });
    const user = rows[0];
    // Comparaison en clair (car mots de passe stockés en clair dans la base pour l'instant)
    const valid = (password === user.password);
    if (!valid) return res.status(401).json({ error: 'Identifiants invalides' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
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
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES ÉCOLES (admin) ==========
app.get('/api/schools', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    const [rows] = await db.query('SELECT id, email, school_name AS schoolName, is_validated AS isValidated FROM users WHERE role = "school"');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/schools/:id/validate', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    await db.query('UPDATE users SET is_validated = true WHERE id = ? AND role = "school"', [req.params.id]);
    res.json({ message: 'École validée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES CANDIDATS ==========
// Ajouter candidat (école)
app.post('/api/candidates', authenticate, async (req, res) => {
  // Seule une école peut ajouter des candidats
  if (req.user.role !== 'school') {
    return res.status(403).json({ error: 'Seule une école peut ajouter des candidats' });
  }
  // ... le reste du code
});
app.post('/api/candidates', authenticate, async (req, res) => {
  const { firstName, lastName, birthDate, seriesId } = req.body;
  const schoolId = req.user.id;
  if (req.user.role !== 'school') return res.status(403).json({ error: 'Seule une école peut ajouter des candidats' });
  try {
    // Récupérer session active
    const [session] = await db.query('SELECT id FROM exam_sessions WHERE is_active = true LIMIT 1');
    const sessionId = session[0]?.id;
    if (!sessionId) return res.status(400).json({ error: 'Aucune session active' });
    // Générer numéro de table
    const [series] = await db.query('SELECT code FROM series WHERE id = ?', [seriesId]);
    const seriesCode = series[0]?.code || 'X';
    const [count] = await db.query('SELECT COUNT(*) AS total FROM candidates WHERE series_id = ?', [seriesId]);
    const nextNum = String(count[0].total + 1).padStart(3, '0');
    const tableNumber = `2025-${seriesCode}-${nextNum}`;
    const [result] = await db.query(
      'INSERT INTO candidates (first_name, last_name, birth_date, table_number, series_id, school_id, session_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [firstName, lastName, birthDate, tableNumber, seriesId, schoolId, sessionId]
    );
    res.status(201).json({ id: result.insertId, tableNumber });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lister candidats d'une école
app.get('/api/candidates/school', authenticate, async (req, res) => {
  if (req.user.role !== 'school') return res.status(403).json({ error: 'Accès réservé aux écoles' });
  try {
    const [rows] = await db.query(
      `SELECT c.*, s.name AS seriesName 
       FROM candidates c 
       JOIN series s ON c.series_id = s.id 
       WHERE c.school_id = ?`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lister tous les candidats (admin)
app.get('/api/candidates', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    const [rows] = await db.query(
      `SELECT c.*, s.name AS seriesName, u.school_name 
       FROM candidates c 
       JOIN series s ON c.series_id = s.id 
       LEFT JOIN users u ON c.school_id = u.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES NOTES (jury) ==========
app.get('/api/grades/:candidateId', authenticate, async (req, res) => {
  if (req.user.role !== 'jury' && req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    const [rows] = await db.query(
      `SELECT g.*, sub.name AS subjectName, sub.coefficient 
       FROM grades g 
       JOIN subjects sub ON g.subject_id = sub.id 
       WHERE g.candidate_id = ?`,
      [req.params.candidateId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/grades', authenticate, async (req, res) => {
  if (req.user.role !== 'jury') return res.status(403).json({ error: 'Seul un jury peut noter' });
  const { candidateId, subjectId, grade } = req.body;
  try {
    await db.query(
      'INSERT INTO grades (candidate_id, subject_id, grade) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE grade = ?',
      [candidateId, subjectId, grade, grade]
    );
    res.json({ message: 'Note enregistrée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES RÉSULTATS & DÉLIBÉRATION ==========
app.post('/api/deliberation', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    // Récupérer tous les candidats avec leurs notes et matières
    const [candidates] = await db.query('SELECT id, series_id FROM candidates');
    for (const candidate of candidates) {
      const [subjects] = await db.query('SELECT id, coefficient FROM subjects WHERE series_id = ?', [candidate.series_id]);
      let totalPoints = 0, totalCoeff = 0;
      for (const sub of subjects) {
        const [gradeRow] = await db.query('SELECT grade FROM grades WHERE candidate_id = ? AND subject_id = ?', [candidate.id, sub.id]);
        const grade = gradeRow[0]?.grade || 0;
        totalPoints += grade * sub.coefficient;
        totalCoeff += sub.coefficient;
      }
      const average = totalCoeff > 0 ? totalPoints / totalCoeff : 0;
      const decision = average >= 10 ? 'Admis' : 'Non admis';
      await db.query(
        'INSERT INTO results (candidate_id, average, decision) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE average = ?, decision = ?',
        [candidate.id, average, decision, average, decision]
      );
    }
    res.json({ message: 'Délibération effectuée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/results/school', authenticate, async (req, res) => {
  if (req.user.role !== 'school') return res.status(403).json({ error: 'Accès refusé' });
  try {
    const [rows] = await db.query(
      `SELECT c.*, r.average, r.decision, s.name AS seriesName
       FROM candidates c
       JOIN results r ON c.id = r.candidate_id
       JOIN series s ON c.series_id = s.id
       WHERE c.school_id = ?`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES SESSIONS (CRUD admin) ==========
app.get('/api/sessions', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM exam_sessions ORDER BY start_date DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sessions', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const { name, start_date, end_date, is_active } = req.body;
  if (!name || !start_date || !end_date) {
    return res.status(400).json({ error: 'Nom, date début et date fin requis' });
  }
  try {
    if (is_active) await db.query('UPDATE exam_sessions SET is_active = false');
    const [result] = await db.query(
      'INSERT INTO exam_sessions (name, start_date, end_date, is_active) VALUES (?, ?, ?, ?)',
      [name, start_date, end_date, is_active || false]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/sessions/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const { name, start_date, end_date, is_active } = req.body;
  try {
    if (is_active) await db.query('UPDATE exam_sessions SET is_active = false');
    await db.query(
      'UPDATE exam_sessions SET name = ?, start_date = ?, end_date = ?, is_active = ? WHERE id = ?',
      [name, start_date, end_date, is_active || false, req.params.id]
    );
    res.json({ message: 'Session mise à jour' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/sessions/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    await db.query('DELETE FROM exam_sessions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Session supprimée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTES SÉRIES ET MATIÈRES (CRUD admin) ==========
app.get('/api/series', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM series');
    for (const row of rows) {
      const [subjects] = await db.query('SELECT id, name, coefficient FROM subjects WHERE series_id = ?', [row.id]);
      row.subjects = subjects;
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/series', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const { name, code } = req.body;
  try {
    const [result] = await db.query('INSERT INTO series (name, code) VALUES (?, ?)', [name, code]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/series/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    await db.query('DELETE FROM series WHERE id = ?', [req.params.id]);
    res.json({ message: 'Série supprimée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/subjects', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const { name, coefficient, seriesId } = req.body;
  try {
    const [result] = await db.query('INSERT INTO subjects (name, coefficient, series_id) VALUES (?, ?, ?)', [name, coefficient, seriesId]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/subjects/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  const { name, coefficient } = req.body;
  try {
    await db.query('UPDATE subjects SET name = ?, coefficient = ? WHERE id = ?', [name, coefficient, req.params.id]);
    res.json({ message: 'Matière mise à jour' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/subjects/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Matière supprimée' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ROUTE PUBLIQUE POUR RÉSULTATS CANDIDAT ==========
app.get('/api/public/results/:tableNumber', async (req, res) => {
  const { tableNumber } = req.params;
  try {
    const [candidate] = await db.query(
      `SELECT c.*, s.name AS seriesName, r.average, r.decision 
       FROM candidates c 
       JOIN series s ON c.series_id = s.id 
       LEFT JOIN results r ON c.id = r.candidate_id 
       WHERE c.table_number = ?`,
      [tableNumber]
    );
    if (candidate.length === 0) return res.status(404).json({ error: 'Candidat non trouvé' });
    const [grades] = await db.query(
      `SELECT sub.name AS subjectName, g.grade, sub.coefficient 
       FROM grades g 
       JOIN subjects sub ON g.subject_id = sub.id 
       WHERE g.candidate_id = ?`,
      [candidate[0].id]
    );
    res.json({ ...candidate[0], grades });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend démarré sur le port ${PORT}`);
});
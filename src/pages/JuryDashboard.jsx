import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

function JuryDashboard() {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [grades, setGrades] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    const res = await api.get('/candidates');
    setCandidates(res.data);
  };

  const handleCandidateSelect = async (candidateId) => {
    const candidate = candidates.find(c => c.id === parseInt(candidateId));
    setSelectedCandidate(candidate);
    // Récupérer les matières de sa série
    const seriesRes = await api.get('/series');
    const series = seriesRes.data.find(s => s.id === candidate.series_id);
    setSubjects(series?.subjects || []);
    // Récupérer ses notes existantes
    const gradesRes = await api.get(`/grades/${candidate.id}`);
    const gradeMap = {};
    gradesRes.data.forEach(g => { gradeMap[g.subject_id] = g.grade; });
    setGrades(gradeMap);
  };

  const handleGradeChange = (subjectId, value) => {
    setGrades({ ...grades, [subjectId]: parseFloat(value) });
  };

  const handleSaveGrades = async () => {
    try {
      for (const [subjectId, grade] of Object.entries(grades)) {
        await api.post('/grades', { candidateId: selectedCandidate.id, subjectId, grade });
      }
      setMessage('✅ Notes enregistrées !');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      alert('Erreur');
    }
  };

  const totalCandidates = candidates.length;
  const gradedCandidates = 0; // serait à calculer avec une route dédiée

  return (
    <StyledWrapper>
      <div className="dashboard-container">
        <div className="header"><h1 className="title">📝 Espace Jury / Correcteur</h1><p className="subtitle">Bienvenue, <strong>{user?.name}</strong></p></div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">👨‍🎓</span><span className="stat-title">Total candidats</span></div><div className="stat-value">{totalCandidates}</div><div className="stat-details">À évaluer</div></div>
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">📝</span><span className="stat-title">Déjà notés</span></div><div className="stat-value">{gradedCandidates}</div><div className="stat-details">Corrections effectuées</div></div>
        </div>
        <div className="card"><div className="card-header"><span className="card-title">🎯 Sélectionner un candidat</span></div>
          <select onChange={(e) => handleCandidateSelect(e.target.value)} className="candidate-select">
            <option value="">-- Choisir --</option>
            {candidates.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name} ({c.table_number})</option>)}
          </select>
        </div>
        {selectedCandidate && (
          <div className="card">
            <div className="candidate-info"><div className="info-row"><span className="info-label">👤 Candidat :</span><span className="info-value">{selectedCandidate.first_name} {selectedCandidate.last_name}</span></div>
            <div className="info-row"><span className="info-label">📅 Naissance :</span><span className="info-value">{selectedCandidate.birth_date}</span></div>
            <div className="info-row"><span className="info-label">🎓 Série :</span><span className="info-value">{selectedCandidate.seriesName}</span></div>
            <div className="info-row"><span className="info-label">🔢 N° table :</span><span className="info-value" style={{ fontWeight: 'bold', color: '#667eea' }}>{selectedCandidate.table_number}</span></div></div>
            <table className="grades-table"><thead><tr><th>Matière</th><th>Coeff</th><th>Note (0-20)</th><th>Points</th></tr></thead><tbody>
              {subjects.map(sub => (<tr key={sub.id}><td className="subject-name">{sub.name}</td><td className="coeff">{sub.coefficient}</td>
              <td><input type="number" step="0.5" min="0" max="20" value={grades[sub.id] || ''} onChange={(e) => handleGradeChange(sub.id, e.target.value)} className="grade-input" placeholder="--" /></td>
              <td className="weighted">{((grades[sub.id] || 0) * sub.coefficient).toFixed(1)}</td></tr>))}
            </tbody></table>
            {message && <div className="success-message">{message}</div>}
            <button onClick={handleSaveGrades} className="save-button">💾 Enregistrer les notes</button>
          </div>
        )}
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .dashboard-container { max-width: 1000px; margin: 0 auto; }
  .header { margin-bottom: 30px; }
  .title { font-size: 28px; font-weight: 700; color: white; }
  .subtitle { font-size: 14px; color: rgba(255,255,255,0.8); }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
  .stat-card { background: white; border-radius: 20px; padding: 20px; }
  .stat-header { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
  .stat-icon { font-size: 28px; }
  .stat-title { font-size: 14px; font-weight: 600; color: #666; }
  .stat-value { font-size: 36px; font-weight: 700; color: #1a1a1a; }
  .card { background: white; border-radius: 20px; padding: 24px; margin-bottom: 20px; }
  .card-header { margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 12px; }
  .card-title { font-size: 18px; font-weight: 700; }
  .candidate-select { width: 100%; padding: 14px; border-radius: 12px; border: 1.5px solid #e0e0e0; }
  .candidate-info { background: #f8f9fa; border-radius: 15px; padding: 16px; margin-bottom: 24px; }
  .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
  .grades-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  .grades-table th, .grades-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid #f0f0f0; }
  .grade-input { width: 80px; padding: 8px; border-radius: 8px; border: 1.5px solid #e0e0e0; }
  .weighted { font-weight: 700; color: #667eea; }
  .success-message { background: #d4edda; color: #155724; padding: 12px; border-radius: 12px; text-align: center; margin-bottom: 20px; }
  .save-button { background: linear-gradient(45deg, #28a745 0%, #34ce57 100%); color: white; padding: 14px; border: none; border-radius: 40px; font-weight: 600; width: 100%; cursor: pointer; }
`;

export default JuryDashboard;
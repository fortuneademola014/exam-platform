import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import StatisticsCharts from '../components/StatisticsCharts';

function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingSchools, setPendingSchools] = useState([]);
  const [stats, setStats] = useState({ totalCandidates: 0, admis: 0, nonAdmis: 0, seriesStats: [] });
  const [sessions, setSessions] = useState([]);
  const activeSession = sessions.find(s => s.is_active);

  useEffect(() => {
    fetchPendingSchools();
    fetchStats();
    fetchSessions();
  }, []);

  const fetchPendingSchools = async () => {
    const res = await api.get('/schools');
    setPendingSchools(res.data.filter(s => !s.isValidated));
  };

  const fetchStats = async () => {
    const [candidatesRes, seriesRes] = await Promise.all([
      api.get('/candidates'),
      api.get('/series')
    ]);
    const candidates = candidatesRes.data;
    const series = seriesRes.data;
    const seriesStats = series.map(s => {
      const inSeries = candidates.filter(c => c.series_id === s.id);
      const admis = inSeries.filter(c => c.decision === 'Admis').length;
      const nonAdmis = inSeries.filter(c => c.decision === 'Non admis').length;
      return { name: s.name, admis, nonAdmis };
    });
    setStats({
      totalCandidates: candidates.length,
      admis: candidates.filter(c => c.decision === 'Admis').length,
      nonAdmis: candidates.filter(c => c.decision === 'Non admis').length,
      seriesStats
    });
  };

  const fetchSessions = async () => {
    const res = await api.get('/sessions');
    setSessions(res.data);
  };

  const handleValidate = async (id) => {
    await api.put(`/schools/${id}/validate`);
    fetchPendingSchools();
  };

  return (
    <StyledWrapper>
      <div className="dashboard-container">
        <div className="header">
          <h1 className="title">📊 Tableau de bord Administrateur</h1>
          <p className="subtitle">Gérez l'ensemble de la plateforme d'examen</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">🏫</span><span className="stat-title">Écoles</span></div><div className="stat-value">{pendingSchools.length + (stats.totalCandidates ? 1 : 0)}</div><div className="stat-details"><span>✅ Validées: ...</span><span>⏳ En attente: {pendingSchools.length}</span></div></div>
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">👨‍🎓</span><span className="stat-title">Candidats</span></div><div className="stat-value">{stats.totalCandidates}</div><div className="stat-details"><span>Inscrits cette session</span></div></div>
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">📚</span><span className="stat-title">Séries</span></div><div className="stat-value">3</div><div className="stat-details"><span>Séries disponibles</span></div></div>
          <div className="stat-card"><div className="stat-header"><span className="stat-icon">📅</span><span className="stat-title">Session active</span></div><div className="stat-value" style={{ fontSize: '16px' }}>{activeSession?.name || 'Aucune'}</div><div className="stat-details"><span>{activeSession?.start_date} → {activeSession?.end_date}</span></div></div>
        </div>
        <StatisticsCharts stats={stats} />
        <div className="content-grid">
          <div className="card"><div className="card-header"><span className="card-title">🏫 Écoles en attente de validation</span><button className="full-stats-btn" onClick={() => navigate('/admin/schools')}>Voir tout →</button></div>
            {pendingSchools.length === 0 ? <div className="empty-state">✅ Toutes les écoles sont validées</div> : (
              <table className="data-table"><thead><tr><th>Nom de l'école</th><th>Email</th><th>Action</th></tr></thead><tbody>{pendingSchools.map(school => (<tr key={school.id}><td>{school.schoolName}</td><td>{school.email}</td><td><button className="validate-btn" onClick={() => handleValidate(school.id)}>✅ Valider</button></td></tr>))}</tbody></table>
            )}
          </div>
          <div className="card"><div className="card-header"><span className="card-title">⚡ Actions rapides</span></div><div className="actions-grid"><button className="action-btn" onClick={() => navigate('/admin/deliberation')}><span className="action-icon">🎓</span>Délibération</button><button className="action-btn" onClick={() => navigate('/admin/sessions')}><span className="action-icon">📅</span>Gérer sessions</button><button className="action-btn" onClick={() => navigate('/admin/series')}><span className="action-icon">📖</span>Gérer séries</button></div></div>
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .dashboard-container { max-width: 1400px; margin: 0 auto; }
  .header { margin-bottom: 30px; }
  .title { font-size: 28px; font-weight: 700; color: white; margin-bottom: 8px; }
  .subtitle { font-size: 14px; color: rgba(255,255,255,0.8); }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 30px; }
  .stat-card { background: white; border-radius: 20px; padding: 20px; transition: transform 0.2s; }
  .stat-card:hover { transform: translateY(-3px); }
  .stat-header { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
  .stat-icon { font-size: 28px; }
  .stat-title { font-size: 14px; font-weight: 600; color: #666; }
  .stat-value { font-size: 36px; font-weight: 700; color: #1a1a1a; margin-bottom: 10px; }
  .stat-details { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #999; }
  .content-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(500px, 1fr)); gap: 25px; }
  .card { background: white; border-radius: 20px; padding: 20px; }
  .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0; }
  .card-title { font-size: 18px; font-weight: 700; color: #1a1a1a; }
  .full-stats-btn { background: white; border: 1.5px solid #e0e0e0; border-radius: 8px; padding: 5px 12px; font-size: 11px; font-weight: 600; cursor: pointer; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th, .data-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid #f0f0f0; }
  .validate-btn { background: linear-gradient(45deg, #28a745 0%, #34ce57 100%); color: white; border: none; padding: 5px 12px; border-radius: 15px; cursor: pointer; }
  .empty-state { text-align: center; padding: 40px; color: #999; }
  .actions-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 15px; }
  .action-btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 15px; border-radius: 15px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 600; transition: transform 0.2s; }
  .action-btn:hover { transform: scale(1.02); }
`;

export default AdminDashboard;
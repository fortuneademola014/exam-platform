import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import api from '../services/api';
import ConvocationPDF from '../components/ConvocationPDF';

function SchoolDashboard() {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCandidate, setNewCandidate] = useState({ firstName: '', lastName: '', birthDate: '', seriesId: 2 });
  const [seriesList, setSeriesList] = useState([]);
  useEffect(() => {
    fetchCandidates();
    fetchSessions();
    fetchSeries();
  }, []);

  const fetchCandidates = async () => {
    const res = await api.get('/candidates/school');
    setCandidates(res.data);
  };
  const fetchSessions = async () => {
    const res = await api.get('/sessions');
    setSessions(res.data);
  };
  const fetchSeries = async () => {
    const res = await api.get('/series');
    setSeriesList(res.data);
  };

  const activeSession = sessions.find(s => s.is_active);

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/candidates', newCandidate);
      setShowAddForm(false);
      setNewCandidate({ firstName: '', lastName: '', birthDate: '', seriesId: 2 });
      fetchCandidates();
    } catch (err) {
      alert(err.response?.data?.error || 'Erreur');
    }
  };

  const AllConvocationsPDF = ({ candidates, school, session }) => (
  <Document>
    <Page size="A4" style={{ padding: 30 }}>
      <Text style={{ fontSize: 24, marginBottom: 20, textAlign: 'center', fontWeight: 'bold' }}>
        CONVOCATIONS - SESSION {session?.name || '2025'}
      </Text>
      <Text style={{ fontSize: 16, textAlign: 'center', marginBottom: 5 }}>{school?.schoolName}</Text>
      <Text style={{ fontSize: 12, textAlign: 'center', color: '#666', marginBottom: 30 }}>
        Liste des candidats convoqués
      </Text>
      {candidates.map((c, idx) => (
        <View key={idx} style={{ marginBottom: 25, padding: 15, borderBottom: '1px solid #ccc' }}>
          <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{c.first_name} {c.last_name}</Text>
          <Text style={{ fontSize: 11, color: '#667eea', marginTop: 5 }}>📌 Numéro table : {c.table_number}</Text>
          <Text style={{ fontSize: 10, marginTop: 5 }}>📅 Naissance : {c.birth_date || 'Non renseignée'}</Text>
        </View>
      ))}
    </Page>
  </Document>
);

  return (
    <StyledWrapper>
      <div className="dashboard-container">
        <div className="header">
          <h1 className="title">🏫 {user?.schoolName}</h1>
          <p className="subtitle">Gérez vos candidats et leurs convocations</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header"><span className="stat-icon">👨‍🎓</span><span className="stat-title">Mes candidats</span></div>
            <div className="stat-value">{candidates.length}</div>
            <div className="stat-details">Inscrits cette session</div>
          </div>
          <div className="stat-card">
            <div className="stat-header"><span className="stat-icon">📅</span><span className="stat-title">Session active</span></div>
            <div className="stat-value" style={{ fontSize: '16px' }}>{activeSession?.name || 'Aucune'}</div>
            <div className="stat-details">{activeSession?.start_date} → {activeSession?.end_date}</div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">👨‍🎓 Liste des candidats</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <PDFDownloadLink
                document={<AllConvocationsPDF candidates={candidates} school={user} session={activeSession} />}
                fileName={`toutes_convocations_${user?.schoolName}.pdf`}
              >
                {({ loading }) => <button className="bulk-convocation-btn" disabled={loading}>{loading ? '⏳...' : '📄 Toutes convoc.'}</button>}
              </PDFDownloadLink>
              <button className="add-btn" onClick={() => setShowAddForm(!showAddForm)}>{showAddForm ? '✖ Annuler' : '+ Ajouter candidat'}</button>
            </div>
          </div>
          {showAddForm && (
            <form onSubmit={handleAddCandidate} className="add-form">
              <input type="text" placeholder="Prénom" value={newCandidate.firstName} onChange={e => setNewCandidate({...newCandidate, firstName: e.target.value})} required className="form-input" />
              <input type="text" placeholder="Nom" value={newCandidate.lastName} onChange={e => setNewCandidate({...newCandidate, lastName: e.target.value})} required className="form-input" />
              <input type="date" value={newCandidate.birthDate} onChange={e => setNewCandidate({...newCandidate, birthDate: e.target.value})} required className="form-input" />
              <select value={newCandidate.seriesId} onChange={e => setNewCandidate({...newCandidate, seriesId: parseInt(e.target.value)})} className="form-input">
                {seriesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button type="submit" className="submit-btn">Enregistrer</button>
            </form>
          )}
          {candidates.length === 0 ? <div className="empty-state">📭 Aucun candidat inscrit</div> : (
            <table className="data-table">
              <thead><tr><th>N° Table</th><th>Prénom</th><th>Nom</th><th>Série</th><th>Convocation</th></tr></thead>
              <tbody>
                {candidates.map(c => (
                  <tr key={c.id}>
                    <td><span className="table-number">{c.table_number}</span></td>
                    <td>{c.first_name}</td><td>{c.last_name}</td><td>{c.seriesName}</td>
                    <td>
                      <PDFDownloadLink document={<ConvocationPDF candidate={c} session={activeSession} school={user} />} fileName={`convocation_${c.table_number}.pdf`}>
                        {({ loading }) => <button className="pdf-btn">{loading ? '⏳' : '📄 Télécharger'}</button>}
                      </PDFDownloadLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .dashboard-container { max-width: 1200px; margin: 0 auto; }
  .header { margin-bottom: 30px; }
  .title { font-size: 28px; font-weight: 700; color: white; margin-bottom: 8px; }
  .subtitle { font-size: 14px; color: rgba(255,255,255,0.8); }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 30px; }
  .stat-card { background: white; border-radius: 20px; padding: 20px; }
  .stat-header { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
  .stat-icon { font-size: 28px; }
  .stat-title { font-size: 14px; font-weight: 600; color: #666; }
  .stat-value { font-size: 36px; font-weight: 700; color: #1a1a1a; margin-bottom: 10px; }
  .stat-details { font-size: 12px; color: #999; }
  .card { background: white; border-radius: 20px; padding: 24px; }
  .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 12px; }
  .card-title { font-size: 18px; font-weight: 700; }
  .add-btn, .bulk-convocation-btn { background: linear-gradient(45deg, #28a745 0%, #34ce57 100%); color: white; border: none; padding: 8px 18px; border-radius: 20px; cursor: pointer; font-weight: 600; }
  .bulk-convocation-btn { background: linear-gradient(45deg, #ffc107 0%, #ffca2c 100%); color: #333; margin-right: 10px; }
  .add-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 24px; padding: 20px; background: #f8f9fa; border-radius: 15px; }
  .form-input { padding: 10px; border-radius: 10px; border: 1.5px solid #e0e0e0; }
  .submit-btn { background: linear-gradient(45deg, #007bff 0%, #00b4d8 100%); color: white; border: none; border-radius: 10px; cursor: pointer; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th, .data-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid #f0f0f0; }
  .table-number { font-weight: 700; color: #667eea; }
  .pdf-btn { background: linear-gradient(45deg, #ffc107 0%, #ffca2c 100%); border: none; padding: 5px 12px; border-radius: 15px; cursor: pointer; }
  .empty-state { text-align: center; padding: 40px; color: #999; }
`;

export default SchoolDashboard;
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { PDFDownloadLink } from '@react-pdf/renderer';
import api from '../services/api';
import ReleveNotesPDF from '../components/ReleveNotesPDF';
import ExportExcel from '../components/ExportExcel';

function SchoolResults() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { fetchResults(); }, []);

  const fetchResults = async () => {
    const res = await api.get('/results/school');
    setResults(res.data);
  };

  const filtered = results.filter(r => {
    if (filter === 'admis' && r.decision !== 'Admis') return false;
    if (filter === 'nonAdmis' && r.decision !== 'Non admis') return false;
    if (searchTerm && !`${r.first_name} ${r.last_name} ${r.table_number}`.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const excelData = filtered.map(r => ({
    'N° Table': r.table_number,
    'Prénom': r.first_name,
    'Nom': r.last_name,
    'Série': r.seriesName,
    'Moyenne': r.average,
    'Décision': r.decision
  }));

  const stats = { total: results.length, admis: results.filter(r => r.decision === 'Admis').length, nonAdmis: results.filter(r => r.decision === 'Non admis').length, taux: results.length ? Math.round(results.filter(r => r.decision === 'Admis').length / results.length * 100) : 0 };

  return (
    <StyledWrapper>
      <div className="container">
        <div className="header"><h1>📋 Relevés de notes - {user?.schoolName}</h1><p>Consultez et téléchargez les relevés de notes</p></div>
        <div className="bulk-downloads"><PDFDownloadLink document={<AllRelevesPDF candidates={results} school={user} />} fileName={`tous_releves_${user?.schoolName}.pdf`}>{({ loading }) => <button className="bulk-btn releves-btn" disabled={loading}>{loading ? '⏳...' : '📑 Tous les relevés (PDF)'}</button>}</PDFDownloadLink><ExportExcel data={excelData} filename={`releves_${user?.schoolName}`} buttonText="📊 Exporter Excel" /></div>
        <div className="stats-grid"><div className="stat-card"><div className="stat-icon">👨‍🎓</div><div><div className="stat-value">{stats.total}</div><div className="stat-label">Total candidats</div></div></div><div className="stat-card success"><div className="stat-icon">✅</div><div><div className="stat-value">{stats.admis}</div><div className="stat-label">Admis</div></div></div><div className="stat-card danger"><div className="stat-icon">❌</div><div><div className="stat-value">{stats.nonAdmis}</div><div className="stat-label">Non admis</div></div></div><div className="stat-card info"><div className="stat-icon">📊</div><div><div className="stat-value">{stats.taux}%</div><div className="stat-label">Taux réussite</div></div></div></div>
        <div className="filters"><div className="filter-buttons"><button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Tous</button><button className={`filter-btn success ${filter === 'admis' ? 'active' : ''}`} onClick={() => setFilter('admis')}>Admis</button><button className={`filter-btn danger ${filter === 'nonAdmis' ? 'active' : ''}`} onClick={() => setFilter('nonAdmis')}>Non admis</button></div><div className="search-box"><input type="text" placeholder="🔍 Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div></div>
        <div className="results-list">{filtered.map(c => (<div key={c.id} className="result-card"><div className="card-header"><div><h3>{c.first_name} {c.last_name}</h3><div className="candidate-details"><span className="badge table-badge">📌 {c.table_number}</span><span className="badge series-badge">{c.seriesName}</span></div></div><div className={`decision-badge ${c.decision === 'Admis' ? 'admis' : 'non-admis'}`}>{c.decision === 'Admis' ? '🎓 Admis' : '📖 Non admis'}</div></div><div className="card-footer"><div className="average-box"><span className="average-label">Moyenne générale</span><span className="average-value">{c.average}/20</span><div className="progress-bar"><div className="progress-fill" style={{ width: `${(parseFloat(c.average) / 20) * 100}%` }} /></div></div><PDFDownloadLink document={<ReleveNotesPDF candidate={c} />} fileName={`releve_${c.table_number}.pdf`}>{({ loading }) => <button className="download-btn">{loading ? '⏳' : '📥 Relevé'}</button>}</PDFDownloadLink></div></div>))}</div>
      </div>
    </StyledWrapper>
  );
}
const StyledWrapper = styled.div`...`; // (reprenant les styles précédents, je peux les réécrire mais pour gagner de la place, utilise ceux de l'ancien SchoolResults, ils sont compatibles)
export default SchoolResults;
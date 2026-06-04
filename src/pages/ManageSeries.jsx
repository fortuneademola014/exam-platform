import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../services/api';

function ManageSeries() {
  const [series, setSeries] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState(null);
  const [showSeriesForm, setShowSeriesForm] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [seriesForm, setSeriesForm] = useState({ name: '', code: '' });
  const [subjectForm, setSubjectForm] = useState({ name: '', coefficient: 1 });

  useEffect(() => { fetchSeries(); }, []);

  const fetchSeries = async () => {
    const res = await api.get('/series');
    setSeries(res.data);
  };

  const handleAddSeries = async (e) => {
    e.preventDefault();
    await api.post('/series', seriesForm);
    fetchSeries();
    setShowSeriesForm(false);
    setSeriesForm({ name: '', code: '' });
  };
  const handleDeleteSeries = async (id) => {
    if (confirm('Supprimer cette série ?')) {
      await api.delete(`/series/${id}`);
      fetchSeries();
      if (selectedSeries?.id === id) setSelectedSeries(null);
    }
  };
  const handleAddSubject = async (e) => {
    e.preventDefault();
    await api.post('/subjects', { ...subjectForm, seriesId: selectedSeries.id });
    fetchSeries();
    setShowSubjectForm(false);
    setEditingSubject(null);
    setSubjectForm({ name: '', coefficient: 1 });
  };
  const handleDeleteSubject = async (subjectId) => {
    if (confirm('Supprimer cette matière ?')) {
      await api.delete(`/subjects/${subjectId}`);
      fetchSeries();
    }
  };
  const handleEditSubject = (subject) => {
    setEditingSubject(subject);
    setSubjectForm({ name: subject.name, coefficient: subject.coefficient });
    setShowSubjectForm(true);
  };

  return (
    <StyledWrapper>
      <div className="container">
        <div className="header"><div><h1>📚 Gestion des séries</h1><p>Créez et organisez les séries avec leurs coefficients</p></div><button className="add-btn" onClick={() => setShowSeriesForm(true)}>+ Nouvelle série</button></div>
        <div className="content-grid">
          <div className="series-list"><h2>Séries existantes</h2>{series.map(s => (<div key={s.id} className={`series-card ${selectedSeries?.id === s.id ? 'selected' : ''}`} onClick={() => setSelectedSeries(s)}><div className="series-info"><span className="series-code">{s.code}</span><span className="series-name">{s.name}</span><span className="subjects-count">{s.subjects?.length || 0} matières</span></div><button className="delete-series-btn" onClick={(e) => { e.stopPropagation(); handleDeleteSeries(s.id); }}>🗑️</button></div>))}</div>
          <div className="subjects-section">{selectedSeries ? (<><div className="subjects-header"><h2>{selectedSeries.name} - Matières</h2><button className="add-subject-btn" onClick={() => { setEditingSubject(null); setSubjectForm({ name: '', coefficient: 1 }); setShowSubjectForm(true); }}>+ Ajouter matière</button></div><div className="subjects-list">{selectedSeries.subjects?.length === 0 ? <div className="empty-state">Aucune matière</div> : selectedSeries.subjects.map(sub => (<div key={sub.id} className="subject-card"><div className="subject-info"><span className="subject-name">{sub.name}</span><span className="subject-coeff">Coefficient: {sub.coefficient}</span></div><div className="subject-actions"><button className="edit-subject-btn" onClick={() => handleEditSubject(sub)}>✏️</button><button className="delete-subject-btn" onClick={() => handleDeleteSubject(sub.id)}>🗑️</button></div></div>))}</div></>) : <div className="placeholder">📖 Sélectionnez une série</div>}</div>
        </div>
        {showSeriesForm && (<div className="modal-overlay"><div className="modal"><h2>Nouvelle série</h2><form onSubmit={handleAddSeries}><div className="form-group"><label>Nom</label><input type="text" value={seriesForm.name} onChange={e => setSeriesForm({...seriesForm, name: e.target.value})} required /></div><div className="form-group"><label>Code</label><input type="text" value={seriesForm.code} onChange={e => setSeriesForm({...seriesForm, code: e.target.value.toUpperCase()})} required maxLength={3} /></div><div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setShowSeriesForm(false)}>Annuler</button><button type="submit" className="save-btn">Créer</button></div></form></div></div>)}
        {showSubjectForm && (<div className="modal-overlay"><div className="modal"><h2>{editingSubject ? 'Modifier matière' : 'Nouvelle matière'}</h2><form onSubmit={handleAddSubject}><div className="form-group"><label>Nom</label><input type="text" value={subjectForm.name} onChange={e => setSubjectForm({...subjectForm, name: e.target.value})} required /></div><div className="form-group"><label>Coefficient</label><input type="number" min="1" max="10" value={subjectForm.coefficient} onChange={e => setSubjectForm({...subjectForm, coefficient: parseInt(e.target.value)})} required /></div><div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => { setShowSubjectForm(false); setEditingSubject(null); }}>Annuler</button><button type="submit" className="save-btn">{editingSubject ? 'Modifier' : 'Ajouter'}</button></div></form></div></div>)}
      </div>
    </StyledWrapper>
  );
}
const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .container { max-width: 1400px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
  .header h1 { color: white; }
  .add-btn { background: white; color: #667eea; border: none; padding: 12px 24px; border-radius: 30px; font-weight: 600; cursor: pointer; }
  .content-grid { display: grid; grid-template-columns: 350px 1fr; gap: 25px; }
  .series-list { background: white; border-radius: 20px; padding: 20px; }
  .series-card { display: flex; justify-content: space-between; align-items: center; padding: 15px; border-radius: 12px; margin-bottom: 10px; cursor: pointer; border: 1px solid #e0e0e0; }
  .series-card.selected { background: #f0f0ff; border-color: #667eea; }
  .series-code { font-weight: 700; color: #667eea; }
  .subjects-section { background: white; border-radius: 20px; padding: 20px; }
  .subjects-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 12px; }
  .subject-card { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8f9fa; border-radius: 10px; margin-bottom: 8px; }
  .modal-overlay { position: fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
  .modal { background: white; border-radius: 20px; padding: 30px; width: 450px; }
  .form-group { margin-bottom: 15px; }
  .form-group input { width: 100%; padding: 10px; border-radius: 10px; border: 1px solid #ddd; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
`;
export default ManageSeries;
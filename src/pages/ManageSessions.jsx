import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../services/api';

function ManageSessions() {
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ name: '', start_date: '', end_date: '', is_active: false });

  useEffect(() => { fetchSessions(); }, []);

  const fetchSessions = async () => {
    const res = await api.get('/sessions');
    setSessions(res.data);
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    if (editing) {
      await api.put(`/sessions/${editing.id}`, formData);
    } else {
      await api.post('/sessions', formData);
    }
    fetchSessions();
    resetForm();
  } catch (err) {
    console.error(err);
    alert("Erreur lors de l'enregistrement");
  }
};

  const handleEdit = (s) => {
    setEditing(s);
    setFormData({ name: s.name, start_date: s.start_date, end_date: s.end_date, is_active: s.is_active });
    setShowForm(true);
  };
  const handleDelete = async (id) => { if (confirm('Supprimer ?')) { await api.delete(`/sessions/${id}`); fetchSessions(); } };
  const handleSetActive = async (id) => { await api.put(`/sessions/${id}`, { ...sessions.find(s => s.id === id), is_active: true }); fetchSessions(); };
  const handleSetInactive = async (id) => {
  await api.put(`/sessions/${id}`, { ...sessions.find(s => s.id === id), is_active: false });
  fetchSessions();
};
  const resetForm = () => { setShowForm(false); setEditing(null); setFormData({ name: '', start_date: '', end_date: '', is_active: false }); };

  const activeSession = sessions.find(s => s.is_active);
  return (
    <StyledWrapper>
      <div className="container">
        <div className="header"><div><h1>📅 Gestion des sessions</h1><p>Créez, modifiez et activez les sessions</p></div><button className="add-btn" onClick={() => setShowForm(true)}>+ Nouvelle session</button></div>
        {activeSession && <div className="active-session-card"><div className="active-badge">🟢 SESSION ACTIVE</div><div className="active-info"><strong>{activeSession.name}</strong><p>{activeSession.start_date} → {activeSession.end_date}</p></div></div>}
        {showForm && (<div className="modal-overlay"><div className="modal"><h2>{editing ? 'Modifier' : 'Nouvelle session'}</h2><form onSubmit={handleSubmit}><div className="form-group"><label>Nom</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required /></div><div className="form-row"><div className="form-group"><label>Début</label><input type="date" value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} required /></div><div className="form-group"><label>Fin</label><input type="date" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} required /></div></div><div className="form-group checkbox"><label><input type="checkbox" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} /> Activer immédiatement</label></div><div className="modal-actions"><button type="button" className="cancel-btn" onClick={resetForm}>Annuler</button><button type="submit" className="save-btn">Enregistrer</button></div></form></div></div>)}
        <div className="sessions-list"><h2>Toutes les sessions</h2><div className="sessions-grid">{sessions.map(s => (<div key={s.id} className={`session-card ${s.is_active ? 'active' : ''}`}><div className="session-header"><div className="session-title"><span className="session-icon">📋</span><strong>{s.name}</strong></div>{s.is_active && <span className="active-tag">Active</span>}</div><div className="session-dates"><span>{s.start_date}</span><span>→</span><span>{s.end_date}</span></div><div className="session-actions">{!s.is_active && <button className="activate-btn" onClick={() => handleSetActive(s.id)}>Activer</button>}<button className="edit-btn" onClick={() => handleEdit(s)}>✏️</button><button className="delete-btn" onClick={() => handleDelete(s.id)}>🗑️</button>{!s.is_active ? (
  <button className="activate-btn" onClick={() => handleSetActive(s.id)}>Activer</button>
) : (
  <button className="deactivate-btn" onClick={() => handleSetInactive(s.id)}>Désactiver</button>
)}</div></div>))}</div></div>
      </div>
    </StyledWrapper>
  );
}
const StyledWrapper = styled.div`
.deactivate-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 5px 12px;
  border-radius: 15px;
  cursor: pointer;
  margin-right: 8px;
}
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .container { max-width: 1200px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
  .header h1 { color: white; margin-bottom: 8px; }
  .add-btn { background: white; color: #667eea; border: none; padding: 12px 24px; border-radius: 30px; font-weight: 600; cursor: pointer; }
  .active-session-card { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); border-radius: 20px; padding: 20px; margin-bottom: 30px; color: white; }
  .sessions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px,1fr)); gap: 20px; }
  .session-card { background: white; border-radius: 20px; padding: 20px; }
  .session-card.active { border: 2px solid #28a745; background: #f0fff4; }
  .session-header { display: flex; justify-content: space-between; align-items: center; }
  .active-tag { background: #28a745; color: white; padding: 4px 10px; border-radius: 15px; font-size: 11px; }
  .session-dates { display: flex; justify-content: space-between; margin: 15px 0; color: #666; }
  .session-actions button { margin-right: 8px; padding: 5px 12px; border-radius: 15px; border: none; cursor: pointer; }
  .activate-btn { background: #28a745; color: white; }
  .modal-overlay { position: fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
  .modal { background: white; border-radius: 20px; padding: 30px; width: 500px; max-width: 90%; }
  .form-group { margin-bottom: 15px; }
  .form-group input { width: 100%; padding: 10px; border-radius: 10px; border: 1px solid #ddd; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
`;
export default ManageSessions;
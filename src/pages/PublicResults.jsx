import React, { useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';

function PublicResults() {
  const [tableNumber, setTableNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearched(true);
    try {
      const res = await api.get(`/public/results/${tableNumber}`);
      setResult(res.data);
      setError('');
    } catch (err) {
      setError('Aucun candidat trouvé avec ce numéro de table');
      setResult(null);
    }
  };

  return (
    <StyledWrapper>
      <div className="container">
        <div className="header"><h1>📋 Consultation des résultats</h1><p>Entrez votre numéro de table</p></div>
        <div className="search-card"><form onSubmit={handleSearch}><input type="text" placeholder="Ex: 2025-C-001" value={tableNumber} onChange={e => setTableNumber(e.target.value.toUpperCase())} className="search-input" /><button type="submit" className="search-btn">🔍 Consulter</button></form></div>
        {error && <div className="error-message">{error}</div>}
        {searched && result && (<div className="result-card"><div className={`result-header ${result.decision === 'Admis' ? 'admis' : 'non-admis'}`}><h2>{result.decision === 'Admis' ? '🎓 FÉLICITATIONS !' : '📖 Non admis'}</h2><p>{result.decision === 'Admis' ? 'Vous êtes admis' : 'Vous n\'êtes pas admis'}</p></div><div className="candidate-info"><p><strong>Nom :</strong> {result.first_name} {result.last_name}</p><p><strong>Numéro table :</strong> {result.table_number}</p><p><strong>Série :</strong> {result.seriesName}</p></div><div className="grades-table"><div className="grades-header"><span>Matière</span><span>Coeff</span><span>Note</span><span>Points</span></div>{result.grades?.map((g, idx) => (<div key={idx} className="grade-row"><span>{g.subjectName}</span><span>{g.coefficient}</span><span className={g.grade >= 10 ? 'good' : 'bad'}>{g.grade}/20</span><span>{(g.grade * g.coefficient).toFixed(1)}</span></div>))}</div><div className="average-box"><span className="average-label">Moyenne générale</span><span className="average-value">{result.average}/20</span><div className="progress-bar"><div className="progress-fill" style={{ width: `${(result.average / 20) * 100}%` }} /></div></div></div>)}
      </div>
    </StyledWrapper>
  );
}
const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  .container { max-width: 700px; margin: 0 auto; }
  .search-card { background: white; border-radius: 20px; padding: 30px; margin-bottom: 20px; }
  .search-card form { display: flex; gap: 15px; }
  .search-input { flex:1; padding: 15px; border-radius: 15px; border: 2px solid #e0e0e0; }
  .search-btn { background: linear-gradient(45deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 15px 30px; border-radius: 15px; cursor: pointer; }
  .result-card { background: white; border-radius: 20px; overflow: hidden; }
  .result-header { padding: 30px; text-align: center; color: white; }
  .result-header.admis { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); }
  .result-header.non-admis { background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); }
  .grades-table { padding: 20px; }
  .grades-header { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; background: #667eea; color: white; padding: 10px; border-radius: 10px; }
  .grade-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; padding: 10px; border-bottom: 1px solid #eee; }
  .good { color: #28a745; font-weight: 600; }
  .bad { color: #dc3545; }
  .average-box { padding: 20px; background: #e3f2fd; text-align: center; }
  .average-value { font-size: 32px; font-weight: 700; color: #667eea; }
  .progress-bar { background: #e0e0e0; border-radius: 10px; height: 8px; margin-top: 10px; }
  .progress-fill { background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); height: 100%; border-radius: 10px; }
`;
export default PublicResults;
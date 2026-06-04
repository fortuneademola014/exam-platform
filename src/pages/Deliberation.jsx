import React, { useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';

function Deliberation() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleDeliberate = async () => {
    setLoading(true);
    try {
      await api.post('/deliberation');
      setMessage('✅ Délibération terminée ! Les résultats sont disponibles.');
    } catch (err) {
      setMessage('❌ Erreur lors de la délibération');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledWrapper>
      <div className="container">
        <h1>🎓 Délibération</h1>
        <p>Cliquez sur le bouton pour calculer les moyennes et les décisions pour tous les candidats.</p>
        <button onClick={handleDeliberate} disabled={loading} className="deliberate-btn">
          {loading ? '⏳ Calcul en cours...' : '🔁 Lancer la délibération'}
        </button>
        {message && <div className="message">{message}</div>}
      </div>
    </StyledWrapper>
  );
}
const StyledWrapper = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  .container { background: white; border-radius: 30px; padding: 40px; text-align: center; max-width: 500px; }
  .deliberate-btn { background: linear-gradient(45deg, #28a745 0%, #34ce57 100%); color: white; border: none; padding: 15px 30px; border-radius: 40px; font-size: 18px; font-weight: bold; cursor: pointer; margin-top: 20px; }
  .message { margin-top: 20px; color: #28a745; }
`;
export default Deliberation;
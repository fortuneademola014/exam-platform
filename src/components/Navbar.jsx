import React from 'react';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <StyledWrapper>
      <nav className="navbar">
        <div className="nav-brand" onClick={() => {
          if (user.role === 'admin') navigate('/admin');
          else if (user.role === 'jury') navigate('/jury');
          else navigate('/school');
        }}>
          📚 ExamPlatform
        </div>
        
        <div className="nav-menu">
          {user.role === 'admin' && (
            <>
              <span className="nav-item" onClick={() => navigate('/admin')}>Dashboard</span>
              <span className="nav-item" onClick={() => navigate('/admin/sessions')}>Sessions</span>
              <span className="nav-item" onClick={() => navigate('/admin/series')}>Séries</span>
              <span className="nav-item" onClick={() => navigate('/admin/deliberation')}>Délibération</span>
            </>
          )}
          
          {user.role === 'jury' && (
            <>
              <span className="nav-item" onClick={() => navigate('/jury')}>Dashboard</span>
              <span className="nav-item" onClick={() => navigate('/jury/grades')}>Saisie notes</span>
            </>
          )}
          
          {user.role === 'school' && (
            <>
              <span className="nav-item" onClick={() => navigate('/school')}>Dashboard</span>
              <span className="nav-item" onClick={() => navigate('/school/candidates')}>Candidats</span>
              <span className="nav-item" onClick={() => navigate('/school/results')}>Résultats</span>
            </>
          )}
        </div>
        
        <div className="nav-user">
          <span className="user-name">
            👤 {user.role === 'school' ? user.schoolName : user.name || user.email}
          </span>
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Déconnexion
          </button>
        </div>
      </nav>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
    padding: 12px 30px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    position: sticky;
    top: 0;
    z-index: 1000;
  }

  .nav-brand {
    font-size: 20px;
    font-weight: 700;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    cursor: pointer;
  }

  .nav-menu {
    display: flex;
    gap: 25px;
  }

  .nav-item {
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 8px;
    transition: all 0.2s;
    font-weight: 500;
  }

  .nav-item:hover {
    background: #f0f0f0;
  }

  .nav-user {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  .user-name {
    font-size: 14px;
    color: #555;
  }

  .logout-btn {
    background: linear-gradient(45deg, #dc3545 0%, #ff4757 100%);
    color: white;
    border: none;
    padding: 6px 15px;
    border-radius: 20px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: transform 0.2s;
  }

  .logout-btn:hover {
    transform: scale(1.05);
  }
`;

export default Navbar;
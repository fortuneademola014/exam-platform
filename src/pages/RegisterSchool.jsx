import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

function RegisterSchool() {
  const [formData, setFormData] = useState({ 
    schoolName: "", 
    email: "", 
    password: "", 
    confirmPassword: "" 
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      setMessage("");
      return;
    }
    
    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      setMessage("");
      return;
    }
    
    // Ici on enverra à l'API plus tard
    setError("");
    setMessage("✅ Inscription envoyée ! En attente de validation par l'administrateur.");
    
    // Rediriger après 3 secondes
    setTimeout(() => navigate("/login"), 3000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Effacer les messages quand l'utilisateur modifie les champs
    setError("");
    setMessage("");
  };

  return (
    <StyledWrapper>
      <div className="container">
        <div className="heading">Inscription École</div>
        
        <form className="form" onSubmit={handleSubmit}>
          <input 
            required 
            className="input" 
            type="text" 
            name="schoolName" 
            id="schoolName" 
            placeholder="Nom de l'école"
            value={formData.schoolName}
            onChange={handleChange}
          />
          
          <input 
            required 
            className="input" 
            type="email" 
            name="email" 
            id="email" 
            placeholder="E-mail"
            value={formData.email}
            onChange={handleChange}
          />
          
          <input 
            required 
            className="input" 
            type="password" 
            name="password" 
            id="password" 
            placeholder="Mot de passe (min. 6 caractères)"
            value={formData.password}
            onChange={handleChange}
          />
          
          <input 
            required 
            className="input" 
            type="password" 
            name="confirmPassword" 
            id="confirmPassword" 
            placeholder="Confirmer le mot de passe"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
          
          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}
          
          <input className="register-button" type="submit" defaultValue="S'inscrire" />
        </form>
        
        <div className="social-account-container">
          <span className="title">Déjà inscrit ?</span>
          <div className="social-accounts">
            <button className="social-button google" onClick={() => navigate('/login')}>
              <svg className="svg" xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 488 512">
                <path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z" />
              </svg>
              <span style={{ fontSize: "10px", marginLeft: "5px", color: "white" }}>Se connecter</span>
            </button>
          </div>
        </div>
        
        <span className="agreement">
          <a href="#">Plateforme de Gestion d'Examen v1.0</a>
        </span>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .container {
    max-width: 400px;
    background: #F8F9FD;
    background: linear-gradient(0deg, rgb(255, 255, 255) 0%, rgb(244, 247, 251) 100%);
    border-radius: 40px;
    padding: 25px 35px;
    border: 5px solid rgb(255, 255, 255);
    box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 30px 30px -20px;
    margin: 20px;
  }

  .heading {
    text-align: center;
    font-weight: 900;
    font-size: 28px;
    color: rgb(16, 137, 211);
  }

  .form {
    margin-top: 20px;
  }

  .form .input {
    width: 100%;
    background: white;
    border: none;
    padding: 15px 20px;
    border-radius: 20px;
    margin-top: 15px;
    box-shadow: #cff0ff 0px 10px 10px -5px;
    border-inline: 2px solid transparent;
    box-sizing: border-box;
  }

  .form .input::-moz-placeholder {
    color: rgb(170, 170, 170);
  }

  .form .input::placeholder {
    color: rgb(170, 170, 170);
  }

  .form .input:focus {
    outline: none;
    border-inline: 2px solid #12B1D1;
  }

  .error-message {
    color: red;
    font-size: 12px;
    margin-top: 10px;
    text-align: center;
    background: #ffe0e0;
    padding: 8px;
    border-radius: 10px;
  }

  .success-message {
    color: green;
    font-size: 12px;
    margin-top: 10px;
    text-align: center;
    background: #e0ffe0;
    padding: 8px;
    border-radius: 10px;
  }

  .form .register-button {
    display: block;
    width: 100%;
    font-weight: bold;
    background: linear-gradient(45deg, rgb(16, 137, 211) 0%, rgb(18, 177, 209) 100%);
    color: white;
    padding-block: 15px;
    margin: 20px auto;
    border-radius: 20px;
    box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 20px 10px -15px;
    border: none;
    transition: all 0.2s ease-in-out;
    cursor: pointer;
  }

  .form .register-button:hover {
    transform: scale(1.03);
    box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 23px 10px -20px;
  }

  .form .register-button:active {
    transform: scale(0.95);
    box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 15px 10px -10px;
  }

  .social-account-container {
    margin-top: 25px;
  }

  .social-account-container .title {
    display: block;
    text-align: center;
    font-size: 10px;
    color: rgb(170, 170, 170);
  }

  .social-account-container .social-accounts {
    width: 100%;
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-top: 5px;
  }

  .social-account-container .social-accounts .social-button {
    background: linear-gradient(45deg, rgb(16, 137, 211) 0%, rgb(18, 177, 209) 100%);
    border: 5px solid white;
    padding: 5px 15px;
    border-radius: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 12px 10px -8px;
    transition: all 0.2s ease-in-out;
    cursor: pointer;
  }

  .social-account-container .social-accounts .social-button .svg {
    fill: white;
    width: 16px;
    height: 16px;
  }

  .social-account-container .social-accounts .social-button:hover {
    transform: scale(1.05);
  }

  .social-account-container .social-accounts .social-button:active {
    transform: scale(0.95);
  }

  .agreement {
    display: block;
    text-align: center;
    margin-top: 15px;
  }

  .agreement a {
    text-decoration: none;
    color: #0099ff;
    font-size: 9px;
  }
`;

export default RegisterSchool;
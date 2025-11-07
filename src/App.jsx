import { useState, useEffect } from 'react';
import axios from 'axios';

import './App.css';

function App() {
  // États du formulaire
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // États de session
  const [sessionLoading, setSessionLoading] = useState(true);
  const [userEmail, setUserEmail] = useState(''); // email connecté
  const [nomComplet, setNomComplet] = useState();
  const config = import.meta.env.VITE_API_URL;
  const emailSaisie = localStorage.getItem('emailSaisie') || '';

  // 1) Au montage, on vérifie la session
  useEffect(() => {
    axios.get(`${config}session`, { withCredentials: true })
      .then(({ data }) => {setNomComplet(data.nomComplet) ;setUserEmail(data.email || '')})
      .catch(() => setUserEmail(''))
      .finally(() => setSessionLoading(false));
  }, []);

  // 2) Handlers formulaire
  const handleEmailChange = e => {
    const v = e.target.value.trim();
    setEmail(v);
    setShowPassword(!v.toLowerCase().endsWith('@gmail.com'));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      if (email.toLowerCase().endsWith('@gmail.com')) {
        localStorage.setItem('emailSaisie', email);
        window.location.href = `${config}utilisateur/login_SSO`;
        return;
      }
      const { data } = await axios.post(
        `${config}utilisateur/login_local`,
        { email, password },
        { withCredentials: true }
      );
      setMessage(data.message || 'Connexion réussie');
      // Recharge la session pour afficher l’accueil
      const session = await axios.get(`${config}session`, { withCredentials: true });
      setUserEmail(session.data.email || '');
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        'Erreur lors de la connexion. Veuillez vérifier vos identifiants.'
      );
    } finally {
      setLoading(false);
    }
  };

  // 3) Déconnexion
  const handleLogout = async () => {
    try {
      await axios.get(`${config}logout`, { withCredentials: true });
    } catch (e) { /* ignore */ }
    localStorage.removeItem('emailSaisie');
    setUserEmail('');
  };

  // 4) Rendus conditionnels

  // a) Tant que session en cours de chargement
  if (sessionLoading) {
    return <p>Chargement…</p>;
  }

  // b) Si mismatch SSO
  if (emailSaisie && userEmail && userEmail !== emailSaisie) {
    return (
      <div style={{ maxWidth: '320px', margin: 'auto', padding: '1rem' }}>
        <p style={{ color: 'red' }}>
          L’email connecté ne correspond pas à celui saisi .
        </p>
        <button onClick={() => {
          localStorage.removeItem('emailSaisie');
          window.location.reload();
        }}>
          Réessayer
        </button>
      </div>
    );
  }

  // c) Si déjà connecté, afficher l’écran d’accueil
  if (userEmail === emailSaisie && userEmail!=='') {
    return (
      <div style={{ maxWidth: '480px', margin: 'auto', padding: '2rem', textAlign: 'center' }}>
        <h1>Bienvenue, {nomComplet}</h1>
        <p>Vous êtes connecté .</p>
        <button onClick={handleLogout} style={{ padding: '8px 16px', marginTop: '1rem' }}>
          Déconnexion
        </button>
      </div>
    );
  }

  // d) Sinon afficher le formulaire de connexion
  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '320px', margin: 'auto' }}>
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="email">Email :</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={handleEmailChange}
          required
          style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          placeholder="votre.email@example.com"
          autoComplete="email"
        />
      </div>
      {showPassword && (
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="password">Mot de passe :</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
            autoComplete="current-password"
          />
        </div>
      )}
      <button type="submit" disabled={loading} style={{ padding: '10px 20px' }}>
        {loading ? 'Connexion...' : 'Se connecter'}
      </button>
      {message && (
        <p
          style={{
            marginTop: '1rem',
            color: message.toLowerCase().includes('erreur') ? 'red' : 'green'
          }}
        >
          {message}
        </p>
      )}
    </form>
  );
}

export default App;


import React, { useState } from "react";
import { Typography, Fade, Button } from "@mui/material";

const TextTransitionExample = () => {
  const [textIndex, setTextIndex] = useState(0);
  const textArray = ["Hello, World!", "Welcome to React!", "Enjoy Animations!"];

  const handleNextText = () => {
    setTextIndex((prevIndex) => (prevIndex + 1) % textArray.length);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <Fade in={true} timeout={500} key={textIndex}>
        <Typography variant="h4" style={{ minHeight: "50px" }}>
          {textArray[textIndex]}
        </Typography>
      </Fade>
      <Button
        variant="contained"
        color="primary"
        onClick={handleNextText}
        style={{ marginTop: "20px" }}
      >
        Next Text
      </Button>
    </div>
  );
};

export default TextTransitionExample;


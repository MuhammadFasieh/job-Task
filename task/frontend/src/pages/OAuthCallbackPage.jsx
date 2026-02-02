import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Reads the URL fragment set by the backend after Keycloak login and stores it in AuthContext.

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const { setAuthFromOAuth } = useAuth();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get('accessToken');
    const email = params.get('email');
    const role = params.get('role');

    if (accessToken && email) {
      setAuthFromOAuth(accessToken, email, role || 'user');
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [navigate, setAuthFromOAuth]);

  return <div className="centered">Finishing OAuth login...</div>;
}


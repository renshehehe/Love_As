import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const OAuthCallback = ({ provider }) => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const errorParam = searchParams.get('error');

        // Check for OAuth errors
        if (errorParam) {
          throw new Error(`OAuth error: ${errorParam}`);
        }

        if (!code) {
          throw new Error('No authorization code received');
        }

        // Verify state parameter
        const savedState = sessionStorage.getItem(`oauth_state_${provider}`);
        if (state !== savedState) {
          throw new Error('State mismatch - possible CSRF attack');
        }

        // Send code to backend for token exchange
        const response = await api.post(`/auth/oauth/callback`, {
          provider,
          code,
          redirectUri: `${window.location.origin}/auth/${provider.toLowerCase()}/callback`
        });

        const { token, user } = response.data;

        // Store token and user
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        // Clear OAuth state
        sessionStorage.removeItem(`oauth_state_${provider}`);

        // Redirect to appropriate dashboard
        navigate(user.role === 'supplier' ? '/supplier/dashboard' : '/buyer/dashboard');
      } catch (err) {
        setError(err.message || 'OAuth login failed');
        setLoading(false);
      }
    };

    handleOAuthCallback();
  }, [searchParams, provider, navigate]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">LOVE-AS</h1>
        {loading ? (
          <>
            <p style={{ textAlign: 'center', color: '#666' }}>Processing {provider} login...</p>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <div className="spinner"></div>
            </div>
          </>
        ) : (
          <>
            <div className="error-message">{error}</div>
            <button 
              onClick={() => navigate('/login')}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '16px' }}
            >
              Back to Login
            </button>
          </>
        )}
      </div>

      <style>{`
        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #17a2b8;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default OAuthCallback;

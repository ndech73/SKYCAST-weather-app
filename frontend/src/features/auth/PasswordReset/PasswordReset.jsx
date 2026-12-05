import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DynamicBackground from '../../../components/common/DynamicBackground/index.js';
import { useWeather } from '../../../context/weatherContext.jsx';
import { authApi } from '../../../services/api/authApi.js';
import '../Login/Login.css';

const PasswordReset = () => {
  const [searchParams] = useSearchParams();
  const [token] = useState(() => searchParams.get('token') || '');
  const { isNight, conditionGroup, weatherCondition, activeCity } = useWeather();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState(token ? 'verifying' : 'ready');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return undefined;
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.hash}`
    );
    let active = true;
    authApi.verifyResetToken(token)
      .then(() => {
        if (active) setStatus('valid');
      })
      .catch((error) => {
        if (!active) return;
        setStatus('invalid');
        setMessage(error.message || 'This password reset link is invalid or expired.');
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleRequest = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const result = await authApi.requestPasswordReset(email.trim().toLowerCase());
      setMessage(result.message);
    } catch (error) {
      setMessage(error.message || 'Password reset is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setMessage('');
    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.resetPassword(token, password);
      setStatus('complete');
      setMessage(result.message);
    } catch (error) {
      setMessage(error.message || 'Unable to reset your password.');
    } finally {
      setLoading(false);
    }
  };

  const title = token ? 'Reset Your Password' : 'Forgot Your Password?';

  return (
    <div className={`login-container ${isNight ? 'auth-theme-night' : 'auth-theme-day'}`}>
      <DynamicBackground
        isNight={isNight}
        conditionGroup={conditionGroup}
        condition={weatherCondition}
      />
      <div className="login-card">
        <div className="auth-atmosphere-badge" title="Live Atmospheric Backdrop">
          <span>{activeCity} • {weatherCondition}</span>
        </div>
        <h1 className="login-title">SkyCast</h1>
        <p className="login-subtitle">{title}</p>

        {!token && (
          <form onSubmit={handleRequest} className="login-form">
            <p>Enter your account email and we’ll send a reset link if it matches an account.</p>
            <input
              type="email"
              className="login-input"
              autoComplete="email"
              maxLength={255}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email address"
            />
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        {token && status === 'verifying' && <p role="status">Verifying reset link...</p>}
        {token && status === 'valid' && (
          <form onSubmit={handleReset} className="login-form">
            <input
              type="password"
              className="login-input"
              autoComplete="new-password"
              minLength={8}
              maxLength={100}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="New password"
            />
            <input
              type="password"
              className="login-input"
              autoComplete="new-password"
              minLength={8}
              maxLength={100}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
            />
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        )}

        {token && status === 'valid' && message && <p role="alert">{message}</p>}
        {token && status === 'invalid' && <p role="alert">{message}</p>}
        {token && status === 'complete' && <p role="status">{message}</p>}
        {!token && message && <p role="status">{message}</p>}

        <p className="register-link"><Link to="/login">Back to sign in</Link></p>
      </div>
    </div>
  );
};

export default PasswordReset;

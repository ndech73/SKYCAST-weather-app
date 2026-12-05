import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { LuMapPin } from "react-icons/lu";
import DynamicBackground from "../../../components/common/DynamicBackground/index.js";
import { useWeather } from "../../../context/weatherContext.jsx";
import { useAuth } from "../../../context/authContext.jsx";
import { authApi } from "../../../services/api/authApi.js";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isNight, conditionGroup, weatherCondition, activeCity } = useWeather();
  const { refreshSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Enhanced password validation with special characters
  const validatePassword = (password) => {
    const requirements = {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
      noSpaces: !/\s/.test(password),
      maxLength: password.length <= 100
    };

    return requirements;
  };

  // Input validation
  const validateInputs = (email, password) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    if (!password) {
      return "Enter your password";
    }
    return "";
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    
    const validationError = validateInputs(email, password);
    if (validationError) {
      setMessage(validationError);
      return;
    }

    setLoading(true);

    try {
      await authApi.login(email.trim().toLowerCase(), password);
      if (!await refreshSession()) {
        setMessage("Your login succeeded, but the session could not be verified. Please try again.");
        return;
      }

      setMessage("Login successful! Redirecting...");
      const destination = location.state?.from?.pathname || "/home";
      setTimeout(() => navigate(destination, { replace: true }), 500);
    } catch (error) {
      console.error("Login error:", error);
      setMessage(error.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle password input changes
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    
    // Show requirements when user starts typing in password
    if (newPassword.length > 0 && !showPasswordRequirements) {
      setShowPasswordRequirements(true);
    } else if (newPassword.length === 0) {
      setShowPasswordRequirements(false);
    }
    
    if (message) setMessage("");
  };

  // Password strength indicator
  const getPasswordStrength = (password) => {
    if (password.length === 0) return { strength: 0, text: "" };
    
    const requirements = validatePassword(password);
    const metRequirements = Object.values(requirements).filter(Boolean).length;
    const totalRequirements = Object.keys(requirements).length - 1; // Exclude maxLength from calculation
    const strength = (metRequirements / totalRequirements) * 100;

    let text = "";
    if (strength < 40) text = "Weak";
    else if (strength < 70) text = "Medium";
    else if (strength < 90) text = "Strong";
    else text = "Very Strong";

    return { strength, text };
  };

  const passwordStrength = getPasswordStrength(password);
  const passwordRequirements = validatePassword(password);

  return (
    <div className={`login-container ${isNight ? "auth-theme-night" : "auth-theme-day"}`}>
      <DynamicBackground
        isNight={isNight}
        conditionGroup={conditionGroup}
        condition={weatherCondition}
      />

      <div className="login-card">
        <div className="auth-atmosphere-badge" title="Live Atmospheric Backdrop">
          <LuMapPin size={12} />
          <span>{activeCity} • {weatherCondition}</span>
        </div>
        <h1 className="login-title">SkyCast</h1>
        <p className="login-subtitle">Secure Sign In</p>

        <form onSubmit={handleLogin} className="login-form">
          <input 
            type="email" 
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
            required
            maxLength="100"
            autoComplete="email"
          />

          <div className="password-container">
            <div className="password-input-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                className="login-input password-input"
                required
                minLength="8"
                maxLength="100"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={togglePasswordVisibility}
                tabIndex={-1}
                style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                {showPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
              </button>
            </div>
            
            {password.length > 0 && (
              <div className="password-strength">
                <div 
                  className="strength-bar"
                  style={{ width: `${passwordStrength.strength}%` }}
                  data-strength={passwordStrength.text.toLowerCase()}
                ></div>
                <span className="strength-text">{passwordStrength.text}</span>
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <p className="forgot-password-link"><Link to="/forgot-password">Forgot your password?</Link></p>

        {message && (
          <p className={`login-message ${message.includes('successful') ? 'success-message' : 'error-message'}`}>
            {message}
          </p>
        )}

        {/* Password Requirements - Only show when user is typing password */}
        {showPasswordRequirements && (
          <div className="password-requirements">
            <p><strong>Password Requirements:</strong></p>
            <div className="requirement-list">
              <div className={`requirement-item ${passwordRequirements.minLength ? 'met' : 'unmet'}`}>
                {passwordRequirements.minLength ? '✓' : '•'} At least 8 characters
              </div>
              <div className={`requirement-item ${passwordRequirements.hasUpperCase ? 'met' : 'unmet'}`}>
                {passwordRequirements.hasUpperCase ? '✓' : '•'} One uppercase letter
              </div>
              <div className={`requirement-item ${passwordRequirements.hasLowerCase ? 'met' : 'unmet'}`}>
                {passwordRequirements.hasLowerCase ? '✓' : '•'} One lowercase letter
              </div>
              <div className={`requirement-item ${passwordRequirements.hasNumbers ? 'met' : 'unmet'}`}>
                {passwordRequirements.hasNumbers ? '✓' : '•'} One number
              </div>
              <div className={`requirement-item ${passwordRequirements.hasSpecialChar ? 'met' : 'unmet'}`}>
                {passwordRequirements.hasSpecialChar ? '✓' : '•'} One special character
              </div>
              <div className={`requirement-item ${passwordRequirements.noSpaces ? 'met' : 'unmet'}`}>
                {passwordRequirements.noSpaces ? '✓' : '•'} No spaces
              </div>
            </div>
          </div>
        )}

        {/* Register link */}
        <div className="register-link">
          <p>Don't have an account? <Link to="/register">Sign up here</Link></p>
        </div>
      </div>
    </div>
  );
}

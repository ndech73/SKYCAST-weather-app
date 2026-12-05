import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { LuMapPin } from "react-icons/lu";
import DynamicBackground from "../../../components/common/DynamicBackground/index.js";
import { useWeather } from "../../../context/weatherContext.jsx";
import { authApi } from "../../../services/api/authApi.js";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();
  const { isNight, conditionGroup, weatherCondition, activeCity } = useWeather();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const validateInputs = (data) => {
    const errors = [];

    if (!data.username.trim()) errors.push("Username is required");
    if (data.username.length < 3) errors.push("Username must be at least 3 characters long");
    if (data.username.length > 30) errors.push("Username must be less than 30 characters");
    if (!/^[a-zA-Z0-9_]+$/.test(data.username)) errors.push("Username can only contain letters, numbers, and underscores");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push("Please enter a valid email address");

    const passwordRequirements = validatePassword(data.password);
    if (!passwordRequirements.minLength) errors.push("Password must be at least 8 characters long");
    else if (!passwordRequirements.hasUpperCase) errors.push("Password must contain at least one uppercase letter");
    else if (!passwordRequirements.hasLowerCase) errors.push("Password must contain at least one lowercase letter");
    else if (!passwordRequirements.hasNumbers) errors.push("Password must contain at least one number");
    else if (!passwordRequirements.hasSpecialChar) errors.push("Password must contain at least one special character (!@#$%^&* etc.)");
    else if (!passwordRequirements.noSpaces) errors.push("Password cannot contain spaces");

    if (data.password !== data.confirmPassword) errors.push("Passwords do not match");

    const sqlInjectionPattern = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|OR|AND)\b|['";\\])/i;
    if (sqlInjectionPattern.test(data.email) || sqlInjectionPattern.test(data.password) || sqlInjectionPattern.test(data.username)) {
      errors.push("Invalid characters detected");
    }

    const xssPattern = /<script|javascript:|on\w+\s*=/i;
    if (xssPattern.test(data.email) || xssPattern.test(data.password) || xssPattern.test(data.username)) {
      errors.push("Invalid input detected");
    }

    return errors;
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if ((name === 'password' || name === 'confirmPassword') && value.length > 0) {
      setShowPasswordRequirements(true);
    } else if (name === 'password' && value.length === 0 && formData.confirmPassword.length === 0) {
      setShowPasswordRequirements(false);
    }

    if (message) setMessage("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!termsAccepted) {
      setMessage("Please agree to the Terms and Conditions to create an account.");
      return;
    }

    const validationErrors = validateInputs(formData);
    if (validationErrors.length > 0) {
      setMessage(validationErrors[0]);
      return;
    }

    setLoading(true);

    try {
      await authApi.register(
        formData.username,
        formData.email.trim().toLowerCase(),
        formData.password
      );
      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = (password) => {
    if (password.length === 0) return { strength: 0, text: "" };

    const requirements = validatePassword(password);
    const metRequirements = Object.values(requirements).filter(Boolean).length;
    const totalRequirements = Object.keys(requirements).length - 1;
    const strength = (metRequirements / totalRequirements) * 100;

    let text = strength < 40 ? "Weak" : strength < 70 ? "Medium" : strength < 90 ? "Strong" : "Very Strong";
    return { strength, text };
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const passwordRequirements = validatePassword(formData.password);

  return (
    <div className={`register-container ${isNight ? "auth-theme-night" : "auth-theme-day"}`}>
      <DynamicBackground
        isNight={isNight}
        conditionGroup={conditionGroup}
        condition={weatherCondition}
      />

      <div className="register-card">
        <div className="auth-atmosphere-badge" title="Live Atmospheric Backdrop">
          <LuMapPin size={12} />
          <span>{activeCity} • {weatherCondition}</span>
        </div>
        <h1 className="register-title">SkyCast</h1>
        <p className="register-subtitle">Create Your Account</p>

        <form onSubmit={handleRegister} className="register-form">
          <input type="text" name="username" placeholder="Username *" value={formData.username} onChange={handleChange} className="register-input" required minLength="3" maxLength="30" autoComplete="username" />

          <input type="email" name="email" placeholder="Email Address *" value={formData.email} onChange={handleChange} className="register-input" required maxLength="100" autoComplete="email" />

          <div className="password-container">
            <div className="password-input-wrapper">
              <input type={showPassword ? "text" : "password"} name="password" placeholder="Password *" value={formData.password} onChange={handleChange} className="register-input password-input" required minLength="8" maxLength="100" autoComplete="new-password" />
              <button type="button" className="password-toggle-btn" onClick={togglePasswordVisibility} tabIndex={-1} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>{showPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}</button>
            </div>
            {formData.password.length > 0 && (
              <div className="password-strength">
                <div className="strength-bar" style={{ width: `${passwordStrength.strength}%` }} data-strength={passwordStrength.text.toLowerCase()}></div>
                <span className="strength-text">{passwordStrength.text}</span>
              </div>
            )}
          </div>

          <div className="password-container">
            <div className="password-input-wrapper">
              <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="Confirm Password *" value={formData.confirmPassword} onChange={handleChange} className="register-input password-input" required minLength="8" maxLength="100" autoComplete="new-password" />
              <button type="button" className="password-toggle-btn" onClick={toggleConfirmPasswordVisibility} tabIndex={-1} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>{showConfirmPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}</button>
            </div>
          </div>

          <div className="register-terms">
            <details className="register-terms-details">
              <summary>Terms and Conditions</summary>
              <div className="register-terms-copy">
                <p>SkyCast provides weather information and forecasts for general use. Weather data can be delayed or inaccurate, so do not rely on it for emergencies or safety-critical decisions.</p>
                <p>You are responsible for keeping your account credentials secure and using the service lawfully. Do not misuse, disrupt, or attempt unauthorized access to SkyCast.</p>
                <p>The service is provided as available and may change or be temporarily unavailable. For questions, contact <a href="mailto:danielkamau.dev@gmail.com">danielkamau.dev@gmail.com</a>.</p>
              </div>
            </details>
            <label className="terms-consent">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={termsAccepted}
                required
                onInvalid={(event) => {
                  event.preventDefault();
                  setMessage("Please agree to the Terms and Conditions to create an account.");
                }}
                onChange={(event) => {
                  setTermsAccepted(event.target.checked);
                  if (message) setMessage("");
                }}
              />
              <span>I have read and agree to the Terms and Conditions.</span>
            </label>
          </div>

          <button type="submit" className="register-btn" disabled={loading}>{loading ? "Creating Account..." : "Create Account"}</button>
          
        </form>

        {message && <p className={`register-message ${message.includes('successful') ? 'success-message' : 'error-message'}`}>{message}</p>}

        {showPasswordRequirements && (
          <div className="password-requirements">
            <p><strong>Password Requirements:</strong></p>
            <div className="requirement-list">
              <div className={`requirement-item ${passwordRequirements.minLength ? 'met' : 'unmet'}`}>{passwordRequirements.minLength ? '✓' : '•'} At least 8 characters</div>
              <div className={`requirement-item ${passwordRequirements.hasUpperCase ? 'met' : 'unmet'}`}>{passwordRequirements.hasUpperCase ? '✓' : '•'} One uppercase letter</div>
              <div className={`requirement-item ${passwordRequirements.hasLowerCase ? 'met' : 'unmet'}`}>{passwordRequirements.hasLowerCase ? '✓' : '•'} One lowercase letter</div>
              <div className={`requirement-item ${passwordRequirements.hasNumbers ? 'met' : 'unmet'}`}>{passwordRequirements.hasNumbers ? '✓' : '•'} One number</div>
              <div className={`requirement-item ${passwordRequirements.hasSpecialChar ? 'met' : 'unmet'}`}>{passwordRequirements.hasSpecialChar ? '✓' : '•'} One special character</div>
              <div className={`requirement-item ${passwordRequirements.noSpaces ? 'met' : 'unmet'}`}>{passwordRequirements.noSpaces ? '✓' : '•'} No spaces</div>
              <div className={`requirement-item ${(formData.password === formData.confirmPassword && formData.confirmPassword.length > 0) ? 'met' : 'unmet'}`}>{(formData.password === formData.confirmPassword && formData.confirmPassword.length > 0) ? '✓' : '•'} Passwords match</div>
            </div>
          </div>
        )}

        <div className="login-link">
          <p>Already have an account? <Link to="/login">Sign in here</Link></p>
        </div>
      </div>
    </div>
  );
}

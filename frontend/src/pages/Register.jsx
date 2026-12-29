import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

const REGISTER_VISUAL =
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85';

export default function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (form.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      });
      toast.success(`Welcome to CraveOps, ${user.fullName.split(' ')[0]}!`);
      navigate('/restaurants', { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page page-enter">
      <div className="auth-visual">
        <img src={REGISTER_VISUAL} alt="Artisan wood-fired plates prepared fresh in the kitchen" />
        <div className="auth-visual-overlay">
          <blockquote>
            “Join thousands of diners exploring local independent kitchens with effortless tracking.”
          </blockquote>
          <span style={{ fontSize: '0.9rem', color: '#DCE0D6' }}>Seasonal · Curated · Reliable</span>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <span className="eyebrow">Get started</span>
          <h1>Create your account</h1>
          <p className="auth-subtitle">
            Order from curated kitchens, save delivery addresses, and track every order live.
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">Full name</label>
              <input
                id="reg-name"
                name="fullName"
                type="text"
                className="form-input"
                autoComplete="name"
                placeholder="Maya Lin"
                value={form.fullName}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'reg-name-err' : undefined}
                required
              />
              {fieldErrors.fullName && <span id="reg-name-err" className="form-error">{fieldErrors.fullName}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">Email address</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className="form-input"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  placeholder="maya@example.com"
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'reg-email-err' : undefined}
                  required
                />
                {fieldErrors.email && <span id="reg-email-err" className="form-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone" className="form-label">Phone (optional)</label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  autoComplete="tel"
                  placeholder="+1 512 555 0190"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">Password</label>
              <span id="reg-pwd-hint" className="form-hint">Minimum 8 characters.</span>
              <div className="password-field">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  autoComplete="new-password"
                  placeholder="Create a secure password"
                  value={form.password}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'reg-pwd-hint reg-pwd-err' : 'reg-pwd-hint'}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password && <span id="reg-pwd-err" className="form-error">{fieldErrors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm" className="form-label">Confirm password</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? 'reg-confirm-err' : undefined}
                required
              />
              {fieldErrors.confirmPassword && <span id="reg-confirm-err" className="form-error">{fieldErrors.confirmPassword}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={submitting}>
              <span>{submitting ? 'Creating account…' : 'Create account'}</span>
              {!submitting && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

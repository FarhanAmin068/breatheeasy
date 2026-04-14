import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveUser } from '../utils/sessionStorage';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    saveUser({ email: form.email, name: form.name });
    navigate('/dashboard');
  };

  return (
    <div className="auth-layout">
      <div className="auth-bg-orbs">
        <div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" />
      </div>
      <div className="auth-container">
        <Link to="/" className="back-link">← Back to Home</Link>
        <div className="auth-card">
          <div className="auth-brand">
            <span className="auth-logo">🌬️</span>
            <h1>Join BreatheEasy</h1>
            <p>Create your account and start your wellness journey</p>
          </div>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-group">
              <label htmlFor="fullname">Full Name</label>
              <input id="fullname" type="text" placeholder="John Doe"
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="field-group">
              <label htmlFor="reg-email">Email Address</label>
              <input id="reg-email" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="field-group">
              <label htmlFor="reg-password">Password</label>
              <input id="reg-password" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <div className="field-group">
              <label htmlFor="confirm-password">Confirm Password</label>
              <input id="confirm-password" type="password" placeholder="••••••••"
                value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} />
            </div>
            <label className="check-label terms-check">
              <input type="checkbox" required />
              I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
            </label>
            <button type="submit" className="btn-auth">Create Account</button>
          </form>
          <div className="auth-divider"><span>Or sign up with</span></div>
          <div className="social-btns">
            <button className="social-btn" onClick={handleSubmit}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/></svg>
              Google
            </button>
            <button className="social-btn" onClick={handleSubmit}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg>
              GitHub
            </button>
          </div>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in here</Link></p>
        </div>
        <p className="auth-legal">Creating an account means you agree to our Terms and Privacy Policy</p>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, MessageCircle, Lock, User, ArrowRight, ShieldAlert, KeyRound, Smartphone } from 'lucide-react';

export default function Login() {
  const { loginUser, registerUser, setView, addToast } = useApp();
  
  // Modes: 'signin' | 'signup' | 'otp' | 'forgot'
  const [mode, setMode] = useState('signin');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Customer');
  
  // Registration extras
  const [isAlumni, setIsAlumni] = useState(false);
  const [isMinister, setIsMinister] = useState(false);
  const [vendorDesc, setVendorDesc] = useState('');
  
  // OTP code inputs
  const [otpVal, setOtpVal] = useState(['', '', '', '']);
  const MOCK_OTP = '8899';

  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isResetDone, setIsResetDone] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: email, 2: password reset

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      loginUser(email, name || email.split('@')[0], role);
    }, 1000);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !name || !password) {
      setError('Please fill in all registration fields.');
      return;
    }

    // Restriction check: Academy applicants must be verified ministers or Healing School alumni
    if (role === 'Academy Applicant' && !isAlumni && !isMinister) {
      setError('Academy applicants must be verified ministers or Healing School alumni.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Move to OTP verification step
      setMode('otp');
      addToast('Mock OTP verification code "8899" sent to email.', 'info');
    }, 1000);
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setError('');
    const fullOtp = otpVal.join('');
    
    if (fullOtp.length !== 4) {
      setError('Please enter a 4-digit code.');
      return;
    }

    if (fullOtp !== MOCK_OTP) {
      setError('Invalid code. Hint: Use 8899.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      registerUser(email, name, role, {
        isAcademyVerified: role === 'Academy Applicant',
        description: vendorDesc
      });
    }, 1000);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (resetStep === 1) {
      if (!forgotEmail) {
        setError('Please enter your email.');
        return;
      }
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setResetStep(2);
        addToast('Verification code verified. Please set a new password.', 'success');
      }, 1000);
    } else {
      if (!newPassword || newPassword.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setIsResetDone(true);
        addToast('Password reset successful! You can now log in.', 'success');
      }, 1000);
    }
  };

  const handleOtpInput = (index, value) => {
    if (value.length > 1) return;
    const nextOtp = [...otpVal];
    nextOtp[index] = value;
    setOtpVal(nextOtp);

    // Autofocus next input
    if (value !== '' && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  // Render sub-screens
  if (mode === 'otp') {
    return (
      <div className="login-container">
        <div className="login-card glass-panel text-center">
          <div className="logo-badge secure">
            <KeyRound size={32} color="#fff" />
          </div>
          <h2>Verify Account</h2>
          <p>We sent a 4-digit OTP code to <strong>{email}</strong>.</p>
          <p className="otp-hint">Hint: Enter <strong>8899</strong> to bypass.</p>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleVerifyOTP} className="otp-form">
            <div className="otp-inputs">
              {otpVal.map((val, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="text"
                  maxLength="1"
                  className="input-field otp-box"
                  value={val}
                  onChange={(e) => handleOtpInput(idx, e.target.value)}
                />
              ))}
            </div>

            <button type="submit" className="btn btn-primary login-submit" disabled={isLoading}>
              {isLoading ? <span className="spinner"></span> : 'Verify & Register'}
            </button>
          </form>

          <button 
            type="button" 
            className="btn-link mt-4" 
            onClick={() => { setMode('signup'); setOtpVal(['','','','']); }}
          >
            Back to Sign Up
          </button>
        </div>
        <style>{`
          .text-center { text-align: center; display: flex; flex-direction: column; align-items: center; }
          .logo-badge.secure { background: linear-gradient(135deg, var(--secondary) 0%, #a21caf 100%); }
          .otp-hint { font-size: 0.8rem; color: var(--accent); margin-top: -8px; margin-bottom: 20px; }
          .otp-form { width: 100%; }
          .otp-inputs { display: flex; justify-content: center; gap: 16px; margin: 24px 0; }
          .otp-box { width: 50px; height: 50px; text-align: center; font-size: 1.5rem; font-weight: 700; border-radius: 8px; }
          .mt-4 { margin-top: 20px; }
        `}</style>
      </div>
    );
  }

  if (mode === 'forgot') {
    return (
      <div className="login-container">
        <div className="login-card glass-panel text-center">
          <div className="logo-badge secure">
            <Lock size={32} color="#fff" />
          </div>
          <h2>Reset Password</h2>
          
          {isResetDone ? (
            <div className="reset-success">
              <p className="success-text">Your password has been reset successfully.</p>
              <button 
                type="button" 
                className="btn btn-primary mt-4 w-full"
                onClick={() => {
                  setMode('signin');
                  setIsResetDone(false);
                  setResetStep(1);
                  setForgotEmail('');
                  setNewPassword('');
                }}
              >
                Go to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotSubmit} className="login-form mt-4 w-full">
              {error && <div className="login-error">{error}</div>}
              
              {resetStep === 1 ? (
                <div className="form-group text-left">
                  <label className="input-label" htmlFor="forgotEmailAddr">Enter your Email</label>
                  <div className="input-wrapper">
                    <Mail size={18} className="input-icon" />
                    <input
                      id="forgotEmailAddr"
                      type="email"
                      className="input-field pl-10"
                      placeholder="e.g. sharon@example.com"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="form-group text-left">
                  <label className="input-label" htmlFor="newPassVal">New Password</label>
                  <div className="input-wrapper">
                    <Lock size={18} className="input-icon" />
                    <input
                      id="newPassVal"
                      type="password"
                      className="input-field pl-10"
                      placeholder="••••••••"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary login-submit" disabled={isLoading}>
                {isLoading ? <span className="spinner"></span> : resetStep === 1 ? 'Send Reset Link' : 'Save Password'}
              </button>
            </form>
          )}

          <button 
            type="button" 
            className="btn-link mt-4" 
            onClick={() => { setMode('signin'); setResetStep(1); }}
          >
            Back to Sign In
          </button>
        </div>
        <style>{`
          .text-left { text-align: left; }
          .w-full { width: 100%; }
          .pl-10 { padding-left: 44px !important; }
          .success-text { color: #34d399; font-size: 0.95rem; margin-top: 10px; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card glass-panel">
        {/* Header */}
        <div className="login-header">
          <div className="logo-badge">
            <MessageCircle size={32} color="#fff" />
          </div>
          <h2>{mode === 'signin' ? 'Welcome Back' : 'Create Account'}</h2>
          <p>
            {mode === 'signin' 
              ? 'Access the KingsCart multi-vendor marketplace.' 
              : 'Join the global community of buyers and merchants.'}
          </p>
        </div>

        {error && <div className="login-error">{error}</div>}

        {/* Auth form */}
        <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp} className="login-form">
          <div className="form-group">
            <label className="input-label" htmlFor="authEmail">Email Address</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                id="authEmail"
                type="email"
                className="input-field pl-10"
                placeholder="sharon@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label className="input-label" htmlFor="authName">Full Name</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  id="authName"
                  type="text"
                  className="input-field pl-10"
                  placeholder="Sharon Kingsley"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="input-label" htmlFor="authPass">Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                id="authPass"
                type="password"
                className="input-field pl-10"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Role selection & Restrictions */}
          <div className="form-group">
            <label className="input-label" htmlFor="authRole">Signing in as</label>
            <select
              id="authRole"
              className="input-field"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Customer">Customer (Buyer)</option>
              <option value="Vendor">Vendor (Seller)</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Category Admin">Category Admin</option>
              <option value="Support Agent">Support Agent</option>
              <option value="Academy Applicant">Academy Applicant (Healing School)</option>
            </select>
          </div>

          {/* Conditional Fields based on Roles */}
          {mode === 'signup' && role === 'Academy Applicant' && (
            <div className="academy-restriction-card glass-panel">
              <ShieldAlert size={16} className="alert-icon" />
              <div>
                <p className="restriction-title">Academy restriction policies</p>
                <span className="restriction-desc">This profile is restricted to verified ministers and Healing School alumni. Please check the qualifying criteria below:</span>
                
                <div className="check-row">
                  <input
                    type="checkbox"
                    id="chkAlumni"
                    checked={isAlumni}
                    onChange={(e) => setIsAlumni(e.target.checked)}
                  />
                  <label htmlFor="chkAlumni">I am a Healing School alumnus</label>
                </div>
                <div className="check-row">
                  <input
                    type="checkbox"
                    id="chkMinister"
                    checked={isMinister}
                    onChange={(e) => setIsMinister(e.target.checked)}
                  />
                  <label htmlFor="chkMinister">I am an active ordained minister</label>
                </div>
              </div>
            </div>
          )}

          {mode === 'signup' && role === 'Vendor' && (
            <div className="form-group">
              <label className="input-label" htmlFor="authVendorDesc">Shop description</label>
              <textarea
                id="authVendorDesc"
                className="input-field"
                rows="2"
                placeholder="e.g. Retailer of luxury leather cases and duffle luggage."
                value={vendorDesc}
                onChange={(e) => setVendorDesc(e.target.value)}
              />
            </div>
          )}

          {mode === 'signin' && (
            <div className="forgot-pass-row">
              <button type="button" className="btn-link text-sm" onClick={() => setMode('forgot')}>
                Forgot Password?
              </button>
            </div>
          )}

          <button type="submit" className="btn btn-primary login-submit" disabled={isLoading}>
            {isLoading ? (
              <span className="spinner"></span>
            ) : (
              <>
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Social logins */}
        <div className="social-divider">
          <span>Or connect using</span>
        </div>
        <div className="social-grid">
          <button className="social-btn google-btn" onClick={() => addToast('Google OAuth request simulation initiated.', 'info')}>
            <span className="social-icon-mock">G</span> Google
          </button>
          <button className="social-btn facebook-btn" onClick={() => addToast('Facebook OAuth request simulation initiated.', 'info')}>
            <span className="social-icon-mock">F</span> Facebook
          </button>
          <button className="social-btn apple-btn" onClick={() => addToast('Apple OAuth request simulation initiated.', 'info')}>
            <span className="social-icon-mock">A</span> Apple
          </button>
        </div>

        {/* Footer toggles */}
        <div className="login-footer">
          {mode === 'signin' ? (
            <p>
              Don't have an account?{' '}
              <button type="button" className="btn-link font-semibold" onClick={() => { setMode('signup'); setError(''); }}>
                Sign Up
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button type="button" className="btn-link font-semibold" onClick={() => { setMode('signin'); setError(''); }}>
                Sign In
              </button>
            </p>
          )}
          <button type="button" className="btn-link mt-2 text-sm block mx-auto" onClick={() => setView('marketplace')}>
            Browse as Guest
          </button>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px 24px;
          flex: 1;
        }

        .login-card {
          width: 100%;
          max-width: 480px;
          padding: 36px 32px;
          border-radius: var(--radius-lg);
        }

        .login-header {
          text-align: center;
          margin-bottom: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-badge {
          width: 60px;
          height: 60px;
          border-radius: 18px;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          box-shadow: var(--shadow-glow);
        }

        .login-header h2 {
          font-size: 1.6rem;
          margin-bottom: 4px;
        }

        .login-header p {
          color: var(--text-secondary);
          font-size: 0.88rem;
          line-height: 1.4;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          text-align: left;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .pl-10 {
          padding-left: 44px !important;
        }

        .forgot-pass-row {
          text-align: right;
          margin-top: -6px;
        }

        .text-sm { font-size: 0.82rem; }
        .font-semibold { font-weight: 600; }
        .mt-2 { margin-top: 8px; }
        .block { display: block; }
        .mx-auto { margin-left: auto; margin-right: auto; }

        .academy-restriction-card {
          padding: 16px;
          background: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.15);
          display: flex;
          gap: 12px;
          text-align: left;
        }

        .alert-icon {
          color: #ef4444;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .restriction-title {
          font-weight: 700;
          color: #fca5a5;
          font-size: 0.88rem;
          margin-bottom: 4px;
        }

        .restriction-desc {
          display: block;
          font-size: 0.78rem;
          color: var(--text-secondary);
          line-height: 1.3;
          margin-bottom: 12px;
        }

        .check-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .check-row input {
          cursor: pointer;
        }

        .check-row label {
          font-size: 0.8rem;
          color: var(--text-primary);
          cursor: pointer;
          user-select: none;
        }

        /* Social dividers */
        .social-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 24px 0 16px;
          color: var(--text-muted);
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .social-divider::before, .social-divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid var(--border-glass);
        }

        .social-divider::before { margin-right: 12px; }
        .social-divider::after { margin-left: 12px; }

        .social-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }

        .social-btn {
          padding: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 0.82rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all var(--transition-fast);
        }

        .social-btn:hover {
          color: var(--text-white);
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.15);
          transform: translateY(-1px);
        }

        .social-icon-mock {
          font-weight: 800;
          color: var(--primary-light);
        }

        .login-footer {
          text-align: center;
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .login-footer p {
          margin-bottom: 4px;
        }
      `}</style>
    </div>
  );
}

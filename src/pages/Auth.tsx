import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Phone, User, MapPin, KeyRound } from 'lucide-react';

export const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState<'RENTER' | 'OWNER'>('RENTER');

  // Verification State
  const [showVerify, setShowVerify] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyEmailAddr, setVerifyEmailAddr] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login, register, verifyEmail } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        navigate('/dashboard');
      } else {
        const data = await register({
          email,
          password,
          full_name: fullName,
          phone,
          city,
          role,
        });
        setVerifyEmailAddr(email);
        setShowVerify(true);
        setMessage(`Registration successful! Code: ${data.verification_code}`);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      await verifyEmail(verifyEmailAddr, verifyCode);
      setMessage('Email verified successfully! You can now log in.');
      setShowVerify(false);
      setIsLogin(true);
      // Clean password for safety, but auto-fill email
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
      {showVerify ? (
        // Email Verification Box
        <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--success-color)',
            margin: '0 auto 24px auto'
          }}>
            <ShieldCheck size={32} />
          </div>
          
          <h2 style={{ fontSize: '24px', marginBottom: '12px' }}>Verify Your Email</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', marginBottom: '30px' }}>
            We've sent a 6-digit verification code to <strong style={{ color: 'white' }}>{verifyEmailAddr}</strong>. Enter it below to activate your account.
          </p>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--danger-color)', fontSize: '13px', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--success-color)', fontSize: '13px', marginBottom: '20px' }}>
              {message}
            </div>
          )}

          <form onSubmit={handleVerify}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>VERIFICATION CODE</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <KeyRound size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="123456" 
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  style={{ width: '100%', paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '15px' }}>
              {loading ? 'Verifying...' : 'Verify Account'}
            </button>
          </form>
        </div>
      ) : (
        // Login / Register Form
        <div className="glass" style={{ padding: '40px' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '8px', textAlign: 'center' }}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', marginBottom: '32px' }}>
            {isLogin ? 'Sign in to access your Stashly account.' : 'Join your local rental marketplace today.'}
          </p>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--danger-color)', fontSize: '13px', marginBottom: '24px' }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--success-color)', fontSize: '13px', marginBottom: '24px' }}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {!isLogin && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>FULL NAME</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <User size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                    <input 
                      type="text" 
                      placeholder="Alice Owner" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>PHONE (10 DIGITS)</label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Phone size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                      <input 
                        type="tel" 
                        pattern="[0-9]{10}"
                        maxLength={10}
                        placeholder="9998887776" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ width: '100%', paddingLeft: '40px' }}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>CITY</label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <MapPin size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                      <input 
                        type="text" 
                        placeholder="San Francisco" 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        style={{ width: '100%', paddingLeft: '40px' }}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>ACCOUNT ROLE</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <label className="glass" style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      border: role === 'RENTER' ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                      fontWeight: '600'
                    }}>
                      <input 
                        type="radio" 
                        name="role" 
                        checked={role === 'RENTER'} 
                        onChange={() => setRole('RENTER')}
                        style={{ display: 'none' }}
                      />
                      Renter
                    </label>

                    <label className="glass" style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      border: role === 'OWNER' ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                      fontWeight: '600'
                    }}>
                      <input 
                        type="radio" 
                        name="role" 
                        checked={role === 'OWNER'} 
                        onChange={() => setRole('OWNER')}
                        style={{ display: 'none' }}
                      />
                      Owner
                    </label>
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>EMAIL ADDRESS</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  placeholder="user@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>PASSWORD</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '15px', marginTop: '10px' }}>
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setMessage(null);
              }}
              style={{ background: 'transparent', color: 'var(--primary-color)', fontSize: '13px', fontWeight: '700' }}
            >
              {isLogin ? 'Create one' : 'Sign In'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

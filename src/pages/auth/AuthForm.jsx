import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AuthForm({ initialMode = 'login', onSuccess }) {
  const { login, signup, switchDemoAccount, demoAccounts } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const signingUp = initialMode === 'signup';

  function finish() {
    if (onSuccess) onSuccess();
    else navigate('/profile', { replace: true });
  }

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = fields.get('email').trim().toLowerCase();
    const password = fields.get('password');

    setError('');
    setPending(true);
    try {
      if (signingUp) {
        const name = fields.get('name').trim();
        if (!name) throw new Error('Enter your name.');
        await signup({ name, email, password });
      } else {
        await login(email, password);
      }
      finish();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="account-form" onSubmit={submit}>
      {signingUp && (
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" minLength={signingUp ? 8 : undefined}
          autoComplete={signingUp ? 'new-password' : 'current-password'} required />
      </label>
      {signingUp && <small>Use at least 8 characters.</small>}
      {error && <p role="alert" className="account-error">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Please wait…' : signingUp ? 'Create account' : 'Log in'}
      </button>
      {!signingUp && (
        <button type="button" className="btn btn-outline" disabled={pending} onClick={() => {
          switchDemoAccount(demoAccounts[0].id);
          finish();
        }}>
          Try a sample account
        </button>
      )}
    </form>
  );
}

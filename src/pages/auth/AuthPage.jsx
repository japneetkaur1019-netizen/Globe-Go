import { Link } from 'react-router-dom';
import AuthForm from './AuthForm.jsx';
import './Account.css';

export default function AuthPage({ mode }) {
  const signup = mode === 'signup';

  return (
    <section className="account-page" aria-labelledby="account-title">
      <h1 id="account-title">{signup ? 'Create an account' : 'Log in to GlobeGo'}</h1>
      <p>Demo accounts are saved in this browser. Use a test email and password.</p>
      <AuthForm key={mode} initialMode={mode} />
      <p>
        {signup ? 'Already have an account? ' : 'New to GlobeGo? '}
        <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link>
      </p>
    </section>
  );
}

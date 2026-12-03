import { Link, useNavigate } from 'react-router-dom';
import { Field, Logo, Note } from '../components/ui.jsx';

function AuthCard({ eyebrow, title, fields, submit, alt }) {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 py-10">
      <Link to="/" className="absolute top-6 left-7 flex items-center gap-2.5 text-ink no-underline">
        <Logo size={32} />
        <span className="text-xs font-bold tracking-[0.08em]">SOLUM</span>
      </Link>
      {/* shortcut: no account backend yet, so submitting just opens the app */}
      <form onSubmit={(e) => { e.preventDefault(); navigate('/overview'); }}
        className="flex w-full max-w-[400px] flex-col gap-[22px] border border-line bg-card px-8 py-9">
        <div className="flex flex-col gap-2.5">
          <span className="font-mono text-[10px] tracking-[0.14em] text-moss">{eyebrow}</span>
          <h1 className="m-0 font-serif text-[34px] leading-[1.05] tracking-[-0.02em] text-head">{title}</h1>
        </div>
        <div className="flex flex-col gap-3.5">{fields.map((f) => <Field key={f.name} {...f} />)}</div>
        <button type="submit" className="flex h-12 items-center justify-center rounded-[3px] border-0 bg-forest text-sm font-medium text-paper">{submit}</button>
        <div className="text-center text-[13px] text-body">{alt}</div>
        <Note className="px-3! py-2.5! text-[11.5px]!">Accounts are not checked yet — any entry opens the app.</Note>
      </form>
    </div>
  );
}

export function Login() {
  return (
    <AuthCard eyebrow="SIGN IN · SOLUM" title="Welcome back" submit="Log in"
      fields={[
        { label: 'EMAIL', type: 'email', name: 'email', placeholder: 'you@example.com' },
        { label: 'PASSWORD', type: 'password', name: 'password', placeholder: '••••••••' },
      ]}
      alt={<>No account yet? <Link to="/register" className="font-medium">Register</Link></>} />
  );
}

export function Register() {
  return (
    <AuthCard eyebrow="REGISTER · SOLUM" title="Create your account" submit="Create account"
      fields={[
        { label: 'NAME', type: 'text', name: 'name', placeholder: 'Full name' },
        { label: 'EMAIL', type: 'email', name: 'email', placeholder: 'you@example.com' },
        { label: 'PASSWORD', type: 'password', name: 'password', placeholder: 'Choose a password' },
      ]}
      alt={<>Already registered? <Link to="/login" className="font-medium">Log in</Link></>} />
  );
}

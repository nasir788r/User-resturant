import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChefHat } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const [retryAt, setRetryAt] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current || Date.now() < retryAt) return;
    submitting.current = true;
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.message);
      if (err.retryAfterMs) { setRetryAt(Date.now() + err.retryAfterMs); window.setTimeout(() => setRetryAt(0), err.retryAfterMs); }
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#F97316] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <ChefHat className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#171717]">Welcome back</h1>
          <p className="text-[#78716C] mt-1">Sign in to your ZaykaOS account</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-sm border border-[#171717]/5 space-y-5">
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}
          <Input label="Email" type="email" autoComplete="username" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          <Input label="Password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-[#F97316] hover:underline">Forgot password?</Link>
          </div>
          <Button type="submit" className="w-full" loading={loading} disabled={Boolean(retryAt)}>Sign In</Button>
          <p className="text-center text-sm text-[#78716C]">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[#F97316] font-semibold hover:underline">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

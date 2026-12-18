import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Logo from '../components/Logo';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password required'),
});

const LoginPage = () => {
  const { login, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  if (authLoading) return <LoadingSpinner size="lg" className="min-h-screen" />;
  if (isAdmin) return <Navigate to="/admin" replace />;

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      await login(data.email, data.password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Admin Login" description="Admin login for Hotel Shiv Ganga Retreat." noindex />
      <section className="min-h-screen flex items-center justify-center bg-teal-gradient p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-premium p-8">
          <div className="text-center mb-8">
            <Logo size="xl" linkTo="/" className="mx-auto mb-4 shadow-premium" />
            <h1 className="text-2xl font-display font-bold text-teal-900">Admin Login</h1>
            <p className="text-gray-500 text-sm mt-1">Hotel Shiv Ganga Retreat</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label-field">Email</label>
              <input {...register('email')} type="email" className="input-field" />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label-field">Password</label>
              <input {...register('password')} type="password" className="input-field" />
              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>
            {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <LoadingSpinner size="sm" /> : 'Sign In'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default LoginPage;

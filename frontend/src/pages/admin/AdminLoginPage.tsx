import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { firebaseAuth } from '../../lib/firebase';
import { SealMark } from '../../components/SealMark';

interface LoginFormValues {
  email: string;
  password: string;
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  const onSubmit = handleSubmit(async (values) => {
    if (!firebaseAuth) return;
    setErrorGeneral(null);
    try {
      await signInWithEmailAndPassword(firebaseAuth, values.email, values.password);
      navigate('/admin');
    } catch {
      // No distinguimos auth/wrong-password de auth/user-not-found: mensaje genérico por seguridad
      setErrorGeneral('Usuario o contraseña incorrectos');
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-radial-vignette px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <SealMark size={48} />
          <p className="mt-4 text-xs tracking-widest2 uppercase text-gold">Panel administrativo</p>
          <h1 className="font-display text-2xl mt-1">RYU POOL CLUB</h1>
        </div>

        {!firebaseAuth ? (
          <p role="alert" className="border border-accent/40 p-4 text-sm text-textSecondary">
            Firebase Authentication no está configurado todavía. Completa{' '}
            <code className="text-textPrimary">frontend/.env</code> con las credenciales del proyecto Firebase (ver
            README) para poder iniciar sesión.
          </p>
        ) : (
          <form onSubmit={onSubmit} noValidate aria-label="Formulario de inicio de sesión" className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs tracking-wideish uppercase text-textSecondary mb-2">
                Correo
              </label>
              <input
                id="email"
                type="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className="w-full bg-surface border border-border focus:border-gold rounded-none p-3 text-textPrimary transition-colors"
                {...register('email', { required: 'Ingresa tu correo' })}
              />
              {errors.email && (
                <p id="email-error" role="alert" className="text-accent text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="block text-xs tracking-wideish uppercase text-textSecondary mb-2">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                aria-invalid={!!errors.password}
                className="w-full bg-surface border border-border focus:border-gold rounded-none p-3 text-textPrimary transition-colors"
                {...register('password', { required: 'Ingresa tu contraseña', minLength: 8 })}
              />
            </div>
            {errorGeneral && (
              <p role="alert" className="text-accent text-sm">
                {errorGeneral}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-textPrimary tracking-wideish uppercase text-sm py-3 transition-colors"
            >
              {isSubmitting ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

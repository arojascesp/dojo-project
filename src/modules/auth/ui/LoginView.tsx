import { useState } from 'react';
import { Shield } from 'lucide-react';
import { useAuth } from '../application/AuthContext';
import { AuthService } from '../services/auth.service';
import { useTranslation } from 'react-i18next';

export const LoginView = () => {
  const { login } = useAuth();
  const { t, i18n } = useTranslation();
  const [isLoginFlow, setIsLoginFlow] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (!isLoginFlow) {
        if (password !== confirmPassword) {
          setError(t('auth.errorMismatch'));
          setIsLoading(false);
          return;
        }
        await AuthService.register({ name, email, password });
      }
      
      const { token, user } = await AuthService.login(email, password);
      login(token, user);
    } catch (err: any) {
      setError(err.message || t('auth.errorFail'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFlow = () => {
    setIsLoginFlow(!isLoginFlow);
    setError(null);
    setConfirmPassword('');
  };

  return (
    <div className="glass-card p-6 md:p-10 relative">
      <button 
        onClick={() => i18n.changeLanguage(i18n.language.startsWith('en') ? 'es' : 'en')}
        className="absolute top-4 right-4 text-xs bg-white/10 hover:bg-white/20 transition-colors border-none text-gray-300 px-2 py-1 rounded cursor-pointer focus:outline-none focus-visible:ring focus-visible:ring-gray-300"
        type="button"
        aria-label={t('nav.changeLanguage', 'Cambiar idioma')}
      >
        {i18n.language.startsWith('en') ? 'ES' : 'EN'}
      </button>

      <div className="text-center mb-8">
        <Shield size={48} className="mx-auto mb-4 text-[#d21919]" aria-hidden="true" />
        <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">{t('auth.title')}</h1>
        <p className="text-gray-400 text-xs font-bold tracking-widest uppercase">
          {isLoginFlow ? t('auth.subtitleLogin') : t('auth.subtitleRegister')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && <div className="text-red-400 text-center text-sm">{error}</div>}

        {!isLoginFlow && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium text-gray-300">{t('auth.name')}</label>
            <input
              id="name"
              type="text"
              className="input-premium"
              placeholder={t('auth.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={!isLoginFlow}
              disabled={isLoading}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-gray-300">{t('auth.email')}</label>
          <input
            id="email"
            type="email"
            className="input-premium"
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-gray-300">{t('auth.password')}</label>
          <input
            id="password"
            type="password"
            className="input-premium"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
            minLength={8}
          />
        </div>

        {!isLoginFlow && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-300">{t('auth.confirmPassword')}</label>
            <input
              id="confirmPassword"
              type="password"
              className="input-premium"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required={!isLoginFlow}
              disabled={isLoading}
              minLength={8}
            />
          </div>
        )}

        <button 
          type="submit" 
          className="btn-premium w-full mt-4" 
          disabled={isLoading}
        >
          {isLoading ? t('auth.btnProcessing') : (isLoginFlow ? t('auth.btnEnter') : t('auth.btnJoin'))}
        </button>

        <div className="text-center mt-4">
          <button 
            type="button" 
            onClick={toggleFlow}
            className="bg-transparent border-none text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest cursor-pointer focus:outline-none focus-visible:ring focus-visible:ring-red-500 rounded-sm"
            disabled={isLoading}
          >
            {isLoginFlow ? t('auth.toggleToRegister') : t('auth.toggleToLogin')}
          </button>
        </div>
      </form>
    </div>
  );
};

import { LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../modules/auth/application/AuthContext';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { t, i18n } = useTranslation();

  if (!isAuthenticated || !user) return null;

  const toggleLang = () => i18n.changeLanguage(i18n.language.startsWith('en') ? 'es' : 'en');

  return (
    <nav className="flex flex-col md:flex-row justify-between items-center gap-4 px-4 md:px-8 py-4 border-b border-white/10 bg-white/5 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-8">
        <h2 className="m-0 text-blue-500 font-medium text-2xl">Dojo</h2>
        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-200 transition-colors no-underline">
            {t('nav.dashboard')}
          </Link>
          <Link to="/sessions" className="text-gray-400 hover:text-gray-200 transition-colors no-underline">
            {t('nav.calendar')}
          </Link>
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="text-blue-400 hover:text-blue-300 font-bold no-underline">
              {t('nav.admin')}
            </Link>
          )}
        </div>
      </div>
      
      <div className="flex flex-wrap justify-center items-center gap-4">
        <button onClick={toggleLang} className="text-xs bg-white/10 hover:bg-white/20 transition-colors border-none text-gray-300 px-2 py-1 rounded cursor-pointer">
          {i18n.language.startsWith('en') ? 'ES' : 'EN'}
        </button>

        <div className="flex items-center gap-2">
          <UserIcon size={18} className="text-gray-400" />
          <span className="text-gray-200">{user.name}</span>
          <span className="text-xs bg-blue-500/20 text-blue-400 px-2.5 py-0.5 rounded-full">
            {user.role}
          </span>
        </div>
        <button 
          onClick={logout}
          title={t('nav.logout')}
          className="bg-transparent border-none text-gray-400 hover:text-white cursor-pointer flex items-center gap-2 transition-colors focus:outline-none"
        >
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  );
};

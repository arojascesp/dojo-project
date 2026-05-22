import { LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../modules/auth/application/AuthContext';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { t, i18n } = useTranslation();

  if (!isAuthenticated || !user) return null;

  const toggleLang = () => i18n.changeLanguage(i18n.language.startsWith('en') ? 'es' : 'en');

  return (
    <nav className="flex flex-col md:flex-row justify-between items-center gap-4 px-4 md:px-8 py-3 bg-white shadow-sm border-b border-gray-200">
      <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-8 w-full md:w-auto">
        <h2 className="m-0 text-black font-black italic tracking-tighter text-3xl pr-4">DOJO</h2>
        <div className="flex flex-wrap justify-center gap-6 md:gap-8 mt-2 md:mt-0">
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `text-xs font-black uppercase tracking-widest no-underline pb-1 transition-all ${isActive ? 'text-black border-b-2 border-[#d21919]' : 'text-gray-500 hover:text-black border-b-2 border-transparent'}`}
          >
            {t('nav.dashboard')}
          </NavLink>
          <NavLink 
            to="/sessions" 
            className={({ isActive }) => `text-xs font-black uppercase tracking-widest no-underline pb-1 transition-all ${isActive ? 'text-black border-b-2 border-[#d21919]' : 'text-gray-500 hover:text-black border-b-2 border-transparent'}`}
          >
            {t('nav.calendar')}
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink 
              to="/admin" 
              className={({ isActive }) => `text-xs font-black uppercase tracking-widest no-underline pb-1 transition-all ${isActive ? 'text-[#d21919] border-b-2 border-[#d21919]' : 'text-[#d21919] opacity-70 hover:opacity-100 border-b-2 border-transparent'}`}
            >
              {t('nav.admin')}
            </NavLink>
          )}
        </div>
      </div>
      
      <div className="flex flex-wrap justify-center items-center gap-4 mt-4 md:mt-0">
        <button 
          onClick={toggleLang} 
          className="text-[10px] font-bold uppercase tracking-widest bg-gray-100 hover:bg-gray-200 transition-colors border border-gray-300 text-black px-2 py-1 rounded-sm cursor-pointer focus:outline-none focus-visible:ring focus-visible:ring-gray-400"
          aria-label={t('nav.changeLanguage', 'Cambiar idioma')}
        >
          {i18n.language.startsWith('en') ? 'ES' : 'EN'}
        </button>

        <div className="flex items-center gap-2">
          <UserIcon size={16} className="text-gray-500" />
          <span className="text-black font-bold text-xs uppercase tracking-wide">{user.name}</span>
          <span className="text-[10px] bg-red-100 text-[#d21919] font-bold tracking-widest px-2 py-0.5 rounded-sm uppercase border border-red-200">
            {user.role}
          </span>
        </div>
        <button 
          onClick={logout}
          title={t('nav.logout')}
          aria-label={t('nav.logout', 'Cerrar sesión')}
          className="bg-transparent border-none text-gray-400 hover:text-[#d21919] cursor-pointer flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring focus-visible:ring-gray-400 rounded-sm"
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
};

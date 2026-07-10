import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import { 
  LogOut, 
  FolderKanban, 
  User as UserIcon, 
  LayoutDashboard, 
  CheckSquare, 
  Menu, 
  X 
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks Board', href: '/tasks', icon: CheckSquare },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col md:flex-row">
      
      {/* Mobile Header (visible only on mobile) */}
      <header className="md:hidden flex items-center justify-between h-16 px-4 bg-[#111827]/80 border-b border-[#1f2937] sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center space-x-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-500/20">
            <FolderKanban size={18} />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">
            Task<span className="text-indigo-400">Flow</span>
          </span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Desktop Sidebar (hidden on mobile) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#111827]/60 border-r border-[#1f2937] sticky top-0 h-screen p-5 justify-between backdrop-blur-xl">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center space-x-3 py-2">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <FolderKanban size={22} />
            </div>
            <span className="font-black text-xl tracking-tight text-white">
              Task<span className="text-indigo-400">Flow</span>
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        {user && (
          <div className="border-t border-[#1f2937] pt-4 space-y-4">
            <div className="flex items-center space-x-3 px-2 py-1.5">
              <div className="bg-indigo-950/60 border border-indigo-900/50 p-2 rounded-xl text-indigo-300">
                <UserIcon size={18} />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center justify-center space-x-2 w-full bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 hover:border-red-900/50 text-red-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer (visible on mobile when toggled) */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-[#0b0f19]/95 backdrop-blur-md flex flex-col pt-20 px-6 space-y-6">
          <nav className="flex flex-col space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base font-semibold transition-all ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile User Controls */}
          {user && (
            <div className="border-t border-[#1f2937] pt-6 mt-auto pb-8 space-y-4">
              <div className="flex items-center space-x-3 px-2">
                <div className="bg-indigo-950/60 p-2.5 rounded-xl text-indigo-300">
                  <UserIcon size={20} />
                </div>
                <div>
                  <p className="text-base font-bold text-white">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout();
                }}
                className="flex items-center justify-center space-x-2 w-full bg-red-950/40 border border-red-900/50 text-red-300 px-4 py-3 rounded-xl text-base font-semibold transition cursor-pointer"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#1f2937] py-6 text-center text-xs text-gray-500 bg-[#0b0f19]">
          &copy; {new Date().getFullYear()} TaskFlow. Built for modern portfolios.
        </footer>
      </div>
    </div>
  );
};

export default DashboardLayout;


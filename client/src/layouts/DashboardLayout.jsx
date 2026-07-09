import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import { LogOut, FolderKanban, User as UserIcon } from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f3f4f6] flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-[#1f2937] bg-[#111827]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-500/20">
                <FolderKanban size={20} />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Task<span className="text-indigo-400">Flow</span>
              </span>
            </div>

            {/* User Controls */}
            {user && (
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 text-gray-300">
                  <div className="bg-gray-800 p-1.5 rounded-full">
                    <UserIcon size={16} />
                  </div>
                  <span className="text-sm font-medium">{user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center space-x-2 bg-red-950/40 hover:bg-red-900/60 border border-red-900/50 text-red-300 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1f2937] py-6 text-center text-xs text-gray-500 bg-[#0b0f19]">
        &copy; {new Date().getFullYear()} TaskFlow. Built for modern portfolios.
      </footer>
    </div>
  );
};

export default DashboardLayout;

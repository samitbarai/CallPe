import { NavLink } from 'react-router-dom';
import { Users, Phone } from 'lucide-react';

export function BottomNav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
      isActive
        ? 'text-blue-600 bg-blue-50'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <NavLink to="/contacts" className={linkClass}>
          <Users className="w-6 h-6" />
          <span className="text-xs font-medium">Contacts</span>
        </NavLink>

        <NavLink to="/history" className={linkClass}>
          <Phone className="w-6 h-6" />
          <span className="text-xs font-medium">History</span>
        </NavLink>
      </div>
    </nav>
  );
}

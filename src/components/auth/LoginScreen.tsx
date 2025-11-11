import { useZero } from '@rocicorp/zero/react';
import { useQuery } from '@rocicorp/zero/react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserCircle2 } from 'lucide-react';
import type { ZeroSchema } from '../../lib/zero-schema';

export function LoginScreen() {
  const zero = useZero<ZeroSchema>();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [users] = useQuery(zero.query.users);

  const handleUserSelect = (user: any) => {
    login(user);
    navigate('/contacts');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-500 to-blue-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">CallPe</h1>
          <p className="text-blue-100">Select your profile to continue</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6">
          {users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No users found. Please add users to the database.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => handleUserSelect(user)}
                  className="w-full flex items-center gap-4 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                >
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.display_name}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                      <UserCircle2 className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-gray-900">{user.display_name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-blue-100 text-sm mt-6">
          Phase 1: Simple auth - Select from test users
        </p>
      </div>
    </div>
  );
}

import { Phone, UserCircle2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { User } from '../../types';

interface ContactCardProps {
  contact: User;
  onCall: (contact: User) => void;
}

export function ContactCard({ contact, onCall }: ContactCardProps) {
  const isOnline = contact.last_seen_at && Date.now() - contact.last_seen_at < 5 * 60 * 1000; // 5 minutes
  const lastSeen = contact.last_seen_at
    ? formatDistanceToNow(contact.last_seen_at, { addSuffix: true })
    : 'Never';

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="relative">
        {contact.avatar_url ? (
          <img
            src={contact.avatar_url}
            alt={contact.display_name}
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
            <UserCircle2 className="w-8 h-8 text-gray-600" />
          </div>
        )}
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{contact.display_name}</h3>
        <p className="text-sm text-gray-500 truncate">{contact.email}</p>
        <p className="text-xs text-gray-400">
          {isOnline ? 'Online' : `Last seen ${lastSeen}`}
        </p>
      </div>

      <button
        onClick={() => onCall(contact)}
        className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors"
        title={`Call ${contact.display_name}`}
      >
        <Phone className="w-5 h-5" />
      </button>
    </div>
  );
}

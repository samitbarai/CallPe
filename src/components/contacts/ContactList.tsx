import { useState } from 'react';
import { useZero, useQuery } from '@rocicorp/zero/react';
import { useAuth } from '../../contexts/AuthContext';
import { useCall } from '../../contexts/CallContext';
import { SearchBar } from './SearchBar';
import { ContactCard } from './ContactCard';
import type { ZeroSchema } from '../../lib/zero-schema';
import type { User } from '../../types';

export function ContactList() {
  const zero = useZero<ZeroSchema>();
  const { currentUser } = useAuth();
  const { initiateCall, isInCall, isInitiating } = useCall();
  const [searchQuery, setSearchQuery] = useState('');

  const [allUsers] = useQuery(zero.query.users);

  // Filter out current user and apply search
  const contacts = allUsers
    .filter((user) => user.id !== currentUser?.id)
    .filter((user) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        user.display_name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone.includes(query)
      );
    });

  const handleCall = async (contact: User) => {
    if (isInCall) {
      alert('You are already in a call');
      return;
    }

    if (isInitiating) {
      return;
    }

    await initiateCall(contact.id);
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name, email, or phone..."
        />
      </div>

      {contacts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            {searchQuery ? 'No contacts found matching your search' : 'No contacts available'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((contact) => (
            <ContactCard key={contact.id} contact={contact} onCall={handleCall} />
          ))}
        </div>
      )}

      <div className="mt-6 text-center text-sm text-gray-500">
        {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';

interface User {
  id: string;
  name: string;
  email: string;
  userType: 'Viewer' | 'Contributor' | 'Admin';
}

interface UserFormProps {
  user?: User | null;
  open: boolean;
  onClose: () => void;
  onSave: (userData: any) => void;
}

export function UserForm({ user, open, onClose, onSave }: UserFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState<'Viewer' | 'Contributor' | 'Admin'>('Viewer');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setUserType(user.userType);
    } else {
      setName('');
      setEmail('');
      setUserType('Viewer');
    }
  }, [user, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    if (user) {
      onSave({
        id: user.id,
        name,
        email,
        userType,
      });
    } else {
      onSave({
        name,
        email,
        userType,
      });
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 w-full max-w-md"
          aria-describedby="user-form-description"
        >
          <Dialog.Title className="text-xl mb-4">
            {user ? 'Edit User' : 'Add New User'}
          </Dialog.Title>
          <Dialog.Description id="user-form-description" className="sr-only">
            {user ? 'Edit user details' : 'Add a new user to the system'}
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter user name"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="userType">User Type</Label>
              <select
                id="userType"
                value={userType}
                onChange={(e) => setUserType(e.target.value as 'Viewer' | 'Contributor' | 'Admin')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="Viewer">Viewer</option>
                <option value="Contributor">Contributor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
              >
                Cancel
              </button>
              <Button type="submit">{user ? 'Save Changes' : 'Add User'}</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

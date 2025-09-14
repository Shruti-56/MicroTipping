// User-specific storage functions to avoid circular dependencies
// Using inline type definition to avoid import issues

interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'participant';
  walletAddress: string;
  balance: number;
}

const STORAGE_KEYS = {
  USER: 'likess_user',
};

// Initialize dummy user data if not exists
export const initializeUserData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USER)) {
    const dummyUsers: User[] = [
      {
        id: 'admin-1',
        username: 'admin',
        email: 'admin@likess.com',
        role: 'admin',
        walletAddress: '0x1234567890123456789012345678901234567890',
        balance: 10000
      },
      {
        id: 'participant-1',
        username: 'alice_crypto',
        email: 'alice@example.com',
        role: 'participant',
        walletAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
        balance: 0
      },
      {
        id: 'participant-2',
        username: 'bob_trader',
        email: 'bob@example.com',
        role: 'participant',
        walletAddress: '0x9876543210987654321098765432109876543210',
        balance: 0
      }
    ];
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(dummyUsers));
  }
};

export const getUsers = (): User[] => {
  const users = localStorage.getItem(STORAGE_KEYS.USER);
  return users ? JSON.parse(users) : [];
};

export const getUserById = (id: string): User | null => {
  const users = getUsers();
  return users.find(user => user.id === id) || null;
};

export const updateUser = (user: User): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index !== -1) {
    users[index] = user;
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(users));
  }
};

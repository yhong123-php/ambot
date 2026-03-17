import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { localDb, seedIfEmpty } from "@/lib/localDb";

type MockUser = {
  id: string;
  email: string;
  user_metadata: { full_name: string; email: string };
};

type AuthContextType = {
  session: { user: MockUser } | null;
  user: MockUser | null;
  userRole: string | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<MockUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfEmpty();
    const stored = localStorage.getItem('mock_session');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setUserRole(parsed.role);
      } catch {}
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const users = localDb.getAll('users');
    const found = users.find((u: any) => u.email === email && u.password === password);
    if (!found) return { error: new Error("Invalid email or password") };
    const mockUser: MockUser = {
      id: found.id,
      email: found.email,
      user_metadata: { full_name: found.full_name, email: found.email },
    };
    setUser(mockUser);
    setUserRole(found.role);
    localStorage.setItem('mock_session', JSON.stringify({ user: mockUser, role: found.role }));
    return { error: null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const users = localDb.getAll('users');
    if (users.find((u: any) => u.email === email)) {
      return { error: new Error("User with this email already exists") };
    }
    const id = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
    localDb.insert('users', { id, email, password, full_name: fullName, role: 'resident' });
    localDb.insert('profiles', { id, email, full_name: fullName, avatar_url: null, contact_number: null, birthdate: null, birthplace: null, gender: null, civil_status: null });
    return { error: null };
  };

  const signOut = async () => {
    setUser(null);
    setUserRole(null);
    localStorage.removeItem('mock_session');
  };

  const session = user ? { user } : null;

  return (
    <AuthContext.Provider value={{ session, user, userRole, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

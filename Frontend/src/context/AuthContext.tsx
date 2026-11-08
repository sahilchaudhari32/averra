import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authService, type User, type UserRole } from "@/services/authService";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    extra?: {
      bio?: string;
      homeCity?: string;
      languages?: string[];
      providerType?: string;
      phone?: string;
    }
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const storedToken = await authService.getStoredToken();
        if (storedToken) {
          setToken(storedToken);
          const currentUser = await authService.getMe();
          if (mounted) setUser(currentUser);
        }
      } catch {
        if (mounted) setToken(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, []);

  const isAuthenticated = !!token && !!user;

  const doLogin = async (email: string, password: string) => {
    const data = await authService.login({ email, password });
    setToken(data.token);
    setUser(data.user);
  };

  const doRegister = async (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    extra?: {
      bio?: string;
      homeCity?: string;
      languages?: string[];
      providerType?: string;
      phone?: string;
    }
  ) => {
    const data = await authService.register({
      name,
      email,
      password,
      role,
      ...(extra || {}),
    });
    setToken(data.token);
    setUser(data.user);
  };

  const doLogout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  };

  const doRefreshUser = async () => {
    const currentUser = await authService.getMe();
    setUser(currentUser);
  };

  const doUpdateProfile = async (updates: any) => {
    const updated = await authService.updateProfile(updates);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated,
        login: doLogin,
        register: doRegister,
        logout: doLogout,
        refreshUser: doRefreshUser,
        updateProfile: doUpdateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export { type User, type UserRole };

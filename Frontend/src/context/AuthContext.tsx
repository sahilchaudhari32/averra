import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";

import { authService, type User, type UserRole } from "@/services/authService";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerTourist: (data: any) => Promise<void>;
  registerLocalInsider: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
  changePassword: (data: any) => Promise<void>;
  deactivateAccount: () => Promise<void>;
  getActiveSessions: () => Promise<any[]>;
  revokeSession: (sessionId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const storedToken = await authService.getStoredToken();
        const storedRefreshToken = await authService.getStoredRefreshToken();

        if (storedToken) {
          setAccessToken(storedToken);
        }
        if (storedRefreshToken) {
          setRefreshToken(storedRefreshToken);
        }

        if (storedToken) {
          try {
            const currentUser = await authService.getMe();
            if (mounted) setUser(currentUser);
          } catch {
            // Token may be expired, try refresh
            if (storedRefreshToken && mounted) {
              try {
                const refreshed = await authService.refreshToken();
                setAccessToken(refreshed.accessToken);
                setRefreshToken(refreshed.refreshToken);
                const currentUser = await authService.getMe();
                if (mounted) setUser(currentUser);
              } catch {
                if (mounted) {
                  await authService.logout();
                  setAccessToken(null);
                  setRefreshToken(null);
                  setUser(null);
                }
              }
            } else {
              if (mounted) setAccessToken(null);
            }
          }
        }
      } catch {
        if (mounted) setAccessToken(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    init();

    // Listen for token expiration from other tabs/windows (web only)
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const handleAuthExpired = () => {
        if (mounted) {
          authService.logout();
          setAccessToken(null);
          setRefreshToken(null);
          setUser(null);
        }
      };

      window.addEventListener("auth:expired", handleAuthExpired);

      return () => {
        mounted = false;
        window.removeEventListener("auth:expired", handleAuthExpired);
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const isAuthenticated = !!accessToken && !!user;

  const doLogin = async (email: string, password: string) => {
    const data = await authService.login({ email, password });
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    setUser(data.user);
  };

  const doRegisterTourist = async (data: any) => {
    const result = await authService.registerTourist(data);
    setAccessToken(result.accessToken);
    setRefreshToken(result.refreshToken);
    setUser(result.user);
  };

  const doRegisterLocalInsider = async (data: any) => {
    const result = await authService.registerLocalInsider(data);
    setAccessToken(result.accessToken);
    setRefreshToken(result.refreshToken);
    setUser(result.user);
  };

  const doLogout = async () => {
    await authService.logout();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const doLogoutAllDevices = async () => {
    await authService.logoutAllDevices();
    setAccessToken(null);
    setRefreshToken(null);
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

  const doChangePassword = async (data: any) => {
    await authService.changePassword(data);
    // Force logout after password change
    await authService.logout();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const doDeactivateAccount = async () => {
    await authService.deactivateAccount();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const doGetActiveSessions = async () => {
    return authService.getActiveSessions();
  };

  const doRevokeSession = async (sessionId: string) => {
    await authService.revokeSession(sessionId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isLoading,
        isAuthenticated,
        login: doLogin,
        registerTourist: doRegisterTourist,
        registerLocalInsider: doRegisterLocalInsider,
        logout: doLogout,
        logoutAllDevices: doLogoutAllDevices,
        refreshUser: doRefreshUser,
        updateProfile: doUpdateProfile,
        changePassword: doChangePassword,
        deactivateAccount: doDeactivateAccount,
        getActiveSessions: doGetActiveSessions,
        revokeSession: doRevokeSession,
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

import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import * as authService from "../services/authService";
import { setUnauthorizedHandler } from "../services/apiClient";
import { TOKEN_STORAGE_KEY } from "../utils/constants";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    sessionStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  // Wire global 401 handler from Axios interceptor
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setAdmin(null);
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  // Validate existing token on app mount via GET /api/auth/me
  useEffect(() => {
    let isMounted = true;

    const hydrateAuth = async () => {
      const savedToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (!savedToken) {
        if (isMounted) {
          setAdmin(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const profile = await authService.getProfile();
        if (isMounted) {
          setToken(savedToken);
          setAdmin(profile);
        }
      } catch {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        if (isMounted) {
          setToken(null);
          setAdmin(null);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    hydrateAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password });
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.getProfile();
    setAdmin(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      admin,
      token,
      isAuthenticated: Boolean(token && admin),
      isLoading,
      login,
      logout,
      refreshProfile,
    }),
    [admin, token, isLoading, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

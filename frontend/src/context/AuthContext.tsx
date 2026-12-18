import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { User } from "../types/auth";
import { getCurrentUser } from "../services/userService";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, updateUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyAuthentication = async () => {
      const token = localStorage.getItem("userToken");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        updateUser(currentUser);
        localStorage.setItem("userInfo", JSON.stringify(currentUser));
      } catch {
        localStorage.removeItem("userToken");
        localStorage.removeItem("userInfo");
        updateUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuthentication();
  }, []);

  const setUser = (newUser: User | null) => {
    if (newUser) {
      localStorage.setItem("userInfo", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("userInfo");
      localStorage.removeItem("userToken");
    }

    updateUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const isAuthenticated =
    !!user && !!localStorage.getItem("userToken");

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
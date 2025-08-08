import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
  bondId: string;
  profileImageUrl?: string;
  phoneNumber?: string;
  sessionId?: string;
}

interface AppState {
  currentView: "client" | "admin";
  user: User | null;
  isLoggedIn: boolean;
}

interface AppStateContextProps {
  state: AppState;
  setCurrentView: (view: "client" | "admin") => void;
  login: (user: User) => void;
  logout: () => void;
}

const initialState: AppState = {
  currentView: "client",
  user: null,
  isLoggedIn: false,
};

const AppStateContext = createContext<AppStateContextProps | undefined>(undefined);

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(() => {
    // In a real app, we'd check localStorage/sessionStorage for existing auth
    const storedUser = localStorage.getItem('user');
    const storedSessionId = localStorage.getItem('sessionId');

    if (storedUser && storedSessionId) {
      try {
        const user: User = JSON.parse(storedUser);
        user.sessionId = storedSessionId; // Ensure sessionId is present
        return {
          currentView: user.role === "admin" ? "admin" : "client",
          user: user,
          isLoggedIn: true,
        };
      } catch (error) {
        console.error("Failed to parse user from localStorage:", error);
        localStorage.removeItem('sessionId');
        localStorage.removeItem('user');
        return initialState;
      }
    }
    return initialState;
  });

  const setCurrentView = (view: "client" | "admin") => {
    setState(prevState => ({ ...prevState, currentView: view }));
  };

  const login = (user: User) => {
    setState(prev => ({
      ...prev,
      user,
      isLoggedIn: true,
      // Set view based on user role
      currentView: user.role === "admin" ? "admin" : "client"
    }));

    // Store session info in localStorage
    if (user.sessionId) {
      localStorage.setItem('sessionId', user.sessionId);
      localStorage.setItem('user', JSON.stringify(user));
    }
  };

  const logout = async () => {
    const sessionId = localStorage.getItem('sessionId');

    if (sessionId) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'X-Session-Id': sessionId,
          },
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }

    localStorage.removeItem('sessionId');
    localStorage.removeItem('user');

    setState(prev => ({
      ...prev,
      user: null,
      isLoggedIn: false,
    }));
  };

  return (
    <AppStateContext.Provider value={{ state, setCurrentView, login, logout }}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return context;
};

// Preset demo users for login simplification in the demo app
export const demoUsers = {
  client: {
    id: 1,
    username: "robert",
    fullName: "Robert Swanson-Neitzel",
    email: "robert.sn@example.com",
    role: "client",
    bondId: "A-20542",
    profileImageUrl: undefined,
    phoneNumber: "555-123-4567"
  },
  admin: {
    id: 2,
    username: "admin",
    fullName: "Admin User",
    email: "admin@bailbonds.com",
    role: "admin",
    bondId: "ADMIN-001",
    profileImageUrl: undefined,
    phoneNumber: "555-987-6543"
  }
};
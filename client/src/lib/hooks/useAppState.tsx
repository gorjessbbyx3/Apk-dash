import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: "client" | "admin";
  bondId: string;
  profileImageUrl?: string;
  phoneNumber?: string;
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
    return initialState;
  });

  const setCurrentView = (view: "client" | "admin") => {
    setState(prevState => ({ ...prevState, currentView: view }));
  };

  const login = (user: User) => {
    setState(prevState => ({ 
      ...prevState, 
      user, 
      isLoggedIn: true,
      // Set view based on user role
      currentView: user.role === "admin" ? "admin" : "client" 
    }));

    // In a real app, we'd store the auth token in localStorage/sessionStorage
  };

  const logout = () => {
    setState({ 
      ...initialState 
    });
    
    // In a real app, we'd clear localStorage/sessionStorage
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
    role: "client" as const,
    bondId: "A-20542",
    profileImageUrl: undefined,
    phoneNumber: "555-123-4567"
  },
  admin: {
    id: 2,
    username: "admin",
    fullName: "Admin User",
    email: "admin@bailbonds.com",
    role: "admin" as const,
    bondId: "ADMIN-001",
    profileImageUrl: undefined,
    phoneNumber: "555-987-6543"
  }
};

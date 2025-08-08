
import React, { createContext, useContext, useReducer, ReactNode } from 'react';

interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
  bondId: string;
  phoneNumber: string;
  profileImageUrl?: string;
}

interface AppState {
  isLoggedIn: boolean;
  currentView: 'client' | 'admin' | null;
  user: User | null;
  sessionId: string | null;
}

type AppAction =
  | { type: 'LOGIN'; payload: { user: User; sessionId: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_VIEW'; payload: 'client' | 'admin' }
  | { type: 'UPDATE_USER'; payload: User };

const initialState: AppState = {
  isLoggedIn: false,
  currentView: null,
  user: null,
  sessionId: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        isLoggedIn: true,
        user: action.payload.user,
        sessionId: action.payload.sessionId,
        currentView: action.payload.user.role === 'admin' ? 'admin' : 'client',
      };
    case 'LOGOUT':
      return initialState;
    case 'SET_VIEW':
      return {
        ...state,
        currentView: action.payload,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
}

interface AppStateContextType {
  state: AppState;
  login: (user: User & { sessionId?: string }) => void;
  logout: () => void;
  setCurrentView: (view: 'client' | 'admin') => void;
  updateUser: (user: User) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const login = (userData: User & { sessionId?: string }) => {
    const sessionId = userData.sessionId || Math.random().toString(36).substring(2);
    const { sessionId: _, ...user } = userData;
    
    localStorage.setItem('sessionId', sessionId);
    localStorage.setItem('user', JSON.stringify(user));
    
    dispatch({
      type: 'LOGIN',
      payload: { user, sessionId },
    });
  };

  const logout = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      if (sessionId) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'x-session-id': sessionId,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('sessionId');
      localStorage.removeItem('user');
      dispatch({ type: 'LOGOUT' });
    }
  };

  const setCurrentView = (view: 'client' | 'admin') => {
    dispatch({ type: 'SET_VIEW', payload: view });
  };

  const updateUser = (user: User) => {
    localStorage.setItem('user', JSON.stringify(user));
    dispatch({ type: 'UPDATE_USER', payload: user });
  };

  // Initialize from localStorage on mount
  React.useEffect(() => {
    const sessionId = localStorage.getItem('sessionId');
    const userStr = localStorage.getItem('user');
    
    if (sessionId && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch({
          type: 'LOGIN',
          payload: { user, sessionId },
        });
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('sessionId');
        localStorage.removeItem('user');
      }
    }
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        state,
        login,
        logout,
        setCurrentView,
        updateUser,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

// Demo users for testing (can be removed in production)
export const demoUsers = {
  client: {
    id: 1,
    username: 'robert',
    fullName: 'Robert Swanson-Neitzel',
    email: 'robert.sn@example.com',
    role: 'client',
    bondId: 'A-20542',
    phoneNumber: '555-123-4567',
  },
  admin: {
    id: 2,
    username: 'snorthup',
    fullName: 'Stephen Northup',
    email: 'admin@bailbonds.com',
    role: 'admin',
    bondId: 'ADMIN-001',
    phoneNumber: '555-987-6543',
  },
};

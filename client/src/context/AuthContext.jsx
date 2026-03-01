import { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

const initialState = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    loading: false,
    error: null,
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'AUTH_START':
            return { ...state, loading: true, error: null };
        case 'AUTH_SUCCESS':
            return { ...state, loading: false, user: action.payload, error: null };
        case 'AUTH_FAILURE':
            return { ...state, loading: false, error: action.payload };
        case 'LOGOUT':
            return { ...state, user: null, error: null };
        case 'CLEAR_ERROR':
            return { ...state, error: null };
        case 'UPDATE_POINTS':
            return {
                ...state,
                user: state.user ? { ...state.user, points: action.payload } : null,
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    useEffect(() => {
        if (state.user) {
            localStorage.setItem('user', JSON.stringify(state.user));
        } else {
            localStorage.removeItem('user');
        }
    }, [state.user]);

    const login = (userData) => {
        dispatch({ type: 'AUTH_SUCCESS', payload: userData });
    };

    const logout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    const setError = (msg) => {
        dispatch({ type: 'AUTH_FAILURE', payload: msg });
    };

    const clearError = () => {
        dispatch({ type: 'CLEAR_ERROR' });
    };

    const setLoading = (val) => {
        if (val) dispatch({ type: 'AUTH_START' });
    };

    const updatePoints = (points) => {
        dispatch({ type: 'UPDATE_POINTS', payload: points });
    };

    return (
        <AuthContext.Provider
            value={{
                user: state.user,
                loading: state.loading,
                error: state.error,
                login,
                logout,
                setError,
                clearError,
                setLoading,
                updatePoints,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;

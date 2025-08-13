// src/contexts/AppContext.js
import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

const initialState = {
  theme: 'dark',
  polls: [],
  forms: [],
  currentPoll: null,
  currentForm: null,
  loading: false,
  error: null
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_POLLS':
      return { ...state, polls: action.payload };
    case 'SET_FORMS':
      return { ...state, forms: action.payload };
    case 'SET_CURRENT_POLL':
      return { ...state, currentPoll: action.payload };
    case 'SET_CURRENT_FORM':
      return { ...state, currentForm: action.payload };
    case 'ADD_POLL':
      return { ...state, polls: [...state.polls, action.payload] };
    case 'ADD_FORM':
      return { ...state, forms: [...state.forms, action.payload] };
    case 'UPDATE_POLL':
      return {
        ...state,
        polls: state.polls.map(poll => 
          poll.id === action.payload.id ? action.payload : poll
        )
      };
    case 'UPDATE_FORM':
      return {
        ...state,
        forms: state.forms.map(form => 
          form.id === action.payload.id ? action.payload : form
        )
      };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const value = {
    ...state,
    dispatch
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
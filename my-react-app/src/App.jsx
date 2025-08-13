// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { AppProvider } from './contexts/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CreatePoll from './pages/CreatePoll';
import CreateForm from './pages/CreateForm';
import PollVote from './pages/PollVote';
import FormFill from './pages/FormFill';
import PollResults from './pages/PollResults';
import FormResults from './pages/FormResults';
import NotFound from './pages/NotFound';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/create-poll" element={
                  <ProtectedRoute>
                    <CreatePoll />
                  </ProtectedRoute>
                } />
                <Route path="/create-form" element={
                  <ProtectedRoute>
                    <CreateForm />
                  </ProtectedRoute>
                } />
                <Route path="/poll/:id" element={<PollVote />} />
                <Route path="/form/:id" element={<FormFill />} />
                <Route path="/poll/:id/results" element={
                  <ProtectedRoute>
                    <PollResults />
                  </ProtectedRoute>
                } />
                <Route path="/form/:id/results" element={
                  <ProtectedRoute>
                    <FormResults />
                  </ProtectedRoute>
                } />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#1f2937',
                  color: '#fff',
                  border: '1px solid #374151'
                }
              }}
            />
          </div>
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
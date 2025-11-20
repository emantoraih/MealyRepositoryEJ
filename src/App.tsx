import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import Signup from './pages/Signup';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Waitlist from './pages/Waitlist';
import Preferences from './pages/Preferences';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import CaptureIntro from './pages/CaptureIntro';
import Capture from './pages/Capture';
import Cooking from './pages/Cooking';
import MealPlanning from './pages/MealPlanning';
import Shopping from './pages/Shopping';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Contact from './pages/Contact';

function App() {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const initializeAuth = async () => {
      try {
        // Set a short timeout - proceed after 1 second max
        const timeoutId = setTimeout(() => {
          if (isMounted) {
            console.warn('Auth initialization taking too long - proceeding anyway');
            setIsInitialized(true);
          }
        }, 1000);

        const { data: { session }, error } = await supabase.auth.getSession();
        
        clearTimeout(timeoutId);
        
        if (error) {
          console.error('Error getting session:', error);
        } else if (session) {
          console.log('Session found on app load:', session.user.email);
        } else {
          console.log('No active session on app load');
        }
        
        if (isMounted) {
          setIsInitialized(true);
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    };

    initializeAuth();
    
    // Set up auth state listener
    let subscription: { unsubscribe: () => void } | null = null;
    
    try {
      const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);

        if (event === 'SIGNED_IN') {
          console.log('User signed in:', session?.user?.email);
        } else if (event === 'SIGNED_OUT') {
          console.log('User signed out');
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed for user:', session?.user?.email);
        } else if (event === 'USER_UPDATED') {
          console.log('User updated:', session?.user?.email);
        }
      });
      subscription = authSubscription;
    } catch (err) {
      console.error('Error setting up auth state listener:', err);
    }

    return () => {
      isMounted = false;
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-2 text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/waitlist" element={<Waitlist />} />
          <Route path="/preferences" element={<Preferences />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/capture-intro" element={<CaptureIntro />} />
          <Route path="/capture" element={<Capture />} />
          <Route path="/cooking" element={<Cooking />} />
          <Route path="/meal-planning" element={<MealPlanning />} />
          <Route path="/shopping" element={<Shopping />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;

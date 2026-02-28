import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import api from '../lib/api';

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  useEffect(() => {
    const token = params.get('token');
    if (!token) { 
      navigate('/login'); 
      return; 
    }
    
    // Fetch the current user with the token from OAuth
    api.get('/users/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { 
        setAuth(token, data);
        // Show success notification
        const successMsg = 'Google Calendar connected successfully!';
        sessionStorage.setItem('auth_success', successMsg);
        navigate('/my-work', { replace: true });
      })
      .catch((err) => {
        console.error('OAuth callback error:', err);
        navigate('/login');
      });
  }, [params, navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
}

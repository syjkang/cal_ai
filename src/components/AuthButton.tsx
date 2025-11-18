import { useState, useEffect } from 'react';
import { AuthService } from '../services/authService';
import type { User } from '../types';

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (provider: 'google' | 'apple' | 'anonymous') => {
    try {
      if (provider === 'anonymous') {
        AuthService.signInAnonymously();
        await loadUser();
      } else if (provider === 'google') {
        await AuthService.signInWithGoogle();
      } else if (provider === 'apple') {
        await AuthService.signInWithApple();
      }
    } catch (error) {
      console.error('Sign in error:', error);
      alert('로그인 중 오류가 발생했습니다.');
    }
  };

  const handleSignOut = async () => {
    try {
      await AuthService.signOut();
      setUser(null);
      setShowMenu(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (isLoading) {
    return null;
  }

  if (!user) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="btn-primary text-sm"
        >
          로그인
        </button>
        {showMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
            {AuthService.isConfigured() ? (
              <>
                <button
                  onClick={() => handleSignIn('google')}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                >
                  Google로 로그인
                </button>
                <button
                  onClick={() => handleSignIn('apple')}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                >
                  Apple로 로그인
                </button>
              </>
            ) : null}
            <button
              onClick={() => handleSignIn('anonymous')}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
            >
              익명으로 시작
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100"
      >
        {user.avatar ? (
          <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm">
            {user.name?.[0] || 'U'}
          </div>
        )}
        <span className="text-sm font-medium text-gray-700">{user.name}</span>
      </button>
      {showMenu && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
          <div className="px-4 py-2 border-b border-gray-200">
            <p className="text-sm font-medium text-gray-900">{user.name}</p>
            {user.email && (
              <p className="text-xs text-gray-500">{user.email}</p>
            )}
          </div>
          <button
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600"
          >
            로그아웃
          </button>
        </div>
      )}
    </div>
  );
}


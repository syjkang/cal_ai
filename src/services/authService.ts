import { createClient } from '@supabase/supabase-js';
import type { User } from '../types';

// Supabase 설정 (환경 변수에서 가져오기)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Supabase 클라이언트 초기화 (URL과 Key가 있을 때만)
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export class AuthService {
  /**
   * Supabase가 설정되어 있는지 확인
   */
  static isConfigured(): boolean {
    return supabase !== null;
  }

  /**
   * 현재 사용자 가져오기
   */
  static async getCurrentUser(): Promise<User | null> {
    if (!supabase) {
      // Supabase가 설정되지 않은 경우 Local Storage에서 사용자 정보 가져오기
      try {
        const stored = localStorage.getItem('cal_ai_user');
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }

    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0],
        avatar: user.user_metadata?.avatar_url,
      };
    } catch {
      return null;
    }
  }

  /**
   * Google OAuth 로그인
   */
  static async signInWithGoogle(): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not configured');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) throw error;
  }

  /**
   * Apple OAuth 로그인
   */
  static async signInWithApple(): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not configured');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) throw error;
  }

  /**
   * 로그아웃
   */
  static async signOut(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      // Local Storage에서 사용자 정보 제거
      localStorage.removeItem('cal_ai_user');
    }
  }

  /**
   * 익명 사용자로 시작 (Local Storage만 사용)
   */
  static signInAnonymously(): void {
    const anonymousUser: User = {
      id: `anonymous-${Date.now()}`,
      name: '익명 사용자',
    };
    localStorage.setItem('cal_ai_user', JSON.stringify(anonymousUser));
  }
}


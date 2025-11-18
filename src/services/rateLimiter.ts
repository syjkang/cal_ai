/**
 * 간단한 Rate Limiter 구현
 * 실제 운영 환경에서는 Redis나 다른 분산 저장소를 사용하는 것이 좋습니다
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT = {
  windowMs: 60 * 1000, // 1분
  maxRequests: 10, // 최대 10개 요청
};

export class RateLimiter {
  /**
   * Rate limit 체크
   * @param identifier 사용자 식별자 (IP 주소 등)
   * @returns true if allowed, false if rate limited
   */
  static check(identifier: string): boolean {
    const now = Date.now();
    const entry = rateLimitStore.get(identifier);

    if (!entry || now > entry.resetTime) {
      // 새 윈도우 시작
      rateLimitStore.set(identifier, {
        count: 1,
        resetTime: now + RATE_LIMIT.windowMs,
      });
      return true;
    }

    if (entry.count >= RATE_LIMIT.maxRequests) {
      return false;
    }

    entry.count++;
    return true;
  }

  /**
   * 남은 요청 수 반환
   */
  static getRemaining(identifier: string): number {
    const entry = rateLimitStore.get(identifier);
    if (!entry) {
      return RATE_LIMIT.maxRequests;
    }
    return Math.max(0, RATE_LIMIT.maxRequests - entry.count);
  }

  /**
   * Rate limit 초기화 (테스트용)
   */
  static reset(identifier?: string): void {
    if (identifier) {
      rateLimitStore.delete(identifier);
    } else {
      rateLimitStore.clear();
    }
  }
}


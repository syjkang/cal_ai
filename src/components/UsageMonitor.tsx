import { useState, useEffect } from 'react';

interface UsageStats {
  totalRequests: number;
  totalTokens: number;
  lastReset: string;
}

export default function UsageMonitor() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Local Storage에서 사용량 통계 로드
    const loadStats = () => {
      try {
        const stored = localStorage.getItem('cal_ai_usage_stats');
        if (stored) {
          setStats(JSON.parse(stored));
        } else {
          setStats({
            totalRequests: 0,
            totalTokens: 0,
            lastReset: new Date().toISOString(),
          });
        }
      } catch {
        setStats({
          totalRequests: 0,
          totalTokens: 0,
          lastReset: new Date().toISOString(),
        });
      }
    };

    loadStats();
  }, []);

  const handleReset = () => {
    if (confirm('사용량 통계를 초기화하시겠습니까?')) {
      const newStats: UsageStats = {
        totalRequests: 0,
        totalTokens: 0,
        lastReset: new Date().toISOString(),
      };
      localStorage.setItem('cal_ai_usage_stats', JSON.stringify(newStats));
      setStats(newStats);
    }
  };

  if (!stats) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 md:bottom-8 right-4 bg-primary-600 text-white p-3 rounded-full shadow-lg hover:bg-primary-700 transition-colors z-40"
        title="사용량 모니터링"
      >
        📊
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">사용량 통계</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="card bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">총 API 요청</span>
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalRequests}
                  </span>
                </div>
              </div>

              <div className="card bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">총 토큰 사용</span>
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalTokens.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="text-sm text-gray-500">
                마지막 초기화: {new Date(stats.lastReset).toLocaleString('ko-KR')}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleReset}
                  className="flex-1 btn-secondary"
                >
                  초기화
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 btn-primary"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


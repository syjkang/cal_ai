import { Link } from 'react-router-dom';
import { formatDate } from '../utils/dateUtils';
import { StorageService } from '../services/storageService';

export default function Home() {
  const entries = StorageService.getEntries();
  const todos = StorageService.getTodos();
  const foodAnalyses = StorageService.getFoodAnalyses();
  const recentEntries = entries
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);
  const pendingTodos = todos.filter((t) => !t.completed).slice(0, 5);
  const today = new Date().toISOString().split('T')[0];
  const todayCalories = foodAnalyses
    .filter((a) => a.date === today)
    .reduce((sum, a) => sum + a.totalCalories, 0);
  const recentAnalyses = foodAnalyses
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Cal AI에 오신 것을 환영합니다
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          GPT 기반 일상 기록, 캘린더 요약, 할 일 관리를 한 곳에서
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/calories" className="btn-primary">
            🍎 칼로리 분석하기
          </Link>
          <Link to="/entries" className="btn-primary">
            새 기록 작성하기
          </Link>
          <Link to="/todos" className="btn-secondary">
            할 일 관리하기
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">오늘 칼로리</p>
              <p className="text-3xl font-bold text-primary-600">{todayCalories}</p>
              <p className="text-xs text-gray-400 mt-1">kcal</p>
            </div>
            <div className="text-4xl">🍎</div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">총 기록</p>
              <p className="text-3xl font-bold text-gray-900">{entries.length}</p>
            </div>
            <div className="text-4xl">📝</div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">진행 중인 할 일</p>
              <p className="text-3xl font-bold text-gray-900">
                {todos.filter((t) => !t.completed).length}
              </p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">완료된 할 일</p>
              <p className="text-3xl font-bold text-gray-900">
                {todos.filter((t) => t.completed).length}
              </p>
            </div>
            <div className="text-4xl">🎉</div>
          </div>
        </div>
      </div>

      {/* Recent Food Analyses */}
      {recentAnalyses.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">최근 칼로리 분석</h2>
            <Link to="/calories" className="text-primary-600 hover:underline text-sm">
              모두 보기 →
            </Link>
          </div>
          <div className="space-y-4">
            {recentAnalyses.map((analysis) => (
              <div key={analysis.id} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                <div className="flex items-start space-x-4">
                  {analysis.imageUrl && (
                    <img
                      src={analysis.imageUrl}
                      alt="Food"
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 mb-1">{formatDate(analysis.date)}</p>
                    <p className="text-lg font-bold text-primary-600">{analysis.totalCalories} kcal</p>
                    {analysis.foods.length > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        {analysis.foods.map((f) => f.name).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Entries */}
      {recentEntries.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">최근 기록</h2>
            <Link to="/entries" className="text-primary-600 hover:underline text-sm">
              모두 보기 →
            </Link>
          </div>
          <div className="space-y-4">
            {recentEntries.map((entry) => (
              <div key={entry.id} className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 mb-2">{formatDate(entry.date)}</p>
                    <p className="text-gray-900 line-clamp-2">{entry.content}</p>
                    {entry.summary && (
                      <p className="text-sm text-gray-600 mt-2 italic">요약: {entry.summary}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Todos */}
      {pendingTodos.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">진행 중인 할 일</h2>
            <Link to="/todos" className="text-primary-600 hover:underline text-sm">
              모두 보기 →
            </Link>
          </div>
          <ul className="space-y-2">
            {pendingTodos.map((todo) => (
              <li key={todo.id} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  readOnly
                  className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className={`flex-1 ${todo.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {todo.title}
                </span>
                {todo.priority === 'high' && (
                  <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                    높음
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


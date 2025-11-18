import { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { GPTService } from '../services/gptService';
import { generateId } from '../utils/idUtils';
import type { Todo } from '../types';

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPriority, setFormPriority] = useState<Todo['priority']>('medium');
  const [aiGenerateMode, setAiGenerateMode] = useState(false);
  const [aiContext, setAiContext] = useState('');

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = () => {
    const loaded = StorageService.getTodos();
    setTodos(loaded.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }));
  };

  const handleSave = async () => {
    if (!formTitle.trim() && !aiGenerateMode) return;

    setIsLoading(true);
    try {
      if (aiGenerateMode && aiContext.trim()) {
        // AI로 할 일 생성
        const generatedTodos = await GPTService.generateTodos(aiContext);
        for (const title of generatedTodos) {
          const todo: Todo = {
            id: generateId(),
            title,
            completed: false,
            priority: 'medium',
            createdAt: new Date().toISOString(),
          };
          StorageService.saveTodo(todo);
        }
        setAiContext('');
      } else {
        const todo: Todo = {
          id: generateId(),
          title: formTitle,
          description: formDescription || undefined,
          completed: false,
          priority: formPriority,
          createdAt: new Date().toISOString(),
        };
        StorageService.saveTodo(todo);
        setFormTitle('');
        setFormDescription('');
      }
      loadTodos();
      setShowForm(false);
      setAiGenerateMode(false);
    } catch (error) {
      console.error('저장 실패:', error);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      StorageService.saveTodo({ ...todo, completed: !todo.completed });
      loadTodos();
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('이 할 일을 삭제하시겠습니까?')) {
      StorageService.deleteTodo(id);
      loadTodos();
    }
  };

  const pendingTodos = todos.filter((t) => !t.completed);
  const completedTodos = todos.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">할 일 관리</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? '취소' : '+ 새 할 일'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="space-y-4">
            <div className="flex items-center space-x-4 mb-4">
              <button
                onClick={() => setAiGenerateMode(false)}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  !aiGenerateMode
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                직접 작성
              </button>
              <button
                onClick={() => setAiGenerateMode(true)}
                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                  aiGenerateMode
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                AI 생성
              </button>
            </div>

            {aiGenerateMode ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  컨텍스트 (할 일을 생성할 내용을 입력하세요)
                </label>
                <textarea
                  value={aiContext}
                  onChange={(e) => setAiContext(e.target.value)}
                  placeholder="예: 내일 회의 준비, 프로젝트 마감, 운동 계획 등..."
                  rows={6}
                  className="input resize-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    제목
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="할 일을 입력하세요"
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    설명 (선택)
                  </label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="추가 설명을 입력하세요"
                    rows={3}
                    className="input resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    우선순위
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as Todo['priority'])}
                    className="input"
                  >
                    <option value="low">낮음</option>
                    <option value="medium">보통</option>
                    <option value="high">높음</option>
                  </select>
                </div>
              </>
            )}

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormTitle('');
                  setFormDescription('');
                  setAiContext('');
                  setAiGenerateMode(false);
                }}
                className="btn-secondary"
                disabled={isLoading}
              >
                취소
              </button>
              <button
                onClick={handleSave}
                className="btn-primary"
                disabled={isLoading || (!formTitle.trim() && !aiContext.trim())}
              >
                {isLoading ? '생성 중...' : aiGenerateMode ? 'AI로 생성하기' : '저장하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Todos */}
      {pendingTodos.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">진행 중 ({pendingTodos.length})</h2>
          <div className="space-y-3">
            {pendingTodos.map((todo) => (
              <div key={todo.id} className="card flex items-start space-x-4">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggle(todo.id)}
                  className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{todo.title}</h3>
                  {todo.description && (
                    <p className="text-sm text-gray-600 mt-1">{todo.description}</p>
                  )}
                  <div className="flex items-center space-x-2 mt-2">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded ${
                        todo.priority === 'high'
                          ? 'bg-red-100 text-red-800'
                          : todo.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {todo.priority === 'high' ? '높음' : todo.priority === 'medium' ? '보통' : '낮음'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Todos */}
      {completedTodos.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">완료됨 ({completedTodos.length})</h2>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <div key={todo.id} className="card flex items-start space-x-4 opacity-60">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggle(todo.id)}
                  className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 line-through">{todo.title}</h3>
                  {todo.description && (
                    <p className="text-sm text-gray-600 mt-1 line-through">{todo.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {todos.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">아직 할 일이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-2">새로운 할 일을 추가해보세요!</p>
        </div>
      )}
    </div>
  );
}


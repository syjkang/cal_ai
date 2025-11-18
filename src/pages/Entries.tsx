import { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { GPTService } from '../services/gptService';
import { formatDate } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import type { DailyEntry } from '../types';

export default function Entries() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formContent, setFormContent] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const loaded = StorageService.getEntries();
    setEntries(loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const handleSave = async () => {
    if (!formContent.trim()) return;

    setIsLoading(true);
    try {
      const entry: DailyEntry = {
        id: generateId(),
        date: selectedDate,
        content: formContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // AI 요약 생성 (GPT API Key가 설정된 경우에만)
      try {
        entry.summary = await GPTService.summarizeEntry(formContent);
      } catch (error) {
        console.error('요약 생성 실패:', error);
        // GPT API Key가 없어도 기록은 저장됨
      }

      StorageService.saveEntry(entry);
      loadEntries();
      setFormContent('');
      setShowForm(false);
    } catch (error) {
      console.error('저장 실패:', error);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('이 기록을 삭제하시겠습니까?')) {
      StorageService.deleteEntry(id);
      loadEntries();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">일상 기록</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? '취소' : '+ 새 기록'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                날짜
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                내용
              </label>
              <textarea
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder="오늘 하루를 기록해보세요..."
                rows={8}
                className="input resize-none"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormContent('');
                }}
                className="btn-secondary"
                disabled={isLoading}
              >
                취소
              </button>
              <button
                onClick={handleSave}
                className="btn-primary"
                disabled={isLoading || !formContent.trim()}
              >
                {isLoading ? '저장 중...' : '저장하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">아직 기록이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-2">첫 번째 기록을 작성해보세요!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div key={entry.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-2">{formatDate(entry.date)}</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{entry.content}</p>
                  {entry.summary && (
                    <div className="mt-4 p-3 bg-primary-50 rounded-lg">
                      <p className="text-xs font-medium text-primary-700 mb-1">AI 요약</p>
                      <p className="text-sm text-primary-900">{entry.summary}</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="ml-4 text-red-600 hover:text-red-700 text-sm"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


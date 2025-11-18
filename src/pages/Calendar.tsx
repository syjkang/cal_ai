import { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { GPTService } from '../services/gptService';
import { formatDate } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import type { CalendarEvent } from '../types';

export default function Calendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formTime, setFormTime] = useState('');
  const [formDescription, setFormDescription] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = () => {
    const loaded = StorageService.getEvents();
    setEvents(loaded.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  };

  const handleSave = () => {
    if (!formTitle.trim()) return;

    const event: CalendarEvent = {
      id: generateId(),
      title: formTitle,
      date: formDate,
      time: formTime || undefined,
      description: formDescription || undefined,
    };

    StorageService.saveEvent(event);
    loadEvents();
    setFormTitle('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormTime('');
    setFormDescription('');
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('이 이벤트를 삭제하시겠습니까?')) {
      StorageService.deleteEvent(id);
      loadEvents();
    }
  };

  const handleGenerateSummary = async () => {
    if (events.length === 0) {
      alert('요약할 이벤트가 없습니다.');
      return;
    }

    setIsLoading(true);
    try {
      const summaryText = await GPTService.summarizeCalendar(
        events.map((e) => ({ title: e.title, date: e.date }))
      );
      setSummary(summaryText);
      setShowSummary(true);
    } catch (error) {
      console.error('요약 생성 실패:', error);
      alert('요약 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const groupedEvents = events.reduce((acc, event) => {
    const date = event.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(event);
    return acc;
  }, {} as Record<string, CalendarEvent[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">캘린더</h1>
        <div className="flex space-x-3">
          {events.length > 0 && (
            <button
              onClick={handleGenerateSummary}
              className="btn-secondary"
              disabled={isLoading}
            >
              {isLoading ? '요약 생성 중...' : 'AI 요약 생성'}
            </button>
          )}
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary"
          >
            {showForm ? '취소' : '+ 새 이벤트'}
          </button>
        </div>
      </div>

      {showSummary && summary && (
        <div className="card bg-primary-50 border-primary-200">
          <div className="flex items-start justify-between mb-2">
            <h2 className="text-lg font-bold text-primary-900">AI 캘린더 요약</h2>
            <button
              onClick={() => setShowSummary(false)}
              className="text-primary-600 hover:text-primary-700"
            >
              ✕
            </button>
          </div>
          <p className="text-primary-900 whitespace-pre-wrap">{summary}</p>
        </div>
      )}

      {showForm && (
        <div className="card">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                제목
              </label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="이벤트 제목"
                className="input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  날짜
                </label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  시간 (선택)
                </label>
                <input
                  type="time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  className="input"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                설명 (선택)
              </label>
              <textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="이벤트 설명"
                rows={3}
                className="input resize-none"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormTitle('');
                  setFormDate(new Date().toISOString().split('T')[0]);
                  setFormTime('');
                  setFormDescription('');
                }}
                className="btn-secondary"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                className="btn-primary"
                disabled={!formTitle.trim()}
              >
                저장하기
              </button>
            </div>
          </div>
        </div>
      )}

      {events.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">아직 이벤트가 없습니다.</p>
          <p className="text-gray-400 text-sm mt-2">첫 번째 이벤트를 추가해보세요!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEvents)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, dateEvents]) => (
              <div key={date} className="card">
                <h2 className="text-lg font-bold text-gray-900 mb-4">
                  {formatDate(date)}
                </h2>
                <div className="space-y-3">
                  {dateEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-gray-900">{event.title}</h3>
                          {event.time && (
                            <span className="text-sm text-gray-500">⏰ {event.time}</span>
                          )}
                        </div>
                        {event.description && (
                          <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="ml-4 text-red-600 hover:text-red-700 text-sm"
                      >
                        삭제
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}


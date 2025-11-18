import type { DailyEntry, Todo, CalendarEvent, FoodAnalysis } from '../types';

const STORAGE_KEYS = {
  ENTRIES: 'cal_ai_entries',
  TODOS: 'cal_ai_todos',
  EVENTS: 'cal_ai_events',
  FOOD_ANALYSES: 'cal_ai_food_analyses',
  USER: 'cal_ai_user',
} as const;

export class StorageService {
  /**
   * 일상 기록 저장/로드
   */
  static getEntries(): DailyEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveEntry(entry: DailyEntry): void {
    const entries = this.getEntries();
    const index = entries.findIndex((e) => e.id === entry.id);
    
    if (index >= 0) {
      entries[index] = { ...entry, updatedAt: new Date().toISOString() };
    } else {
      entries.push(entry);
    }
    
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  }

  static deleteEntry(id: string): void {
    const entries = this.getEntries().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  }

  /**
   * 할 일 저장/로드
   */
  static getTodos(): Todo[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TODOS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveTodo(todo: Todo): void {
    const todos = this.getTodos();
    const index = todos.findIndex((t) => t.id === todo.id);
    
    if (index >= 0) {
      todos[index] = todo;
    } else {
      todos.push(todo);
    }
    
    localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
  }

  static deleteTodo(id: string): void {
    const todos = this.getTodos().filter((t) => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
  }

  /**
   * 캘린더 이벤트 저장/로드
   */
  static getEvents(): CalendarEvent[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EVENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveEvent(event: CalendarEvent): void {
    const events = this.getEvents();
    const index = events.findIndex((e) => e.id === event.id);
    
    if (index >= 0) {
      events[index] = event;
    } else {
      events.push(event);
    }
    
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  }

  static deleteEvent(id: string): void {
    const events = this.getEvents().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  }

  /**
   * 음식 분석 저장/로드
   */
  static getFoodAnalyses(): FoodAnalysis[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FOOD_ANALYSES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveFoodAnalysis(analysis: FoodAnalysis): void {
    const analyses = this.getFoodAnalyses();
    const index = analyses.findIndex((a) => a.id === analysis.id);
    
    if (index >= 0) {
      analyses[index] = analysis;
    } else {
      analyses.push(analysis);
    }
    
    localStorage.setItem(STORAGE_KEYS.FOOD_ANALYSES, JSON.stringify(analyses));
  }

  static deleteFoodAnalysis(id: string): void {
    const analyses = this.getFoodAnalyses().filter((a) => a.id !== id);
    localStorage.setItem(STORAGE_KEYS.FOOD_ANALYSES, JSON.stringify(analyses));
  }

  /**
   * 전체 데이터 초기화
   */
  static clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  }
}


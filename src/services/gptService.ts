import type { GPTRequest, GPTResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class GPTService {
  /**
   * GPT API를 호출하여 텍스트 생성
   */
  static async generateText(request: GPTRequest): Promise<GPTResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/gpt/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: request.prompt,
          context: request.context,
          max_tokens: request.maxTokens || 1000,
          temperature: request.temperature || 0.7,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // 사용량 통계 업데이트
      if (data.usage) {
        GPTService.updateUsageStats(data.usage);
      }
      
      return {
        content: data.content,
        usage: data.usage,
      };
    } catch (error) {
      console.error('GPT API Error:', error);
      throw error;
    }
  }

  /**
   * 사용량 통계 업데이트
   */
  static updateUsageStats(usage: { totalTokens: number }): void {
    try {
      const stored = localStorage.getItem('cal_ai_usage_stats');
      const stats = stored
        ? JSON.parse(stored)
        : {
            totalRequests: 0,
            totalTokens: 0,
            lastReset: new Date().toISOString(),
          };
      
      stats.totalRequests += 1;
      stats.totalTokens += usage.totalTokens;
      
      localStorage.setItem('cal_ai_usage_stats', JSON.stringify(stats));
    } catch (error) {
      console.error('Failed to update usage stats:', error);
    }
  }

  /**
   * 일상 기록 요약 생성
   */
  static async summarizeEntry(content: string): Promise<string> {
    const prompt = `다음 일상 기록을 간결하고 명확하게 요약해주세요:\n\n${content}`;
    const response = await this.generateText({
      prompt,
      maxTokens: 200,
      temperature: 0.5,
    });
    return response.content;
  }

  /**
   * 캘린더 이벤트 자동 요약
   */
  static async summarizeCalendar(events: Array<{ title: string; date: string }>): Promise<string> {
    const eventsText = events
      .map((e) => `${e.date}: ${e.title}`)
      .join('\n');
    
    const prompt = `다음 캘린더 이벤트들을 요약하고 주요 일정을 강조해주세요:\n\n${eventsText}`;
    const response = await this.generateText({
      prompt,
      maxTokens: 300,
      temperature: 0.5,
    });
    return response.content;
  }

  /**
   * 할 일 자동 생성
   */
  static async generateTodos(context: string): Promise<string[]> {
    const prompt = `다음 내용을 바탕으로 구체적이고 실행 가능한 할 일 목록을 생성해주세요. 각 항목은 한 줄로 작성해주세요:\n\n${context}`;
    const response = await this.generateText({
      prompt,
      maxTokens: 500,
      temperature: 0.7,
    });
    
    // 응답을 줄 단위로 분리하여 배열로 반환
    return response.content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && /^[-•*]\s/.test(line) || /^\d+\.\s/.test(line))
      .map((line) => line.replace(/^[-•*]\s/, '').replace(/^\d+\.\s/, ''));
  }
}


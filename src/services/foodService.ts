import type { FoodAnalysis, FoodItem } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class FoodService {
  /**
   * 음식 사진 분석 (GPT Vision API)
   */
  static async analyzeFoodImage(imageBase64: string): Promise<{
    foods: FoodItem[];
    totalCalories: number;
    totalProtein?: number;
    totalCarbs?: number;
    totalFat?: number;
    analysis?: string;
  }> {
    try {
      // base64 이미지 URL 형식으로 변환
      const imageUrl = `data:image/jpeg;base64,${imageBase64}`;

      const response = await fetch(`${API_BASE_URL}/gpt/analyze-food`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        foods: data.foods || [],
        totalCalories: data.totalCalories || 0,
        totalProtein: data.totalProtein,
        totalCarbs: data.totalCarbs,
        totalFat: data.totalFat,
        analysis: data.analysis,
      };
    } catch (error) {
      console.error('Food analysis error:', error);
      throw error;
    }
  }

  /**
   * 이미지를 base64로 변환
   */
  static async imageToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // data:image/jpeg;base64, 부분 제거
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}


import { useState, useEffect, useRef } from 'react';
import { StorageService } from '../services/storageService';
import { FoodService } from '../services/foodService';
import { formatDate } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import type { FoodAnalysis } from '../types';

export default function Calories() {
  const [analyses, setAnalyses] = useState<FoodAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = () => {
    const loaded = StorageService.getFoodAnalyses();
    setAnalyses(loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 이미지 파일만 허용
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    setSelectedFile(file);

    // 미리보기 생성
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    try {
      // 이미지를 base64로 변환
      const imageBase64 = await FoodService.imageToBase64(selectedFile);

      // GPT Vision API로 분석
      const result = await FoodService.analyzeFoodImage(imageBase64);

      // 분석 결과 저장
      const analysis: FoodAnalysis = {
        id: generateId(),
        imageUrl: selectedImage || '',
        date: selectedDate,
        foods: result.foods,
        totalCalories: result.totalCalories,
        totalProtein: result.totalProtein,
        totalCarbs: result.totalCarbs,
        totalFat: result.totalFat,
        analysis: result.analysis,
        createdAt: new Date().toISOString(),
      };

      StorageService.saveFoodAnalysis(analysis);
      loadAnalyses();

      // 초기화
      setSelectedImage(null);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('분석 실패:', error);
      alert('음식 분석 중 오류가 발생했습니다. GPT API Key가 설정되어 있는지 확인해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('이 분석을 삭제하시겠습니까?')) {
      StorageService.deleteFoodAnalysis(id);
      loadAnalyses();
    }
  };

  const totalCaloriesToday = analyses
    .filter((a) => a.date === new Date().toISOString().split('T')[0])
    .reduce((sum, a) => sum + a.totalCalories, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">칼로리 분석</h1>
          <p className="text-sm text-gray-500 mt-1">
            오늘 총 칼로리: <span className="font-bold text-primary-600">{totalCaloriesToday}kcal</span>
          </p>
        </div>
      </div>

      {/* 이미지 업로드 섹션 */}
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
              음식 사진
            </label>
            <div className="flex items-center space-x-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="food-image-input"
              />
              <label
                htmlFor="food-image-input"
                className="flex-1 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors"
              >
                {selectedImage ? (
                  <img
                    src={selectedImage}
                    alt="Selected food"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                ) : (
                  <div>
                    <div className="text-4xl mb-2">📷</div>
                    <p className="text-gray-600">사진을 선택하거나 드래그하세요</p>
                    <p className="text-sm text-gray-400 mt-1">JPG, PNG, WebP 지원</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {selectedImage && (
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setSelectedImage(null);
                  setSelectedFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="btn-secondary"
                disabled={isLoading}
              >
                취소
              </button>
              <button
                onClick={handleAnalyze}
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? '분석 중...' : '칼로리 분석하기'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 분석 결과 목록 */}
      {analyses.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 text-lg">아직 분석한 음식이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-2">음식 사진을 업로드하여 칼로리를 분석해보세요!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {analyses.map((analysis) => (
            <div key={analysis.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-2">{formatDate(analysis.date)}</p>
                  <div className="flex items-center space-x-4 mb-4">
                    {analysis.imageUrl && (
                      <img
                        src={analysis.imageUrl}
                        alt="Food"
                        className="w-32 h-32 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1">
                      <div className="text-2xl font-bold text-primary-600 mb-2">
                        {analysis.totalCalories} kcal
                      </div>
                      {(analysis.totalProtein || analysis.totalCarbs || analysis.totalFat) && (
                        <div className="flex space-x-4 text-sm">
                          {analysis.totalProtein && (
                            <div>
                              <span className="text-gray-500">단백질:</span>{' '}
                              <span className="font-medium">{analysis.totalProtein}g</span>
                            </div>
                          )}
                          {analysis.totalCarbs && (
                            <div>
                              <span className="text-gray-500">탄수화물:</span>{' '}
                              <span className="font-medium">{analysis.totalCarbs}g</span>
                            </div>
                          )}
                          {analysis.totalFat && (
                            <div>
                              <span className="text-gray-500">지방:</span>{' '}
                              <span className="font-medium">{analysis.totalFat}g</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {analysis.foods.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-sm font-medium text-gray-700 mb-2">음식 목록:</h3>
                      <ul className="space-y-1">
                        {analysis.foods.map((food, index) => (
                          <li key={index} className="text-sm text-gray-600">
                            • {food.name}
                            {food.quantity && <span className="text-gray-400"> ({food.quantity})</span>}
                            <span className="font-medium text-gray-900 ml-2">{food.calories}kcal</span>
                            {food.protein && (
                              <span className="text-gray-400 ml-2">
                                P:{food.protein}g C:{food.carbs || 0}g F:{food.fat || 0}g
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.analysis && (
                    <div className="p-3 bg-primary-50 rounded-lg">
                      <p className="text-xs font-medium text-primary-700 mb-1">AI 분석</p>
                      <p className="text-sm text-primary-900">{analysis.analysis}</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(analysis.id)}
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


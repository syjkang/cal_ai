import type { VercelRequest, VercelResponse } from '@vercel/node';

interface FoodAnalysisRequest {
  imageUrl: string; // base64 encoded image
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('OPENAI_API_KEY is not set');
    return res.status(500).json({ error: 'OpenAI API key is not configured' });
  }

  try {
    const { imageUrl } = req.body as FoodAnalysisRequest;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    // GPT-4 Vision API 호출
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o', // Vision 지원 모델
        messages: [
          {
            role: 'system',
            content: `You are a nutrition expert. Analyze food images and provide:
1. List of foods identified in the image
2. Estimated calories for each food item
3. Estimated protein, carbs, and fat (in grams) for each food
4. Total calories and macronutrients
5. Brief analysis in Korean

Respond in JSON format:
{
  "foods": [
    {
      "name": "food name in Korean",
      "calories": number,
      "protein": number (grams),
      "carbs": number (grams),
      "fat": number (grams),
      "quantity": "estimated quantity"
    }
  ],
  "totalCalories": number,
  "totalProtein": number,
  "totalCarbs": number,
  "totalFat": number,
  "analysis": "brief analysis in Korean"
}`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: '이 음식 사진을 분석하고 칼로리와 영양 정보를 제공해주세요. 한국어로 응답해주세요.',
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 1000,
        temperature: 0.3, // 더 정확한 분석을 위해 낮은 temperature
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('OpenAI API Error:', error);
      return res.status(response.status).json({ 
        error: error.error?.message || 'Failed to analyze image' 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    // JSON 파싱 시도
    let analysis;
    try {
      // JSON 코드 블록이 있는 경우 추출
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : content;
      analysis = JSON.parse(jsonString);
    } catch (parseError) {
      // JSON 파싱 실패 시 텍스트에서 정보 추출 시도
      console.error('JSON parse error, trying to extract from text:', parseError);
      // 간단한 fallback
      analysis = {
        foods: [],
        totalCalories: 0,
        analysis: content,
      };
    }

    // 사용량 정보 추출
    const usage = data.usage ? {
      promptTokens: data.usage.prompt_tokens,
      completionTokens: data.usage.completion_tokens,
      totalTokens: data.usage.total_tokens,
    } : undefined;

    console.log('Food Analysis Usage:', usage);

    return res.status(200).json({
      ...analysis,
      usage,
    });
  } catch (error) {
    console.error('Error in food analysis handler:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}


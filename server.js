import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 환경 변수 로드
let OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// .env.local 파일에서 API 키 읽기 (개발용)
try {
  const envPath = join(__dirname, '.env.local');
  const envContent = readFileSync(envPath, 'utf-8');
  const keyMatch = envContent.match(/OPENAI_API_KEY=(.+)/);
  if (keyMatch) {
    OPENAI_API_KEY = keyMatch[1].trim();
    console.log('✅ API 키를 .env.local에서 로드했습니다');
  }
} catch (error) {
  console.log('⚠️  .env.local 파일을 찾을 수 없습니다');
}

if (!OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY가 설정되지 않았습니다!');
  console.log('💡 .env.local 파일을 만들고 OPENAI_API_KEY를 설정하세요');
}

// 음식 분석 API
app.post('/api/gpt/analyze-food', async (req, res) => {
  if (!OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OpenAI API key is not configured' });
  }

  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    console.log('🍎 음식 분석 요청 받음');

    // GPT-4 Vision API 호출
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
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
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('❌ OpenAI API Error:', error);
      return res.status(response.status).json({ 
        error: error.error?.message || 'Failed to analyze image' 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    // JSON 파싱
    let analysis;
    try {
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : content;
      analysis = JSON.parse(jsonString);
      console.log('✅ 분석 완료:', analysis.totalCalories, 'kcal');
    } catch (parseError) {
      console.error('⚠️  JSON 파싱 실패:', parseError);
      analysis = {
        foods: [],
        totalCalories: 0,
        analysis: content,
      };
    }

    return res.status(200).json(analysis);
  } catch (error) {
    console.error('❌ 서버 오류:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
});

// GPT 텍스트 생성 API
app.post('/api/gpt/generate', async (req, res) => {
  if (!OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OpenAI API key is not configured' });
  }

  try {
    const { prompt, context, max_tokens = 1000, temperature = 0.7 } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that helps users manage their daily life, calendar, and tasks. Respond in Korean.',
          },
          {
            role: 'user',
            content: fullPrompt,
          },
        ],
        max_tokens,
        temperature,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      return res.status(response.status).json({ 
        error: error.error?.message || 'Failed to generate response' 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    const usage = data.usage ? {
      promptTokens: data.usage.prompt_tokens,
      completionTokens: data.usage.completion_tokens,
      totalTokens: data.usage.total_tokens,
    } : undefined;

    return res.status(200).json({
      content,
      usage,
    });
  } catch (error) {
    console.error('❌ 서버 오류:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API 서버가 http://localhost:${PORT}에서 실행 중입니다`);
  console.log(`📝 API 키 상태: ${OPENAI_API_KEY ? '✅ 설정됨' : '❌ 설정 안됨'}`);
});


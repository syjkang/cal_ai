import type { VercelRequest, VercelResponse } from '@vercel/node';

interface GPTRequest {
  prompt: string;
  context?: string;
  max_tokens?: number;
  temperature?: number;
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
    const { prompt, context, max_tokens = 1000, temperature = 0.7 } = req.body as GPTRequest;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Rate limiting 체크 (간단한 구현)
    // 실제 운영 환경에서는 Redis나 다른 저장소를 사용하는 것이 좋습니다
    const rateLimitKey = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    // TODO: Rate limiting 구현

    // OpenAI API 호출
    const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o', // 또는 'gpt-4.1' 등 사용할 모델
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
      console.error('OpenAI API Error:', error);
      return res.status(response.status).json({ 
        error: error.error?.message || 'Failed to generate response' 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    // 사용량 정보 추출
    const usage = data.usage ? {
      promptTokens: data.usage.prompt_tokens,
      completionTokens: data.usage.completion_tokens,
      totalTokens: data.usage.total_tokens,
    } : undefined;

    // 로깅 (운영 환경에서는 적절한 로깅 서비스 사용)
    console.log('GPT API Usage:', usage);

    return res.status(200).json({
      content,
      usage,
    });
  } catch (error) {
    console.error('Error in GPT API handler:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}


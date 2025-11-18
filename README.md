<<<<<<< HEAD
# cal_ai
=======
# Cal AI - Daily AI Assistant

GPT 기반 일상 기록, 캘린더 자동 요약, 할 일 생성 웹 애플리케이션

## 🚀 주요 기능

- **일상 기록**: GPT-4o를 활용한 일상 기록 작성 및 자동 요약
- **캘린더 관리**: 이벤트 관리 및 AI 기반 캘린더 요약
- **할 일 관리**: 직접 작성 또는 AI로 자동 생성
- **PWA 지원**: 모바일 웹에서 앱처럼 사용 가능
- **멀티 플랫폼**: iOS 앱과 유사한 UX 제공

## 🛠 기술 스택

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **AI**: OpenAI GPT-4o API
- **Storage**: Local Storage (Supabase 옵션 지원)
- **Deployment**: Vercel Serverless Functions
- **PWA**: Progressive Web App

## 📦 설치 및 실행

### 사전 요구사항

- Node.js 18+ 
- npm 또는 yarn
- OpenAI API Key

### 로컬 개발

1. 저장소 클론 및 의존성 설치:
```bash
npm install
```

2. 환경 변수 설정:
   - Vercel 배포 시: Vercel 대시보드에서 `OPENAI_API_KEY` 환경 변수 설정
   - 로컬 개발 시: `.env.local` 파일 생성 (선택사항)

3. 개발 서버 실행:
```bash
npm run dev
```

4. 브라우저에서 `http://localhost:3000` 접속

### 빌드

```bash
npm run build
```

빌드된 파일은 `dist` 디렉토리에 생성됩니다.

## 🌐 배포 (Vercel)

1. Vercel 계정 생성 및 프로젝트 연결
2. 환경 변수 설정:
   - `OPENAI_API_KEY`: OpenAI API 키
3. 자동 배포 완료

### Vercel 환경 변수 설정

Vercel 대시보드 > Settings > Environment Variables에서:
- `OPENAI_API_KEY`: `sk-...` (OpenAI API 키)

### Supabase 설정 (선택사항)

OAuth 인증을 사용하려면:

1. [Supabase](https://supabase.com)에서 프로젝트 생성
2. 환경 변수 설정:
   - `VITE_SUPABASE_URL`: Supabase 프로젝트 URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase Anon Key
3. Supabase 대시보드에서 OAuth 제공자 설정 (Google/Apple)

**참고**: Supabase를 설정하지 않아도 Local Storage 기반으로 작동합니다.

## 📁 프로젝트 구조

```
cal_ai/
├── api/                 # Vercel Serverless Functions
│   └── gpt/
│       └── generate.ts  # GPT API 프록시
├── public/              # 정적 파일
│   └── manifest.json    # PWA 매니페스트
├── src/
│   ├── components/      # React 컴포넌트
│   │   └── Layout.tsx
│   ├── pages/          # 페이지 컴포넌트
│   │   ├── Home.tsx
│   │   ├── Entries.tsx
│   │   ├── Todos.tsx
│   │   └── Calendar.tsx
│   ├── services/       # 비즈니스 로직
│   │   ├── gptService.ts
│   │   ├── storageService.ts
│   │   └── rateLimiter.ts
│   ├── types/          # TypeScript 타입
│   │   └── index.ts
│   ├── utils/          # 유틸리티 함수
│   │   ├── dateUtils.ts
│   │   └── idUtils.ts
│   ├── App.tsx         # 메인 앱 컴포넌트
│   ├── main.tsx        # 진입점
│   └── index.css       # 전역 스타일
├── vercel.json         # Vercel 설정
├── vite.config.ts      # Vite 설정
└── tailwind.config.js  # Tailwind 설정
```

## 🔒 보안

- OpenAI API 키는 서버리스 함수 내부에만 저장 (프론트엔드 노출 방지)
- Rate Limiting 적용 (API 사용량 제한)
- CORS 설정으로 안전한 API 호출

## 📊 사용량 모니터링

GPT API 사용량은 서버리스 함수에서 자동으로 로깅됩니다. 
실제 운영 환경에서는 Vercel Analytics나 다른 모니터링 도구를 연동할 수 있습니다.

## 🎨 커스터마이징

### 테마 색상 변경

`tailwind.config.js`에서 `primary` 색상을 수정하세요.

### GPT 모델 변경

`api/gpt/generate.ts`에서 `model` 필드를 변경하세요:
- `gpt-4o` (기본값)
- `gpt-4.1`
- `gpt-4-turbo`

## 📝 라이선스

MIT

## 🤝 기여

이슈 및 PR 환영합니다!
>>>>>>> 7e5c047 (Initial commit: Cal AI app - GPT 기반 일상 기록, 캘린더, 할 일 관리)

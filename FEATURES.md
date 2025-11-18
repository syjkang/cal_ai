# 📋 Cal AI 기능 가이드

## ✅ GPT API Key 없이 사용 가능한 기능

다음 기능들은 **GPT API Key 없이도** 완전히 작동합니다:

### 1. 일상 기록 관리
- ✅ 기록 작성/수정/삭제
- ✅ 날짜별 기록 조회
- ✅ Local Storage에 자동 저장
- ❌ AI 자동 요약 (GPT API Key 필요)

### 2. 할 일 관리
- ✅ 할 일 추가/수정/삭제
- ✅ 완료 체크
- ✅ 우선순위 설정 (높음/보통/낮음)
- ✅ Local Storage에 자동 저장
- ❌ AI로 할 일 자동 생성 (GPT API Key 필요)

### 3. 캘린더 관리
- ✅ 이벤트 추가/수정/삭제
- ✅ 날짜별 이벤트 조회
- ✅ 시간 설정
- ✅ Local Storage에 자동 저장
- ❌ AI 캘린더 요약 (GPT API Key 필요)

### 4. 사용자 인증
- ✅ 익명 사용자 모드 (Local Storage)
- ❌ Google/Apple OAuth (Supabase 설정 필요)

## 🔑 GPT API Key가 필요한 기능

다음 기능들을 사용하려면 GPT API Key가 필요합니다:

1. **일상 기록 자동 요약**
   - 기록 저장 시 자동으로 요약 생성

2. **AI 할 일 생성**
   - 컨텍스트를 입력하면 AI가 할 일 목록 자동 생성

3. **캘린더 AI 요약**
   - 캘린더 이벤트들을 AI가 요약

## 🚀 GPT API Key 설정 방법

### 방법 1: Vercel에 배포 (권장)

1. GitHub에 프로젝트 푸시
2. [Vercel](https://vercel.com)에 프로젝트 연결
3. Settings > Environment Variables에서:
   - `OPENAI_API_KEY`: `sk-...` (OpenAI API 키)
4. 재배포

### 방법 2: 로컬에서 Vercel CLI 사용

```bash
# Vercel CLI 설치
npm install -g vercel

# 프로젝트 초기화
vercel

# 환경 변수 설정
vercel env add OPENAI_API_KEY

# 로컬 개발 서버 실행 (서버리스 함수 포함)
vercel dev
```

### 방법 3: 직접 API 프록시 서버 구축

`api/gpt/generate.ts`를 Express나 다른 서버로 호스팅하고 환경 변수 설정

## 📝 현재 상태 확인

앱을 실행하면:
- GPT API Key가 없어도 모든 기본 기능 사용 가능
- AI 기능을 사용하려고 하면 에러가 발생하지만, 기본 기능은 정상 작동
- 브라우저 콘솔에서 에러 메시지 확인 가능

## 💡 추천 사용 흐름

1. **먼저 기본 기능 테스트** (GPT API Key 없이)
   - 일상 기록 작성
   - 할 일 추가
   - 캘린더 이벤트 추가

2. **GPT API Key 설정 후 AI 기능 사용**
   - Vercel에 배포
   - 환경 변수 설정
   - AI 기능 테스트


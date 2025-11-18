# 🚀 Cal AI 빠른 시작 가이드

## 로컬 개발 환경 실행

### 1. 의존성 설치 (이미 완료된 경우 생략 가능)

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

### 3. GPT API 기능 사용하기

GPT API 기능을 사용하려면 **Vercel에 배포**하거나 **로컬에서 API 프록시를 설정**해야 합니다.

#### 옵션 A: Vercel에 배포 (권장)

1. GitHub에 프로젝트 푸시
2. [Vercel](https://vercel.com)에 로그인 및 프로젝트 연결
3. 환경 변수 설정:
   - `OPENAI_API_KEY`: OpenAI API 키 (sk-...)
4. 자동 배포 완료

#### 옵션 B: 로컬에서 테스트 (Vercel CLI 사용)

```bash
# Vercel CLI 설치
npm install -g vercel

# 로컬에서 Vercel 함수 실행
vercel dev
```

환경 변수는 `.env.local` 파일에 설정:
```
OPENAI_API_KEY=sk-your-api-key-here
```

## 주요 명령어

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview

# 린터 실행
npm run lint
```

## 기능 테스트

### 1. Local Storage 기능 (GPT API 없이)
- 일상 기록 작성/삭제
- 할 일 추가/완료
- 캘린더 이벤트 추가/삭제

### 2. GPT API 기능 (배포 후)
- 일상 기록 자동 요약
- 캘린더 AI 요약
- AI로 할 일 자동 생성

## 문제 해결

### GPT API 오류가 발생하는 경우
- Vercel 환경 변수에 `OPENAI_API_KEY`가 설정되어 있는지 확인
- API 키가 유효한지 확인
- Vercel 함수 로그 확인

### 빌드 오류가 발생하는 경우
```bash
# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```


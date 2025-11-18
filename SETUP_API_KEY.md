# 🔑 API 키 설정 완료 가이드

## ✅ API 키 정보
```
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
```

## 🚀 로컬 개발 환경 설정

### 1단계: Vercel CLI 설치

```bash
npm install -g vercel
```

### 2단계: Vercel 프로젝트 초기화

```bash
cd /home/jun/dev/cal_ai
vercel
```

프롬프트에 따라:
- Set up and deploy? **Y**
- Which scope? (기본값 사용)
- Link to existing project? **N**
- What's your project's name? **cal-ai** (또는 원하는 이름)
- In which directory is your code located? **./** (기본값)

### 3단계: 환경 변수 설정

```bash
vercel env add OPENAI_API_KEY
```

프롬프트에 따라:
- What's the value of OPENAI_API_KEY? 
  → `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` 입력
- Which Environments should it be available for?
  → **Development, Preview, Production** 모두 선택 (스페이스바로 선택)

### 4단계: 로컬 개발 서버 실행

```bash
vercel dev
```

이제 `http://localhost:3000`에서 GPT API 기능을 사용할 수 있습니다!

## 🌐 Vercel 배포 (선택사항)

이미 Vercel CLI로 초기화했다면:

```bash
vercel --prod
```

또는 GitHub에 푸시하면 자동 배포됩니다.

## ⚠️ 보안 주의사항

1. **API 키를 절대 Git에 커밋하지 마세요**
   - `.env.local` 파일은 `.gitignore`에 포함되어 있습니다
   - 코드에 직접 작성하지 마세요

2. **API 키 노출 시 즉시 재생성**
   - OpenAI 대시보드에서 새 키 생성
   - 기존 키 삭제

3. **비용 관리**
   - OpenAI API는 사용량에 따라 비용 발생
   - 사용량 모니터링: https://platform.openai.com/usage

## 🧪 테스트

1. 개발 서버 실행: `vercel dev`
2. 브라우저에서 `http://localhost:3000` 접속
3. 칼로리 페이지(`/calories`)로 이동
4. 음식 사진 업로드 및 분석 테스트

## 📝 문제 해결

### "OpenAI API key is not configured" 오류
- `vercel env ls`로 환경 변수 확인
- `vercel env add OPENAI_API_KEY`로 다시 설정

### 포트 충돌
- `vercel dev -p 3001`로 다른 포트 사용

### API 호출 실패
- API 키 유효성 확인
- OpenAI 계정 크레딧 확인
- 네트워크 연결 확인


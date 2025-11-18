# 🔑 API 키 설정 가이드

## ✅ API 키가 설정되었습니다!

API 키가 `.env.local` 파일에 저장되었습니다. 이 파일은 Git에 커밋되지 않습니다.

## 🚀 사용 방법

### 방법 1: Vercel CLI로 로컬 개발 (권장)

서버리스 함수를 로컬에서 실행하려면 Vercel CLI를 사용해야 합니다:

```bash
# Vercel CLI 설치 (아직 설치하지 않은 경우)
npm install -g vercel

# Vercel 프로젝트 초기화 (처음 한 번만)
vercel

# 환경 변수 설정
vercel env add OPENAI_API_KEY
# 프롬프트가 나오면: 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 입력

# 로컬 개발 서버 실행 (서버리스 함수 포함)
vercel dev
```

이제 `http://localhost:3000`에서 GPT API 기능을 사용할 수 있습니다.

### 방법 2: Vercel에 배포

1. GitHub에 프로젝트 푸시
2. [Vercel](https://vercel.com)에 프로젝트 연결
3. Settings > Environment Variables에서:
   - Key: `OPENAI_API_KEY`
   - Value: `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`
4. 재배포

## ⚠️ 보안 주의사항

1. **절대 Git에 커밋하지 마세요**
   - `.env.local` 파일은 이미 `.gitignore`에 포함되어 있습니다
   - API 키를 코드에 직접 작성하지 마세요

2. **API 키 노출 방지**
   - 공개 저장소에 API 키를 올리지 마세요
   - 다른 사람과 공유하지 마세요
   - 키가 노출되면 OpenAI 대시보드에서 즉시 재생성하세요

3. **비용 관리**
   - OpenAI API는 사용량에 따라 비용이 발생합니다
   - 사용량 모니터링을 위해 OpenAI 대시보드를 확인하세요

## 🧪 테스트

API 키가 제대로 설정되었는지 확인:

1. 개발 서버 실행: `npm run dev`
2. 칼로리 페이지로 이동: `/calories`
3. 음식 사진 업로드 및 분석 시도
4. 브라우저 콘솔에서 오류 확인

## 📝 문제 해결

### "OpenAI API key is not configured" 오류

- Vercel CLI를 사용하는 경우: `vercel env add OPENAI_API_KEY`로 환경 변수 설정
- Vercel 배포의 경우: 대시보드에서 환경 변수 확인

### API 호출 실패

- API 키가 유효한지 확인
- OpenAI 계정에 충분한 크레딧이 있는지 확인
- 네트워크 연결 확인


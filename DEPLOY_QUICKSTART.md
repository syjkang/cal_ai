# ⚡ AWS 빠른 배포 가이드

## 🎯 가장 간단한 방법: AWS Amplify

### 1단계: GitHub에 푸시 (선택사항)

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/cal-ai.git
git push -u origin main
```

**중요**: `.env.local` 파일은 커밋하지 마세요! (이미 `.gitignore`에 포함됨)

### 2단계: AWS Amplify 배포

1. **AWS 콘솔 접속**
   - https://console.aws.amazon.com/amplify 접속
   - AWS 계정 로그인 (없으면 생성)

2. **앱 생성**
   - "New app" > "Host web app" 클릭
   - "GitHub" 선택 (또는 "Deploy without Git provider")

3. **저장소 연결** (GitHub 사용 시)
   - GitHub 계정 인증
   - 저장소 선택
   - 브랜치 선택: `main` 또는 `master`

4. **빌드 설정**
   - App name: `cal-ai` (또는 원하는 이름)
   - Build settings: `amplify.yml` 자동 감지됨
   - 또는 다음 설정 사용:
     ```yaml
     version: 1
     frontend:
       phases:
         preBuild:
           commands:
             - npm install
         build:
           commands:
             - npm run build
       artifacts:
         baseDirectory: dist
         files:
           - '**/*'
     ```

5. **환경 변수 설정** ⚠️ 중요!
   - "Advanced settings" 클릭
   - "Environment variables" 섹션
   - 추가:
     - **Key**: `OPENAI_API_KEY`
     - **Value**: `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`

6. **배포 시작**
   - "Save and deploy" 클릭
   - 약 3-5분 대기

### 3단계: Lambda 함수 추가 (GPT API용)

Amplify는 기본적으로 정적 파일만 호스팅하므로, Lambda 함수를 추가해야 합니다.

#### 옵션 A: Amplify Functions 사용

1. **프로젝트에 Amplify 추가** (로컬에서)
```bash
npm install -g @aws-amplify/cli
amplify init
amplify add function
```

2. **함수 선택**
   - Function name: `gptapi`
   - Runtime: Node.js
   - Function template: Hello World

3. **함수 코드 수정**
   `amplify/backend/function/gptapi/src/index.js` 수정

#### 옵션 B: 기존 Express 서버를 Lambda로 변환

더 간단한 방법: Express 서버를 별도 Lambda로 배포하고 API Gateway 연결

### 4단계: API URL 설정

프로덕션에서는 Lambda URL을 사용해야 합니다.

1. **Lambda URL 생성**
   - AWS Lambda 콘솔
   - 함수 선택 > Configuration > Function URL
   - "Create function URL"
   - Auth type: NONE (또는 AWS_IAM)

2. **프론트엔드 코드 수정**

`src/services/foodService.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.PROD 
    ? 'https://your-lambda-url.lambda-url.us-east-1.on.aws' 
    : '/api');
```

3. **환경 변수 설정** (Amplify)
   - Key: `VITE_API_BASE_URL`
   - Value: Lambda Function URL

### 5단계: 완료!

배포가 완료되면:
- Amplify가 자동으로 URL 생성 (예: `https://main.d1234abcd.amplifyapp.com`)
- 이 URL로 접속하면 앱이 실행됩니다!

---

## 🔄 업데이트 배포

GitHub에 푸시하면 자동으로 재배포됩니다:
```bash
git add .
git commit -m "Update"
git push
```

---

## 📊 비용

- **무료 티어**: 월 1,000분 빌드 시간
- **저장소**: 5GB 무료
- **대역폭**: 월 15GB 무료
- **Lambda**: 월 100만 요청 무료

일반적인 사용량이라면 **무료로 사용 가능**합니다!

---

## 🆘 문제 해결

### 빌드 실패
- 로컬에서 `npm run build` 테스트
- CloudWatch 로그 확인 (Amplify 콘솔 > Build logs)

### API 호출 실패
- Lambda 함수 URL 확인
- CORS 설정 확인
- 환경 변수 확인

### 404 에러
- Rewrites 설정 확인
- `_redirects` 파일 추가:
  ```
  /*    /index.html   200
  ```

---

## 🎉 완료!

이제 Cal AI가 AWS에서 실행 중입니다!


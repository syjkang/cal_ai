# 🚀 GitHub 연동 AWS 배포 가이드

## 📋 단계별 가이드

### 1단계: GitHub 저장소 생성

1. **GitHub 접속**
   - https://github.com 접속
   - 계정 로그인 (syjkang)

2. **새 저장소 생성**
   - 우측 상단 "+" > "New repository" 클릭
   - Repository name: `cal-ai` (또는 원하는 이름)
   - Description: "GPT 기반 일상 기록, 캘린더 요약, 할 일 관리 앱"
   - Public 또는 Private 선택
   - **"Add a README file" 체크 해제** (이미 있음)
   - **"Add .gitignore" 체크 해제** (이미 있음)
   - **"Choose a license" 선택 안 함**
   - "Create repository" 클릭

3. **저장소 URL 확인**
   - 생성 후 나오는 URL 복사
   - 예: `https://github.com/syjkang/cal-ai.git`

---

### 2단계: 로컬 프로젝트 Git 설정

터미널에서 다음 명령어 실행:

```bash
cd /home/jun/dev/cal_ai

# Git 초기화 (아직 안 했다면)
git init

# 현재 브랜치를 main으로 설정
git branch -M main

# 모든 파일 추가 (.gitignore에 제외된 파일은 자동 제외됨)
git add .

# 첫 커밋
git commit -m "Initial commit: Cal AI app"

# GitHub 저장소 연결 (URL은 위에서 복사한 것 사용)
git remote add origin https://github.com/syjkang/cal-ai.git

# GitHub에 푸시
git push -u origin main
```

**⚠️ 주의사항:**
- `.env.local` 파일은 `.gitignore`에 포함되어 있어 자동으로 제외됩니다
- API 키는 절대 Git에 커밋하지 마세요!

---

### 3단계: AWS Amplify와 GitHub 연동

1. **AWS Amplify 콘솔 접속**
   - https://console.aws.amazon.com/amplify 접속
   - AWS 계정 로그인 (없으면 생성)

2. **앱 생성**
   - "New app" > "Host web app" 클릭
   - "GitHub" 선택 ⚠️ **이 옵션 선택!**

3. **GitHub 인증**
   - "Authorize Amplify" 버튼 클릭
   - GitHub 로그인
   - AWS Amplify 앱 권한 승인

4. **저장소 선택**
   - 저장소 선택: `syjkang/cal-ai`
   - 브랜치 선택: `main` (또는 `master`)

5. **빌드 설정**
   - App name: `cal-ai` (자동 입력됨)
   - Build settings: `amplify.yml` 파일이 자동 감지됨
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

6. **환경 변수 설정** ⚠️ 매우 중요!
   - "Advanced settings" 클릭
   - "Environment variables" 섹션으로 스크롤
   - "Add environment variable" 클릭
   - 추가:
     - **Key**: `OPENAI_API_KEY`
     - **Value**: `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`
   - "Save" 클릭

7. **배포 시작**
   - "Save and deploy" 클릭
   - 배포 진행 상황 확인 (약 3-5분 소요)

---

### 4단계: Lambda 함수 설정 (GPT API용)

Amplify는 정적 파일만 호스팅하므로, GPT API를 위해 Lambda 함수가 필요합니다.

#### 옵션 A: AWS Lambda 콘솔에서 직접 생성

1. **Lambda 함수 생성**
   - AWS Lambda 콘솔 접속: https://console.aws.amazon.com/lambda
   - "Create function" 클릭
   - Function name: `cal-ai-gpt-api`
   - Runtime: Node.js 20.x
   - "Create function" 클릭

2. **함수 코드 입력**
   - `api/gpt/analyze-food.ts`와 `api/gpt/generate.ts`의 로직을 Lambda 함수로 변환
   - 또는 `server.js`의 핸들러 부분을 Lambda 형식으로 변환

3. **환경 변수 설정**
   - Configuration > Environment variables
   - Key: `OPENAI_API_KEY`
   - Value: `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`

4. **Function URL 생성**
   - Configuration > Function URL
   - "Create function URL" 클릭
   - Auth type: NONE (또는 AWS_IAM)
   - CORS: 활성화
   - "Save" 클릭
   - Function URL 복사 (예: `https://xxxxx.lambda-url.us-east-1.on.aws/`)

5. **프론트엔드 코드 수정**
   - GitHub에 푸시할 때 Lambda URL을 환경 변수로 사용하도록 설정

---

### 5단계: 프론트엔드 API URL 설정

1. **환경 변수 추가 (Amplify)**
   - Amplify 콘솔 > App settings > Environment variables
   - 추가:
     - Key: `VITE_API_BASE_URL`
     - Value: Lambda Function URL (위에서 복사한 것)

2. **프론트엔드 코드 수정**
   - `src/services/foodService.ts`와 `src/services/gptService.ts`에서
   - `API_BASE_URL`이 환경 변수를 사용하도록 확인

3. **변경사항 커밋 및 푸시**
   ```bash
   git add .
   git commit -m "Update API base URL for production"
   git push
   ```
   - GitHub에 푸시하면 Amplify가 자동으로 재배포합니다!

---

### 6단계: 배포 완료 확인

1. **배포 상태 확인**
   - Amplify 콘솔 > Deployments
   - 빌드 상태 확인
   - 빌드 로그 확인 (오류 발생 시)

2. **배포 URL 확인**
   - Amplify 콘솔 > App settings > General
   - App URL 확인 (예: `https://main.d1234abcd.amplifyapp.com`)

3. **앱 테스트**
   - 배포된 URL로 접속
   - 칼로리 분석 기능 테스트
   - GPT API 호출 확인

---

## 🔄 업데이트 배포

이후 코드를 수정하면:

```bash
git add .
git commit -m "Update: 설명"
git push
```

GitHub에 푸시하면 Amplify가 자동으로 감지하여 재배포합니다!

---

## 📝 체크리스트

배포 전 확인사항:
- [ ] `.env.local` 파일이 Git에 커밋되지 않았는지 확인
- [ ] `.gitignore`에 `.env.local`이 포함되어 있는지 확인
- [ ] `npm run build`가 로컬에서 정상 작동하는지 확인
- [ ] API 키가 Amplify 환경 변수로 설정되었는지 확인
- [ ] Lambda 함수 URL이 설정되었는지 확인

---

## 🆘 문제 해결

### 빌드 실패
- Amplify 콘솔 > Deployments > Build logs 확인
- 로컬에서 `npm run build` 테스트
- `amplify.yml` 설정 확인

### API 호출 실패
- Lambda Function URL 확인
- Lambda 함수의 환경 변수 확인
- CORS 설정 확인
- CloudWatch 로그 확인

### 404 에러 (SPA 라우팅)
- `amplify.yml`에 rewrites 추가:
  ```yaml
  customHeaders:
    - pattern: '**/*'
      headers:
        - key: 'X-Frame-Options'
          value: 'DENY'
  ```
- 또는 `_redirects` 파일 추가:
  ```
  /*    /index.html   200
  ```

### GitHub 인증 실패
- GitHub에서 AWS Amplify 앱 권한 확인
- Settings > Applications > Authorized OAuth Apps
- 권한 재승인

---

## 🎉 완료!

이제 GitHub에 푸시할 때마다 자동으로 배포됩니다!


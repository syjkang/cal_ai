# 🚀 GitHub 연동 배포 단계별 가이드

## 📋 syjkang 계정으로 배포하기

### ✅ 1단계: GitHub 저장소 생성

1. **GitHub 접속**
   - https://github.com 접속
   - syjkang 계정으로 로그인

2. **새 저장소 생성**
   - 우측 상단 "+" 버튼 클릭
   - "New repository" 선택
   
3. **저장소 설정**
   - **Repository name**: `cal-ai`
   - **Description**: `GPT 기반 일상 기록, 캘린더 요약, 할 일 관리 앱`
   - **Public** 또는 **Private** 선택 (원하는 대로)
   - ⚠️ **중요**: 아래 옵션들은 모두 체크 해제!
     - ❌ Add a README file
     - ❌ Add .gitignore
     - ❌ Choose a license
   - "Create repository" 클릭

4. **저장소 URL 확인**
   - 생성 후 나오는 페이지에서 URL 복사
   - 예: `https://github.com/syjkang/cal-ai.git`

---

### ✅ 2단계: 로컬에서 Git 설정 및 푸시

터미널에서 다음 명령어를 순서대로 실행하세요:

```bash
cd /home/jun/dev/cal_ai

# Git 초기화 (이미 완료됨)
git init

# 브랜치를 main으로 변경
git branch -M main

# 모든 파일 추가 ( .gitignore에 제외된 파일은 자동 제외됨 )
git add .

# 첫 커밋
git commit -m "Initial commit: Cal AI app - GPT 기반 일상 기록, 캘린더, 할 일 관리"

# GitHub 저장소 연결 (syjkang/cal-ai로 변경됨)
git remote add origin https://github.com/syjkang/cal-ai.git

# GitHub에 푸시
git push -u origin main
```

**⚠️ 주의사항:**
- GitHub에 저장소를 먼저 만들어야 합니다!
- `.env.local` 파일은 자동으로 제외됩니다 (`.gitignore`에 포함됨)
- API 키는 절대 Git에 커밋되지 않습니다!

---

### ✅ 3단계: AWS Amplify 연동

1. **AWS Amplify 콘솔 접속**
   - https://console.aws.amazon.com/amplify 접속
   - AWS 계정 로그인 (없으면 생성)

2. **앱 생성**
   - "New app" 버튼 클릭
   - "Host web app" 선택

3. **GitHub 연동**
   - "GitHub" 선택 ⚠️ **이 옵션 선택!**
   - "Authorize Amplify" 클릭
   - GitHub 로그인 (syjkang)
   - AWS Amplify 앱 권한 승인

4. **저장소 선택**
   - Repository: `syjkang/cal-ai` 선택
   - Branch: `main` 선택

5. **빌드 설정**
   - App name: `cal-ai` (자동 입력됨)
   - Build settings: `amplify.yml` 파일이 자동 감지됨 ✅

6. **환경 변수 설정** ⚠️ **매우 중요!**
   - "Advanced settings" 클릭
   - "Environment variables" 섹션으로 스크롤
   - "Add environment variable" 클릭
   - 다음 추가:
     ```
     Key: OPENAI_API_KEY
     Value: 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
     ```
   - "Save" 클릭

7. **배포 시작**
   - "Save and deploy" 클릭
   - 약 3-5분 대기
   - 배포 완료 시 URL이 자동 생성됩니다!

---

### ✅ 4단계: Lambda 함수 설정 (GPT API용)

Amplify는 정적 파일만 호스팅하므로, GPT API를 위해 Lambda 함수가 필요합니다.

#### 빠른 설정 방법

1. **AWS Lambda 콘솔 접속**
   - https://console.aws.amazon.com/lambda
   - "Create function" 클릭

2. **함수 생성**
   - Function name: `cal-ai-gpt-api`
   - Runtime: Node.js 20.x
   - "Create function" 클릭

3. **환경 변수 추가**
   - Configuration > Environment variables
   - "Edit" 클릭
   - 다음 추가:
     ```
     Key: OPENAI_API_KEY
     Value: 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
     ```
   - "Save" 클릭

4. **Function URL 생성**
   - Configuration > Function URL
   - "Create function URL" 클릭
   - Auth type: NONE
   - CORS: Enable
   - "Save" 클릭
   - **Function URL 복사** (예: `https://xxxxx.lambda-url.us-east-1.on.aws/`)

5. **함수 코드 입력**
   - `server.js`의 로직을 Lambda 형식으로 변환하여 입력

6. **Amplify 환경 변수 추가**
   - Amplify 콘솔 > App settings > Environment variables
   - 다음 추가:
     ```
     Key: VITE_API_BASE_URL
     Value: [위에서 복사한 Lambda Function URL]
     ```

7. **재배포**
   - GitHub에 다시 푸시하면 자동 재배포됩니다!

---

### ✅ 5단계: 배포 확인

1. **배포 상태 확인**
   - Amplify 콘솔 > Deployments
   - "Provision", "Build", "Deploy" 단계 확인
   - 모든 단계가 완료되면 ✅

2. **배포 URL 확인**
   - Amplify 콘솔 > App settings > General
   - App URL 확인 (예: `https://main.d1234abcd.amplifyapp.com`)

3. **앱 테스트**
   - 배포된 URL로 접속
   - 칼로리 분석 기능 테스트
   - GPT API 호출 확인

---

## 🔄 이후 업데이트 배포

코드를 수정한 후:

```bash
git add .
git commit -m "Update: 변경사항 설명"
git push
```

GitHub에 푸시하면 Amplify가 자동으로 감지하여 재배포합니다! 🎉

---

## 📝 체크리스트

- [ ] GitHub 저장소 `syjkang/cal-ai` 생성 완료
- [ ] 로컬 Git 설정 및 푸시 완료
- [ ] AWS Amplify 앱 생성 완료
- [ ] GitHub 연동 완료
- [ ] 환경 변수 `OPENAI_API_KEY` 설정 완료
- [ ] Lambda 함수 생성 완료
- [ ] Lambda Function URL 생성 완료
- [ ] 배포 완료 및 URL 확인

---

## 🆘 문제 해결

### Git 푸시 실패
```bash
# 원격 저장소 확인
git remote -v

# 원격 저장소 변경
git remote set-url origin https://github.com/syjkang/cal-ai.git

# 다시 푸시
git push -u origin main
```

### 빌드 실패
- Amplify 콘솔 > Deployments > Build logs 확인
- 로컬에서 `npm run build` 테스트

### API 호출 실패
- Lambda Function URL 확인
- Lambda 환경 변수 확인
- CORS 설정 확인


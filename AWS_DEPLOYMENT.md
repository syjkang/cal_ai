# 🚀 AWS 배포 가이드 - Cal AI

Cal AI 앱을 AWS에 배포하는 방법을 안내합니다.

## 📋 배포 옵션 비교

### 1. AWS Amplify (권장) ⭐
- ✅ 가장 간단하고 빠름
- ✅ 자동 CI/CD
- ✅ 서버리스 함수 지원
- ✅ 무료 티어 제공
- ✅ GitHub 연동

### 2. S3 + CloudFront + Lambda
- ✅ 비용 효율적
- ✅ 확장성 좋음
- ⚠️ 설정이 다소 복잡

### 3. EC2
- ✅ 전체 제어 가능
- ⚠️ 서버 관리 필요
- ⚠️ 비용이 더 높음

---

## 방법 1: AWS Amplify (권장)

### 사전 준비
1. AWS 계정 생성
2. GitHub 저장소 준비 (선택사항)
3. API 키 준비

### 1단계: 프로젝트 준비

#### build 설정 확인
`package.json`에 빌드 스크립트가 있는지 확인:
```json
{
  "scripts": {
    "build": "tsc -b && vite build"
  }
}
```

#### amplify.yml 생성
프로젝트 루트에 `amplify.yml` 파일 생성:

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
  cache:
    paths:
      - node_modules/**/*
```

### 2단계: Amplify 콘솔에서 배포

1. **AWS Amplify 콘솔 접속**
   - https://console.aws.amazon.com/amplify
   - "New app" > "Host web app" 클릭

2. **소스 연결**
   - **옵션 A: GitHub 연동 (권장)**
     - GitHub 계정 연결
     - 저장소 선택
     - 브랜치 선택 (main/master)
   
   - **옵션 B: 직접 업로드**
     - "Deploy without Git provider" 선택
     - 압축 파일 업로드 (node_modules 제외)

3. **빌드 설정**
   - App name: `cal-ai`
   - Build settings: `amplify.yml` 사용
   - (자동 감지됨)

4. **환경 변수 설정**
   - Settings > Environment variables
   - 추가:
     ```
     OPENAI_API_KEY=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
     ```

5. **서버리스 함수 설정**
   - `amplify.yml` 수정하여 Lambda 함수 배포
   - 또는 Amplify Functions 사용

### 3단계: Lambda 함수 설정 (GPT API)

Amplify Functions를 사용하려면:

1. **프로젝트 구조**
```
cal_ai/
├── amplify/
│   └── backend/
│       └── function/
│           └── gptapi/
│               ├── src/
│               │   ├── index.js
│               │   └── package.json
│               └── amplify.yml
```

2. **Lambda 함수 코드** (`amplify/backend/function/gptapi/src/index.js`)
```javascript
export const handler = async (event) => {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  const { imageUrl, prompt, context, max_tokens, temperature } = JSON.parse(event.body);

  try {
    // GPT API 호출 (기존 server.js와 동일한 로직)
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: '...' // 기존 코드와 동일
          },
          {
            role: 'user',
            content: prompt || imageUrl ? [
              { type: 'text', text: prompt || '...' },
              imageUrl ? { type: 'image_url', image_url: { url: imageUrl } } : null
            ].filter(Boolean) : prompt,
          },
        ],
        max_tokens: max_tokens || 1000,
        temperature: temperature || 0.7,
      }),
    });

    const data = await response.json();
    
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: error.message }),
    };
  }
};
```

3. **프론트엔드 API URL 변경**
   - `src/services/foodService.ts`와 `src/services/gptService.ts`에서
   - `API_BASE_URL`을 Amplify API 엔드포인트로 변경

### 4단계: 배포 및 확인

1. "Save and deploy" 클릭
2. 배포 완료 대기 (약 3-5분)
3. 배포된 URL 확인

---

## 방법 2: S3 + CloudFront + Lambda

### 1단계: Lambda 함수 생성

1. **Lambda 함수 생성**
   - AWS Lambda 콘솔 접속
   - "Create function" > "Author from scratch"
   - Runtime: Node.js 20.x
   - Function name: `cal-ai-gpt-api`

2. **함수 코드 업로드**
   - `api/gpt/analyze-food.ts`와 `api/gpt/generate.ts` 로직을 Lambda로 변환
   - 환경 변수에 `OPENAI_API_KEY` 추가

3. **API Gateway 연결**
   - API Gateway > Create API > REST API
   - Lambda 함수와 연결
   - CORS 활성화

### 2단계: S3에 정적 파일 배포

```bash
# 빌드
npm run build

# AWS CLI 설치 및 설정
aws configure

# S3 버킷 생성
aws s3 mb s3://cal-ai-app

# 파일 업로드
aws s3 sync dist/ s3://cal-ai-app --delete

# 정적 웹사이트 호스팅 활성화
aws s3 website s3://cal-ai-app --index-document index.html
```

### 3단계: CloudFront 설정

1. CloudFront 콘솔에서 Distribution 생성
2. Origin: S3 버킷
3. Default root object: `index.html`
4. Custom error pages: 404 → 200 (SPA 라우팅)

### 4단계: API URL 업데이트

프론트엔드 코드에서 API Gateway URL 사용:
```typescript
const API_BASE_URL = 'https://your-api-gateway-url.amazonaws.com';
```

---

## 방법 3: EC2 배포

### 1단계: EC2 인스턴스 생성

1. EC2 콘솔 > Launch Instance
2. Ubuntu 22.04 LTS 선택
3. t2.micro (무료 티어) 또는 t3.small
4. 보안 그룹: HTTP(80), HTTPS(443), SSH(22) 허용

### 2단계: 서버 설정

```bash
# SSH 접속
ssh -i your-key.pem ubuntu@your-ec2-ip

# Node.js 설치
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# PM2 설치 (프로세스 관리)
sudo npm install -g pm2

# 프로젝트 클론
git clone your-repo-url
cd cal_ai

# 의존성 설치
npm install

# 프로덕션 빌드
npm run build
```

### 3단계: Nginx 설정

```bash
# Nginx 설치
sudo apt-get install nginx

# 설정 파일 생성
sudo nano /etc/nginx/sites-available/cal-ai
```

Nginx 설정:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /home/ubuntu/cal_ai/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# 심볼릭 링크 생성
sudo ln -s /etc/nginx/sites-available/cal-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 4단계: 서버 실행

```bash
# 환경 변수 설정
export OPENAI_API_KEY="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"

# PM2로 서버 실행
pm2 start server.js --name cal-ai-api
pm2 startup
pm2 save
```

---

## 🔐 보안 설정

### API 키 관리

1. **AWS Systems Manager Parameter Store 사용 (권장)**
   ```bash
   aws ssm put-parameter \
     --name "/cal-ai/openai-api-key" \
     --value "sk-proj-..." \
     --type "SecureString"
   ```

2. **환경 변수로 설정**
   - Amplify: Console > App settings > Environment variables
   - Lambda: Function > Configuration > Environment variables
   - EC2: `.env` 파일 또는 시스템 환경 변수

### CORS 설정

프로덕션 도메인만 허용:
```javascript
res.setHeader('Access-Control-Allow-Origin', 'https://your-domain.com');
```

---

## 💰 비용 예상

### AWS Amplify
- 프리 티어: 월 1,000분 빌드 시간
- 이후: $0.01/빌드 분
- 대역폭: 월 15GB 무료

### S3 + Lambda
- S3: 월 5GB 스토리지 무료
- Lambda: 월 100만 요청 무료
- 데이터 전송: 월 1GB 무료

### EC2
- t2.micro: 무료 티어 12개월
- 이후: 약 $8-10/월

---

## 🚀 빠른 시작 (Amplify)

가장 빠른 배포 방법:

1. GitHub에 푸시
2. AWS Amplify 콘솔 접속
3. "New app" > GitHub 선택
4. 저장소 선택
5. 환경 변수 추가
6. 배포 완료!

배포된 URL이 자동으로 생성됩니다.

---

## 📝 체크리스트

배포 전 확인사항:
- [ ] `.env.local` 파일이 Git에 커밋되지 않았는지 확인
- [ ] `npm run build`가 정상 작동하는지 확인
- [ ] API 키가 환경 변수로 설정되었는지 확인
- [ ] CORS 설정이 올바른지 확인
- [ ] 프로덕션 API URL로 변경했는지 확인

---

## 🆘 문제 해결

### 빌드 실패
- 로컬에서 `npm run build` 테스트
- `amplify.yml` 설정 확인

### API 호출 실패
- 환경 변수 확인
- CORS 설정 확인
- CloudWatch 로그 확인

### 404 에러 (SPA 라우팅)
- Nginx: `try_files $uri $uri/ /index.html;`
- CloudFront: Custom error pages 설정

---

추가 도움이 필요하면 알려주세요!


# 🚀 GitHub 없이 AWS 배포하기

GitHub에 올리지 않고도 AWS Amplify로 배포할 수 있습니다!

## 방법 1: AWS Amplify 직접 업로드 (가장 간단) ⭐

### 1단계: 프로젝트 압축

```bash
cd /home/jun/dev/cal_ai

# .env.local 제외하고 압축
zip -r cal-ai.zip . -x "*.git*" -x "node_modules/*" -x ".env.local" -x "dist/*" -x ".vercel/*"
```

또는 수동으로 제외할 폴더/파일:
- `node_modules/` (제외)
- `.env.local` (제외 - 환경 변수로 설정)
- `.git/` (제외)
- `dist/` (제외 - 빌드 시 생성)

### 2단계: AWS Amplify 콘솔 접속

1. **AWS 콘솔 접속**
   - https://console.aws.amazon.com/amplify
   - AWS 계정 로그인 (없으면 생성)

2. **앱 생성**
   - "New app" > "Host web app" 클릭
   - "Deploy without Git provider" 선택 ⚠️ **이 옵션 선택!**

3. **앱 이름 입력**
   - App name: `cal-ai` (또는 원하는 이름)

4. **파일 업로드**
   - 압축 파일 업로드 (또는 드래그 앤 드롭)
   - `cal-ai.zip` 파일 선택

5. **빌드 설정 확인**
   - Build settings 자동 감지됨
   - 또는 수동 설정:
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

6. **환경 변수 설정** ⚠️ 중요!
   - "Advanced settings" 클릭
   - "Environment variables" 섹션
   - 추가:
     - **Key**: `OPENAI_API_KEY`
     - **Value**: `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`

7. **배포 시작**
   - "Save and deploy" 클릭
   - 약 3-5분 대기

### 3단계: 완료!

배포가 완료되면:
- Amplify가 자동으로 URL 생성 (예: `https://main.d1234abcd.amplifyapp.com`)
- 이 URL로 접속하면 앱이 실행됩니다!

---

## 방법 2: S3 + CloudFront (정적 파일만)

GPT API 없이 정적 파일만 배포하려면:

### 1단계: 빌드

```bash
cd /home/jun/dev/cal_ai
npm run build
```

### 2단계: S3에 업로드

```bash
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

1. CloudFront 콘솔 접속
2. Distribution 생성
3. Origin: S3 버킷
4. 배포 완료

**⚠️ 단점**: GPT API 기능을 사용하려면 Lambda 함수 별도 설정 필요

---

## 방법 3: EC2 전체 배포

Express 서버와 프론트엔드를 모두 배포하려면:

### 1단계: EC2 인스턴스 생성

1. EC2 콘솔 > Launch Instance
2. Ubuntu 22.04 LTS 선택
3. t2.micro (무료 티어)

### 2단계: 파일 업로드

```bash
# SCP로 파일 업로드
scp -i your-key.pem -r /home/jun/dev/cal_ai ubuntu@your-ec2-ip:~/

# SSH 접속
ssh -i your-key.pem ubuntu@your-ec2-ip

# 프로젝트 디렉토리로 이동
cd cal_ai

# Node.js 설치
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 의존성 설치
npm install

# 환경 변수 설정
export OPENAI_API_KEY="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"

# 빌드
npm run build

# 서버 실행 (PM2 사용)
sudo npm install -g pm2
pm2 start server.js --name cal-ai-api
pm2 save
```

### 3단계: Nginx 설정

```bash
sudo apt-get install nginx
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
    }
}
```

---

## 📋 각 방법 비교

| 방법 | 장점 | 단점 | 추천도 |
|------|------|------|--------|
| **Amplify 직접 업로드** | ⭐ 가장 간단<br>✅ Git 불필요<br>✅ 빠른 배포 | ⚠️ Lambda 별도 설정 필요 | ⭐⭐⭐⭐⭐ |
| **S3 + CloudFront** | ✅ 비용 저렴<br>✅ 빠름 | ⚠️ Lambda 별도 설정 필요<br>⚠️ 설정 복잡 | ⭐⭐⭐ |
| **EC2** | ✅ 전체 제어<br>✅ Express 서버 그대로 사용 | ⚠️ 서버 관리 필요<br>⚠️ 비용 높음 | ⭐⭐⭐⭐ |

---

## 💡 추천: Amplify 직접 업로드

가장 간단하고 빠른 방법:

1. **프로젝트 압축**
   ```bash
   zip -r cal-ai.zip . -x "node_modules/*" -x ".env.local" -x ".git/*" -x "dist/*"
   ```

2. **AWS Amplify 콘솔**
   - "Deploy without Git provider" 선택
   - 압축 파일 업로드
   - 환경 변수 설정
   - 배포 완료!

3. **Lambda 함수 추가** (GPT API용)
   - AWS Lambda 콘솔에서 함수 생성
   - `server.js` 로직을 Lambda로 변환
   - Function URL 생성
   - 프론트엔드에서 Lambda URL 사용

---

## 🆘 문제 해결

### 빌드 실패
- 로컬에서 `npm run build` 테스트
- `amplify.yml` 설정 확인

### API 호출 실패
- Lambda 함수 URL 확인
- 환경 변수 확인
- CORS 설정 확인

### 404 에러
- Rewrites 설정 확인
- `_redirects` 파일 추가

---

**결론**: GitHub에 올리지 않아도 됩니다! AWS Amplify에 직접 업로드하면 됩니다! 🎉


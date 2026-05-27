# Social Media Scraper Dashboard – Passport Content Intelligence Platform

![Dashboard Preview](passport-intel/assets/dashboard.png)

This repository contains a full-stack dashboard that aggregates, processes, and intelligently organizes passport-related social media posts from the last 24 hours.

## 🏗️ Architecture

The system is built using a modern microservices architecture, composed of three primary services inside the `/passport-intel` directory:

1. **Frontend (`passport-intel/frontend`)**: Next.js App Router with Tailwind CSS, ShadCN UI, Zustand, Recharts, and TanStack Table.
2. **Backend API (`passport-intel/backend`)**: NestJS backend providing REST APIs, scheduling scrape jobs using BullMQ, and interacting with PostgreSQL via Prisma ORM. 
3. **NLP Service (`passport-intel/nlp-service`)**: FastAPI Python backend for processing social media text (Language Detection, Translation, Summarization, Sentiment Analysis, and Clustering).

### Infrastructure Diagram
```mermaid
graph TD
    Client[Web Dashboard - Next.js] -->|REST API| API[Backend API - NestJS]
    API <--> DB[(PostgreSQL)]
    API <--> Cache[(Redis)]
    API -->|Queue Jobs| Queue[BullMQ]
    Queue --> Worker[Worker/Scraper]
    Worker -->|HTTP| NLP[NLP Service - FastAPI]
```

## 🚀 Quick Start (Local Setup)

All project files are located inside the `passport-intel` folder.

### Prerequisites
- Node.js v20+
- Python 3.10+
- Docker & Docker Compose
- npm

### 1. Start Infrastructure (PostgreSQL & Redis)
Ensure Docker Desktop is running, then start the local database and cache from the `passport-intel` folder:
```bash
cd passport-intel
docker-compose up -d
```

### 2. Setup Backend (NestJS)
```bash
cd passport-intel/backend
npm install
# Ensure you have a .env file with DATABASE_URL
npx prisma migrate dev --name init
npm run start:dev
```
The backend API and Swagger Docs will be available at `http://localhost:3000/api/docs`.

### 3. Setup NLP Service (FastAPI)
```bash
cd passport-intel/nlp-service
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
The NLP service will be available at `http://localhost:8000/docs`.

### 4. Setup Frontend (Next.js)
```bash
cd passport-intel/frontend
npm install
npm run dev
```
The Dashboard will be accessible at `http://localhost:3000`.

## ⚙️ Environment Variables

### Backend (`passport-intel/backend/.env`)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/passport_intel?schema=public"
REDIS_HOST="localhost"
REDIS_PORT=6379
NLP_SERVICE_URL="http://localhost:8000"
```

## 📝 Features
- **Scraping**: Fetches recent passport-related posts (mocked implementation for submission readiness without API keys).
- **NLP Processing**: Language detection, translation, spam filtering, sentiment analysis, clustering, and AI summarization.
- **Dashboard**: Advanced grids with filters, charts showing category/sentiment distribution.
- **Queueing**: Resilient job queuing via Redis and BullMQ.

# ResumeScreen — AI-Powered Resume Screening Tool

> **Author:** Om Naik · [omnaik6969@gmail.com](mailto:omnaik6969@gmail.com) · [GitHub](https://github.com/omnaik6969)

![ResumeScreen Banner](https://img.shields.io/badge/ResumeScreen-AI%20Powered-emerald?style=for-the-badge&logo=openai)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen?style=for-the-badge&logo=springboot)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--3.5-412991?style=for-the-badge&logo=openai)

---

## 🚀 Overview

**ResumeScreen** is a full-stack AI-powered resume screening platform that enables recruiters to automatically score, rank, and evaluate candidates against job descriptions using OpenAI GPT-3.5 with a keyword-based fallback engine.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Scoring** | GPT-3.5 semantic match scoring (0–100) per candidate |
| 📊 **Auto-Ranking** | Candidates ranked by score — best first |
| 💬 **AI Feedback** | Actionable per-candidate hiring suggestions |
| 🔁 **Dual Pipeline** | AI scoring + keyword fallback for resilience |
| 📋 **Job Management** | Create/manage multiple job postings |
| 📄 **Resume Upload** | Submit resumes with metadata |
| 🌐 **REST API** | Full Spring Boot REST backend |
| ⚡ **Fast UI** | React 18 + Vite frontend |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React 18 Frontend                  │
│          (Vite · CSS Variables · Animations)         │
└──────────────────────┬──────────────────────────────┘
                       │ REST API (HTTP/JSON)
┌──────────────────────▼──────────────────────────────┐
│              Spring Boot 3.2 Backend                 │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │   Job    │  │  Resume  │  │   Scoring Service  │ │
│  │Controller│  │Controller│  │  AI + Keyword Fallback│
│  └──────────┘  └──────────┘  └──────────┬─────────┘ │
│  ┌──────────────────────────┐            │           │
│  │   JPA / H2 (dev) / PG   │◄───────────┘           │
│  └──────────────────────────┘                        │
└─────────────────────────────────────────────────────-┘
                       │
              ┌────────▼────────┐
              │  OpenAI GPT-3.5  │
              │   /v1/chat/      │
              └─────────────────┘
```

---

## 🛠️ Tech Stack

**Backend**
- Java 17 + Spring Boot 3.2
- Spring Web, Spring Data JPA
- H2 (dev) / PostgreSQL (prod)
- OpenAI Java client (OkHttp)
- Maven

**Frontend**
- React 18 + Vite
- Custom CSS (no framework)
- Fetch API

---

## ⚡ Quick Start

### Backend

```bash
cd backend

# Copy and fill env
cp src/main/resources/application.properties.example src/main/resources/application.properties
# Set OPENAI_API_KEY in application.properties

mvn spring-boot:run
# Runs on http://localhost:8080
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:8080
npm run dev
# Runs on http://localhost:5173
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/jobs` | Create a job posting |
| `GET` | `/api/jobs` | List all jobs |
| `GET` | `/api/jobs/{id}` | Get job details |
| `POST` | `/api/jobs/{id}/resumes` | Submit a resume |
| `GET` | `/api/jobs/{id}/resumes` | Get ranked candidates |
| `GET` | `/api/resumes/{id}` | Get single resume + score |
| `POST` | `/api/resumes/{id}/score` | Re-score a resume |

### Example: Create Job

```bash
curl -X POST http://localhost:8080/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Senior React Developer",
    "description": "We need a React expert with TypeScript...",
    "requiredSkills": "React, TypeScript, Node.js, REST APIs"
  }'
```

### Example: Submit Resume

```bash
curl -X POST http://localhost:8080/api/jobs/1/resumes \
  -H "Content-Type: application/json" \
  -d '{
    "candidateName": "Om Naik",
    "candidateEmail": "omnaik6969@gmail.com",
    "resumeText": "5 years React experience, TypeScript, Node.js..."
  }'
```

---

## 🤖 Scoring Pipeline

```
Resume Submitted
       │
       ▼
  AI Available? ──Yes──► GPT-3.5 Semantic Score (0-100)
       │                  + Detailed Feedback
       │ No
       ▼
  Keyword Fallback
  - Count skill matches
  - Weighted scoring
  - Generic feedback
       │
       ▼
  Score Stored in DB
  Candidates Ranked
```

---

## 🚢 Deployment

**Backend → Railway**
```bash
# Set env vars in Railway dashboard:
# OPENAI_API_KEY, SPRING_DATASOURCE_URL, etc.
railway up
```

**Frontend → Vercel**
```bash
vercel deploy
# Set VITE_API_URL to your Railway backend URL
```

---

## 👤 Author

**Om Naik**
- Email: [omnaik6969@gmail.com](mailto:omnaik6969@gmail.com)
- GitHub: [@omnaik6969](https://github.com/Chrisbrown1306/ResumeScreen)

---

## 📄 License

MIT License © 2024 Om Naik

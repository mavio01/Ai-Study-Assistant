
# AI Study Assistant

An AI-powered educational web application designed to help students study smarter, understand lecture materials, prepare for examinations, and organize their academic activities.

## Core Features

- **Upload Materials:** Extract text from PDF, DOCX and TXT files.
- **Summarize Notes:** Generate structured summaries of lecture materials.
- **Generate Quiz:** Create interactive multiple-choice questions with instant feedback.
- **AI Tutor:** Ask questions and receive explanations at different learning levels.
- **Flashcards:** Generate interactive revision cards and track learning progress.
- **Study History:** Save, review and manage previous study activities.
- **Exam Simulator:** Complete timed examinations with automatic submission, scoring and corrections.
- **Study Planner:** Create manual or AI-generated study schedules with conflict detection.

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- CSS
- React Markdown
- LocalStorage

### Backend
- Node.js
- Express.js
- Google Gemini API
- Multer
- PDF Parse
- Mammoth

### Security
- Helmet security headers
- API rate limiting
- Restricted CORS configuration
- Environment variable protection
- Input validation
- File upload size restrictions

## Project Structure

    AI STUDY ASSISTANT/
    ├── backend/
    │   ├── server.js
    │   ├── package.json
    │   └── .gitignore
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   └── package.json
    ├── .gitignore
    └── README.md

## Installation and Setup

### Requirements

- Node.js
- npm
- Google Gemini API key

### Backend Setup

    cd backend
    npm install

Create a .env file inside the backend folder:

    PORT=5000
    GEMINI_API_KEY=your_api_key

Start the backend:

    node server.js

### Frontend Setup

Open another terminal:

    cd frontend
    npm install
    npm run dev

Open the application at:

    http://localhost:5173

## Project Highlights

- Responsive user interface
- AI-powered educational tools
- Interactive learning experience
- Automatic examination countdown
- Personalized study schedules
- Browser-based study history
- Markdown support for AI responses
- Scheduling conflict detection

## Current Limitations

- AI functionality depends on Gemini API availability and usage limits.
- Study history and schedules are stored locally in the browser.
- Cross-device synchronization and user accounts are not currently implemented.
- Scanned PDFs may require text extraction before uploading.
- AI-generated educational content may contain inaccuracies.

## Live Website

https://ai-study-assistant-grs8.onrender.com

## Project Team

| Developer | Student Number | Role |
|-----------|------|
| Oluwatosin V Ogunmola | 20160601 | Project Developer |
| Bilyaminu Kuta Adamu| 21911001 | Project Developer |

## Project Status

- Core development completed.
- Local functionality testing completed.
- Production build successful.
- Frontend and backend successfully deployed.
- All eight core features passed live testing.
- Version 1.0 successfully released.

## Acknowledgements

Developed to improve students' learning experiences through artificial intelligence, interactive educational tools and modern web technologies.

## Copyright

Copyright © 2026 AI Study Assistant Project Team.

# AIVOA - AI-Powered Customer Complaint Management System (QMS)

An AI-driven Quality Assurance & Complaint Management portal built for the pharmaceutical manufacturing industry (API & FDF). This system leverages LLMs via **LangGraph** to extract structured quality complaint details from unstructured emails/documents and provides an interactive **AI Copilot** for real-time QA risk evaluation.

---

## 🛠️ Mandatory Tech Stack

- **Frontend:** React.js (Vite), Redux Toolkit (State Management), CSS (Responsive Dark & Gold Theme), Lucide Icons
- **Backend:** Python FastAPI, Uvicorn
- **AI Agent Framework:** LangGraph (`StateGraph` orchestration)
- **LLM Provider:** Groq API (`llama-3.3-70b-versatile` / `gemma2-9b-it`)
- **Database:** SQLite / MySQL (`complaints.db`)
- **Typography:** Google Inter Font

---

## ✨ Features

1. **AI Automated Intake & Extraction:**
   - Upload complaint documents or paste raw customer emails.
   - Automatically extracts complaint source, customer name, drug product details, batch number, manufacturing/expiry dates, quantity affected, severity, and priority using **LangGraph** and **Groq LLM**.
   - Auto-populates the **Log Customer Complaint** UI form in real time using Redux Toolkit.

2. **AI QA Copilot Chat:**
   - Context-aware chatbot providing instant risk evaluations, CAPA (Corrective and Preventive Action) recommendations, and regulatory triage advice based on active complaint data.

3. **Persistent Storage:**
   - Saves processed complaints directly into a database via FastAPI endpoints.

---

## 🚀 Getting Started Locally

### Prerequisites
- Python 3.9+
- Node.js 18+

---

### 1. Backend Setup (FastAPI + LangGraph)

# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate
# On Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

Create a .env file inside the backend/ folder:

Code snippet
GROQ_API_KEY=your_groq_api_key_here
Start the FastAPI server:

Bash
python main.py
The server will start at http://127.0.0.1:8000. Interactive API documentation is available at http://127.0.0.1:8000/docs.

2. Frontend Setup (React + Redux + Vite)
Open a new terminal tab:

Bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
The frontend application will be running at http://localhost:5173.

📸 System Architecture
Plaintext
[ React UI + Redux Store ] 
           │
     (Axios REST API)
           ▼
   [ FastAPI Backend ]
           │
  [ LangGraph Pipeline ] ──► [ Groq LLM Engine ]
           │
   [ SQLite Database ]
👨‍💻 Author
Developed for the AIVOA Round 1 AI Product Engineer (Intern) Selection Assignment.

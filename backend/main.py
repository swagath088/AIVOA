import os
import sqlite3
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, TypedDict
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END

# Load API key from .env file
load_dotenv()

app = FastAPI(title="AIVOA Quality Assurance AI Engine")

# Enable CORS for React Frontend (Port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Database Setup (SQLite)
DB_FILE = "complaints.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_source TEXT,
            customer_name TEXT,
            product_name TEXT,
            product_strength TEXT,
            batch_number TEXT,
            mfd_date TEXT,
            expiry_date TEXT,
            quantity_affected TEXT,
            complaint_type TEXT,
            complaint_date TEXT,
            detailed_description TEXT,
            initial_severity TEXT,
            priority TEXT,
            status TEXT DEFAULT 'Pending Triage',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

# Initialize DB on startup
init_db()


# 2. Initialize Groq LLM (Using active llama-3.3-70b-versatile model)
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
llm = ChatGroq(temperature=0, model_name="llama-3.3-70b-versatile", groq_api_key=GROQ_API_KEY)


# 3. Pydantic Schema for AI Extraction
class ComplaintSchema(BaseModel):
    complaintSource: Optional[str] = Field(default="", description="Source e.g. Customer Email, Form")
    customerName: Optional[str] = Field(default="", description="Name of customer/distributor/hospital")
    productName: Optional[str] = Field(default="", description="Name of API or FDF drug product")
    productStrength: Optional[str] = Field(default="", description="Dosage or grade e.g., 500mg USP Grade")
    batchNumber: Optional[str] = Field(default="", description="Batch or Lot Number e.g. B2024-991")
    mfdDate: Optional[str] = Field(default="", description="Manufacturing date YYYY-MM-DD")
    expiryDate: Optional[str] = Field(default="", description="Expiry date YYYY-MM-DD")
    quantityAffected: Optional[str] = Field(default="", description="Quantity with unit e.g. 250 kg")
    complaintType: Optional[str] = Field(default="", description="Discoloration, Packaging, Contamination, etc.")
    complaintDate: Optional[str] = Field(default="", description="Complaint date YYYY-MM-DD")
    detailedDescription: Optional[str] = Field(default="", description="Detailed summary of issue")
    initialSeverity: Optional[str] = Field(default="Medium", description="Low, Medium, High, or Critical")
    priority: Optional[str] = Field(default="Medium", description="Low, Medium, High, or Urgent")


# 4. LangGraph Setup
class GraphState(TypedDict):
    raw_text: str
    extracted_data: dict

def extraction_node(state: GraphState):
    structured_llm = llm.with_structured_output(ComplaintSchema)
    prompt = f"""
    You are an expert QMS Quality Assurance Auditor for a pharmaceutical company.
    Extract all complaint details accurately from the text below:

    {state['raw_text']}
    """
    res = structured_llm.invoke(prompt)
    return {"extracted_data": res.dict()}

workflow = StateGraph(GraphState)
workflow.add_node("extract", extraction_node)
workflow.set_entry_point("extract")
workflow.add_edge("extract", END)
graph_app = workflow.compile()


# --- API ROUTES ---

@app.post("/api/extract-text")
async def extract_from_text(payload: dict):
    raw_text = payload.get("text", "")
    res = graph_app.invoke({"raw_text": raw_text})
    return res["extracted_data"]

@app.post("/api/extract-file")
async def extract_from_file(file: UploadFile = File(...)):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    res = graph_app.invoke({"raw_text": text})
    return res["extracted_data"]

@app.post("/api/chat")
async def chat_copilot(payload: dict):
    user_msg = payload.get("message", "")
    context = payload.get("context", "")
    
    prompt = f"""
    Context regarding current complaint:
    {context}
    
    User Query: {user_msg}
    
    Provide a professional, concise risk recommendation for a pharmaceutical QA engineer.
    """
    response = llm.invoke(prompt)
    return {"response": response.content}

@app.post("/api/save-complaint")
async def save_complaint(data: dict):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO complaints (
            complaint_source, customer_name, product_name, product_strength,
            batch_number, mfd_date, expiry_date, quantity_affected,
            complaint_type, complaint_date, detailed_description,
            initial_severity, priority
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("complaintSource", ""),
        data.get("customerName", ""),
        data.get("productName", ""),
        data.get("productStrength", ""),
        data.get("batchNumber", ""),
        data.get("mfdDate", ""),
        data.get("expiryDate", ""),
        data.get("quantityAffected", ""),
        data.get("complaintType", ""),
        data.get("complaintDate", ""),
        data.get("detailedDescription", ""),
        data.get("initialSeverity", "Medium"),
        data.get("priority", "Medium")
    ))
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Complaint successfully saved to SQLite Database!"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
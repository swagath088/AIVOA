import React, { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateFormField, resetForm, setExtractedData, setExtracting, addChatMessage } from './store/complaintSlice';
import { Upload, FileText, Send, RotateCcw, Save, Sparkles, X } from 'lucide-react';
import axios from 'axios';
import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const { formData, isExtracting, chatMessages } = useSelector((state) => state.complaint);
  const [chatInput, setChatInput] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    dispatch(updateFormField({ name: e.target.name, value: e.target.value }));
  };

  // 1. Text Extraction API Call
  const handleExtractText = async (textToExtract) => {
    dispatch(setExtracting(true));
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/extract-text', {
        text: textToExtract
      });
      dispatch(setExtractedData(response.data));
    } catch (error) {
      console.error("Extraction error:", error);
      alert("Extraction failed. Check backend terminal.");
    } finally {
      dispatch(setExtracting(false));
    }
  };

  // 2. File Upload Handler
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    dispatch(setExtracting(true));
    const formDataFile = new FormData();
    formDataFile.append('file', file);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/extract-file', formDataFile, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      dispatch(setExtractedData(response.data));
    } catch (error) {
      console.error("File extraction error:", error);
    } finally {
      dispatch(setExtracting(false));
    }
  };

  // 3. Submit Pasted Text
  const handlePasteSubmit = () => {
    if (!pastedText.trim()) return;
    handleExtractText(pastedText);
    setIsModalOpen(false);
    setPastedText('');
  };

  // 4. Chat Copilot Handler
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    dispatch(addChatMessage({ sender: 'user', text: userMsg }));
    setChatInput('');

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/chat', {
        message: userMsg,
        context: JSON.stringify(formData)
      });
      dispatch(addChatMessage({ sender: 'bot', text: response.data.response }));
    } catch (error) {
      dispatch(addChatMessage({ sender: 'bot', text: "Error connecting to AI backend." }));
    }
  };

  // 5. Save Complaint to Database
  const handleSaveComplaint = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/save-complaint', formData);
      alert("✅ " + response.data.message);
    } catch (error) {
      console.error("Save error:", error);
      alert("❌ Failed to save complaint to database.");
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="header-title">AIVOA Quality Assurance Portal</h1>
        <p className="header-subtitle">API & FDF Complaint Management Module</p>
      </header>

      <div className="main-grid">
        {/* LEFT FORM PANEL */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Log Customer Complaint</h2>
            <span className="badge-gold">Pending Triage</span>
          </div>

          <form onSubmit={(e) => e.preventDefault()}>
            <div className="section-title">1. Origin & Customer Details</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Complaint Source</label>
                <input className="form-input" type="text" name="complaintSource" value={formData.complaintSource} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Customer Name</label>
                <input className="form-input" type="text" name="customerName" value={formData.customerName} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
            </div>

            <div className="section-title">2. Product & Batch Identification</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input className="form-input" type="text" name="productName" value={formData.productName} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Product Strength/Grade</label>
                <input className="form-input" type="text" name="productStrength" value={formData.productStrength} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Batch/Lot Number</label>
                <input className="form-input" type="text" name="batchNumber" value={formData.batchNumber} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity Affected</label>
                <input className="form-input" type="text" name="quantityAffected" value={formData.quantityAffected} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Manufacturing Date</label>
                <input className="form-input" type="date" name="mfdDate" value={formData.mfdDate} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input className="form-input" type="date" name="expiryDate" value={formData.expiryDate} onChange={handleInputChange} />
              </div>
            </div>

            <div className="section-title">3. Complaint Details</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Complaint Type</label>
                <input className="form-input" type="text" name="complaintType" value={formData.complaintType} onChange={handleInputChange} placeholder="Awaiting AI extraction..." />
              </div>
              <div className="form-group">
                <label className="form-label">Complaint Date</label>
                <input className="form-input" type="date" name="complaintDate" value={formData.complaintDate} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Detailed Description</label>
              <textarea className="form-input" rows="3" name="detailedDescription" value={formData.detailedDescription} onChange={handleInputChange} placeholder="Awaiting AI extraction..."></textarea>
            </div>

            <div className="section-title">4. Initial Assessment & Priority</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Initial Severity</label>
                <select className="form-input" name="initialSeverity" value={formData.initialSeverity} onChange={handleInputChange}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" name="priority" value={formData.priority} onChange={handleInputChange}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-outline" onClick={() => dispatch(resetForm())}>
                <RotateCcw size={16} /> Reset Form
              </button>
              <button type="button" className="btn-gold" onClick={handleSaveComplaint}>
                <Save size={16} /> Save Complaint
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT AI ASSISTANT PANEL */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Sparkles size={20} color="var(--primary-gold)" /> AI Complaint Intake Assistant
            </h2>
            <span className="badge-gold">BETA</span>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
            accept=".txt,.pdf,.doc,.docx,.eml"
          />

          <div className="upload-box" onClick={() => fileInputRef.current.click()}>
            <Upload size={32} color="var(--primary-gold)" style={{ marginBottom: '8px' }} />
            <p className="upload-text">
              {isExtracting ? "AI Extracting Details..." : "Click to Browse File or Drag Complaint Here"}
            </p>
            <span className="upload-subtext">Supported formats: PDF, DOCX, TXT, EML</span>
          </div>

          <button className="btn-outline" style={{ marginTop: '1rem' }} onClick={() => setIsModalOpen(true)}>
            <FileText size={16} /> Paste Complaint Text / Email
          </button>

          <div className="chat-container">
            <label className="chat-label">AI Copilot Chat</label>
            <div className="chat-box">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`chat-msg ${msg.sender}`}>
                  {msg.text}
                </div>
              ))}
            </div>
          </div>

          <form className="chat-form" onSubmit={handleSendMessage}>
            <input 
              type="text" 
              className="form-input"
              placeholder="Ask me anything about this complaint..." 
              style={{ flex: 1 }}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="btn-gold" style={{ padding: '0.6rem 1rem' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* PASTE TEXT MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ backgroundColor: '#181b23', padding: '1.5rem', borderRadius: '12px', width: '90%', maxWidth: '500px', border: '1px solid #d4af37' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: '#dfb239', margin: 0 }}>Paste Complaint Text</h3>
              <X size={20} style={{ cursor: 'pointer', color: '#9ca3af' }} onClick={() => setIsModalOpen(false)} />
            </div>
            <textarea 
              rows="6" 
              className="form-input" 
              style={{ width: '100%', boxSizing: 'border-box', marginBottom: '1rem' }}
              placeholder="Paste email text here..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
            ></textarea>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn-gold" onClick={handlePasteSubmit}>Extract Details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  formData: {
    complaintSource: '',
    customerName: '',
    productName: '',
    productStrength: '',
    batchNumber: '',
    mfdDate: '',
    expiryDate: '',
    quantityAffected: '',
    complaintType: '',
    complaintDate: '',
    detailedDescription: '',
    initialSeverity: 'Medium',
    priority: 'Medium',
  },
  isExtracting: false,
  chatMessages: [
    { sender: 'bot', text: 'Upload a complaint document or paste text. I will extract the details and populate the form automatically.' }
  ]
};

const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    updateFormField: (state, action) => {
      const { name, value } = action.payload;
      state.formData[name] = value;
    },
    setExtractedData: (state, action) => {
      state.formData = { ...state.formData, ...action.payload };
    },
    resetForm: (state) => {
      state.formData = initialState.formData;
    },
    setExtracting: (state, action) => {
      state.isExtracting = action.payload;
    },
    addChatMessage: (state, action) => {
      state.chatMessages.push(action.payload);
    }
  },
});

// MAKE SURE addChatMessage IS INCLUDED HERE:
export const { 
  updateFormField, 
  setExtractedData, 
  resetForm, 
  setExtracting, 
  addChatMessage 
} = complaintSlice.actions;

export default complaintSlice.reducer;
import axios from 'axios';
import { HelperFunction } from '../util/Helper';

const API_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api/';

export const getGroqChatCompletion = async (messages) => {
  try {
    const { getlocalStorageData } = HelperFunction();
    const token = getlocalStorageData()?.access_token;
    
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    const response = await axios.post(
      `${API_URL}ask-coach`,
      {
        messages: messages
      },
      {
        headers: headers
      }
    );

    if (response.data && response.data.status) {
      return response.data.message;
    } else {
      return response.data.message || "I'm having a little trouble connecting right now. Please try again in a moment.";
    }
  } catch (error) {
    console.error("Error communicating with Backend API:", error);
    return "I'm having a little trouble connecting right now. Please try again in a moment.";
  }
};

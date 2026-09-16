import axios from 'axios';
import { createAsyncThunk } from "@reduxjs/toolkit";
import { HelperFunction } from '../../util/Helper';
const API_BASE_URL = process.env.REACT_APP_API_URL;
const { getlocalStorageData } = HelperFunction();

export const fetchChatRooms = createAsyncThunk(
  "community/fetchChatRooms",
  async (_, { rejectWithValue }) => {
    try {
      let headers = {
        Accept: "application/json",
        Authorization: "Bearer " + getlocalStorageData().access_token,
      };
      const response = await axios.get(API_BASE_URL + "chat-rooms", { headers });
      return response.data.data;
    } catch (error) {
      if (error.response && error.response.data.message) {
        return rejectWithValue(error.response.data.message);
      } else {
        return rejectWithValue(error.message);
      }
    }
  }
);

export const fetchRoomMembers = async (roomId) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
  };
  const response = await axios.get(API_BASE_URL + `chat-rooms/${roomId}/members`, { headers });
  return response.data.data;
};

export const joinRoom = async (roomId) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
  };
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/join`, {}, { headers });
  return response.data;
};

export const leaveRoom = async (roomId) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
  };
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/leave`, {}, { headers });
  return response.data;
};

export const blockUser = async (roomId, userId) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
  };
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/block/${userId}`, {}, { headers });
  return response.data;
};

export const blockUserAdmin = async (roomId, userId) => {
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/block-admin/${userId}?secret=trueyou_admin_secret_2026`);
  return response.data;
};

export const reportMessage = async (roomId, firebaseMessageId, reason) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
  };
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/report`, {
    firebase_message_id: firebaseMessageId,
    reason: reason
  }, { headers });
  return response.data;
};

export const uploadChatFile = async (roomId, file) => {
  let headers = {
    Accept: "application/json",
    Authorization: "Bearer " + getlocalStorageData().access_token,
    "Content-Type": "multipart/form-data"
  };
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(API_BASE_URL + `chat-rooms/${roomId}/upload`, formData, { headers });
  return response.data;
};

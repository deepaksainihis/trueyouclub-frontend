import axios from 'axios';
import {validationErrors as errorHandler} from '../errorHandler';
import successHandler from '../successHandler';
import { HelperFunction } from '../../util/Helper'; 
const API_BASE_URL = process.env.REACT_APP_API_URL;
const {getlocalStorageData} = HelperFunction();

export const fetchEvents = async (page) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.get(API_BASE_URL + `event-requests?page=${page.activePageNumber}`,{headers:headers});
        const { data } = response;
        // await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const fetchEventsHistory = async (page) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.get(API_BASE_URL + `event-history?page=${page.activePageNumber}`,{headers:headers});
        const { data } = response;
        // await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const fetchAvailability = async (payload) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.post(API_BASE_URL + `volunteer-availability`,payload,{headers:headers});
        const { data } = response;
        // await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const eventDetails = async (payload) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.post(API_BASE_URL + `event-details`,payload,{headers:headers});
        const { data } = response;
        // await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const addAvailability = async (payload) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.post(`${API_BASE_URL}add-availability`,payload, {headers:headers});
        const { data } = response;
        await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const updateEventRequest = async (payload) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.post(API_BASE_URL + `update-event-request`,payload, {headers:headers});
        const { data } = response;
        await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

export const deleteAvailability = async (eventId) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.get(API_BASE_URL + `delete-availability/${eventId}`, {headers:headers});
        const { data } = response;
        await successHandler(response);
        return data;
    } catch (error) {
        await errorHandler(error.response);
        return error;
    }
}

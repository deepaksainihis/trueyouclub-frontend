import axios from "axios";
import successHandler from '../successHandler';
import {validationErrors as errorHandler} from '../errorHandler';
import { HelperFunction } from '../../util/Helper';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const { getlocalStorageData } = HelperFunction();

export const fetchLeaderboard = async () => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.get(API_BASE_URL + `leaderboard`, { headers });
        return response.data;
    } catch (error) {
        await errorHandler(error.response);
        return { error: error.message };
    }
};

export const fetchRewardsStore = async () => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.get(API_BASE_URL + `rewards`, { headers });
        return response.data;
    } catch (error) {
        await errorHandler(error.response);
        return { error: error.message };
    }
};

export const redeemReward = async (reward_id, shipping_address) => {
    try {
        let headers = {
            Accept: "application/json",
            Authorization: "Bearer " + getlocalStorageData().access_token,
        };
        const response = await axios.post(API_BASE_URL + `rewards/redeem`, { reward_id, shipping_address }, { headers });
        await successHandler(response);
        return response.data;
    } catch (error) {
        await errorHandler(error.response);
        return { error: error.message };
    }
};

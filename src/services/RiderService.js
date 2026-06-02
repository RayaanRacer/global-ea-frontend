const BaseUrl = import.meta.env.VITE_API_URL;
const AuthType = "user";

import axios from "axios";
import Cookies from "js-cookie";
export const getRidesListService = async (params) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.get(BaseUrl + "rides/list", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Get Riders error:", error);
    throw error;
  }
};

export const getRidesByIdService = async (id) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.get(BaseUrl + `rides/${id}/details`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Get Ride error:", error);
    throw error;
  }
};

export const createRideService = async (rideData) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.post(BaseUrl + "rides/create", rideData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Create Ride error:", error);
    throw error;
  }
};

export const dispatchRideService = async (id) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.patch(
      BaseUrl + `rides/${id}/dispatch`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Create Ride error:", error);
    throw error;
  }
};

export const completeRideService = async (id) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.put(
      BaseUrl + `rides/${id}/complete`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Complete Ride error:", error);
    throw error;
  }
};

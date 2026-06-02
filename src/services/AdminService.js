import axios from "axios";
import Cookies from "js-cookie";
import base64 from "react-native-base64";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// constant declaration
const AuthType = "user";
const BaseUrl = import.meta.env.VITE_API_URL;

const AuthLogin = "/user/login";

/********************* Super Admin Auth ************/
export default function AuthUser() {
  const navigate = useNavigate();

  const getToken = () => {
    const tokenString = Cookies.get(AuthType + "-accessToken");
    let superAdminToken = tokenString;
    return superAdminToken;
  };

  const getRefreshToken = () => {
    const tokenString = Cookies.get(AuthType + "-refreshToken");
    let superAdminToken = tokenString;
    return superAdminToken;
  };

  const getSuperAdmin = () => {
    const superAdminString = Cookies.get(AuthType + "-info");
    let superAdmin_detail = "";
    if (superAdminString) {
      superAdmin_detail = JSON.parse(base64.decode(superAdminString));
    }
    return superAdmin_detail;
  };

  const [token, setToken] = useState(getToken());
  const [refreshToken, setRefreshToken] = useState(getRefreshToken());
  const [superAdmin, setsuperAdmin] = useState(getSuperAdmin());

  const saveToken = (superAdminData, token, refreshToken) => {
    Cookies.set(AuthType + "-accessToken", token, { expires: 1 });
    Cookies.set(AuthType + "-refreshToken", refreshToken, { expires: 1 });
    Cookies.set(
      AuthType + "-info",
      base64.encode(JSON.stringify(superAdminData)),
      { expires: 1 },
    );
    setToken(token);
    setRefreshToken(refreshToken);
    setsuperAdmin(superAdminData);
  };
  const logout = () => {
    Cookies.remove(AuthType + "-accessToken");
    Cookies.remove(AuthType + "-refreshToken");
    Cookies.remove(AuthType + "-info");
    navigate(AuthLogin);
  };
  const http = axios.create({
    baseURL: BaseUrl + "",
    headers: {
      "Content-type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return {
    setToken: saveToken,
    refreshToken,
    token,
    user: superAdmin,
    getToken,
    http,
    logout,
  };
}

export const userLoginService = async (data) => {
  try {
    const response = await axios.post(BaseUrl + "users/login", data);
    return response.data;
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

export const createRiderService = async (data) => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.post(BaseUrl + "users/create", data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Create Rider error:", error);
    throw error;
  }
};

export const getRidersService = async () => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.get(BaseUrl + "users/list", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Get Riders error:", error);
    throw error;
  }
};

export const getDashboardStatsService = async () => {
  const token = Cookies.get(AuthType + "-accessToken");
  try {
    const response = await axios.get(BaseUrl + "users/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Get Dashboard Stats error:", error);
    throw error;
  }
};

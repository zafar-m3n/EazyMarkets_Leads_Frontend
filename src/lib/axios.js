import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import token from "@/lib/utilities";

const getAuthToken = () => localStorage.getItem("leadhive.token");

const defaultHeaders = (contentType = "application/json") => {
  const authToken = getAuthToken();
  return {
    "X-Request-Id": uuidv4(),
    "Content-Type": contentType,
    Accept: "application/json",
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  };
};

const publicHeaders = () => {
  return {
    "X-Request-Id": uuidv4(),
    "Content-Type": "application/json",
    Accept: "application/json",
  };
};

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_LEADHIVE_API_BASEURL,
  timeout: 30000,
});

apiClient.interceptors.response.use(undefined, (error) => {
  const sentAuth = error.config?.headers?.Authorization;

  if (error.response?.status === 401 && sentAuth) {
    // Only the current token counts, so several failed requests at once log out a single time.
    if (sentAuth === `Bearer ${getAuthToken()}`) token.logout();

    // The login page is showing now, so the old page must not add its own error messages.
    if (!getAuthToken()) return new Promise(() => {});
  }

  return Promise.reject(error);
});

const instance = {
  apiClient,
  defaultHeaders,
  publicHeaders,
};

export default instance;

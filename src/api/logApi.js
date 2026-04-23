import axios from "./axios";


const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

/* =========================
   SYSTEM LOGS
========================= */
export const getSystemLogs = async () => {
  const res = await axios.get(`/dashboard/system-logs`, getAuthHeader());
  return res.data;
};

/* =========================
   ERROR LOGS
========================= */
export const getErrorLogs = async () => {
  const res = await axios.get(`/dashboard/error-logs`, getAuthHeader());
  return res.data;
};

/* =========================
   LOGIN LOGS
========================= */
export const getLoginLogs = async () => {
  const res = await axios.get(`/dashboard/login-logs`, getAuthHeader());
  return res.data;
};
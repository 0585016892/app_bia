import api from "./axios";

/* =========================
   DASHBOARD TODAY OVERVIEW
========================= */
export const getDashboardToday = async () => {
  const res = await api.get("/dashboard/overview/today");

  
  return res.data;
};

/* =========================
   WEEKLY COMPARISON
========================= */
export const getWeeklyComparison = async () => {
  const res = await api.get("/dashboard/weekly-comparison");
  return res.data;
};

/* =========================
   PROFIT REPORT (COGS)
========================= */
export const getProfitReport = async (from, to) => {
  const res = await api.get("/dashboard/profit-report", {
    params: { from, to },
  });
  return res.data;
};

/* =========================
   REVENUE CHART
========================= */
export const getRevenueChart = async (from, to) => {
  const res = await api.get("/dashboard/revenue", {
    params: { from, to },
  });
  return res.data;
};

/* =========================
   TOP PRODUCTS
========================= */
export const getTopProducts = async (limit = 10) => {
  const res = await api.get("/dashboard/top-products", {
    params: { limit },
  });
  return res.data;
};

/* =========================
   INVENTORY
========================= */
export const getInventory = async () => {
  const res = await api.get("/dashboard/inventory");
  return res.data;
};

/* =========================
   ORDER STATS
========================= */
export const getOrderStats = async () => {
  const res = await api.get("/dashboard/orders-stats");
  return res.data;
};

/* =========================
   SHIFT REPORT
========================= */
export const getShiftReport = async () => {
  const res = await api.get("/dashboard/shift-report");
  return res.data;
};

/* =========================
   LOGS
========================= */
export const getSystemLogs = async () => {
  const res = await api.get("/dashboard/system-logs");
  return res.data;
};

export const getErrorLogs = async () => {
  const res = await api.get("/dashboard/error-logs");
  return res.data;
};

export const getLoginLogs = async () => {
  const res = await api.get("/dashboard/login-logs");
  return res.data;
};

/* =========================
   REFRESH DASHBOARD (SOCKET)
========================= */
export const refreshDashboard = async () => {
  const res = await api.post("/dashboard/refresh");
  return res.data;
};
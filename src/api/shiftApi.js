import axiosClient from "./axios";

/* =========================
   📌 SHIFT BASIC
========================= */

// ca hiện tại
export const getCurrentShift = () =>
  axiosClient.get("/shifts/current");

// mở ca
export const openShift = (data) =>
  axiosClient.post("/shifts/open", data);

// đóng ca
export const closeShift = (data) =>
  axiosClient.post("/shifts/close", data);

// cảnh báo ca sắp hết giờ
export const getShiftWarning = () =>
  axiosClient.get("/shifts/warning");


/* =========================
   📊 SHIFT REPORT
========================= */

// lịch sử ca
export const getShiftHistory = (params) =>
  axiosClient.get("/shifts", { params });

// chi tiết ca + nhân viên + doanh thu
export const getShiftDetail = (id) =>
  axiosClient.get(`/shifts/${id}/detail`);


/* =========================
   💳 ORDER CHECKOUT
   (QUAN TRỌNG - KHÔNG THUỘC SHIFT)
========================= */


export const checkoutOrder = (orderId, data) =>
  axiosClient.post(`/orders/${orderId}/pay`, data);
export const addStaffToShift = (shiftId, data) =>
  axiosClient.post(`/shifts/${shiftId}/add-staff`, data);

export const getShiftStaff = (shiftId) =>
  axiosClient.get(`/shifts/${shiftId}/staff`);
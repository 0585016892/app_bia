// src/api/staffApi.js
import axios from "./axios"; // axios đã gắn token

// GET LIST
export const getStaffs = (params) =>
  axios.get("/staff", { params });

// GET DETAIL
export const getStaffDetail = (id) =>
  axios.get(`/staff/${id}`);

// CREATE
export const createStaff = (data) =>
  axios.post("/staff", data);

// UPDATE
export const updateStaff = (id, data) =>
  axios.put(`/staff/${id}`, data);

// DELETE (soft)
export const deleteStaff = (id) =>
  axios.delete(`/staff/${id}`);

// RESET PASSWORD
export const resetStaffPassword = (id, data) =>
  axios.post(`/staff/${id}/reset-password`, data);
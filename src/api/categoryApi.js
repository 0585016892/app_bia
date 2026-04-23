import api from "./axios";

/* ==============================
   GET ALL
============================== */
export const getCategories = async () => {
  const res = await api.get("/categories");
  return res.data;
};

/* ==============================
   GET DETAIL
============================== */
export const getCategoryDetail = async (id) => {
  const res = await api.get(`/categories/${id}`);
  return res.data;
};

/* ==============================
   CREATE
============================== */
export const createCategory = async (data) => {
  const res = await api.post("/categories", data);
  return res.data;
};

/* ==============================
   UPDATE
============================== */
export const updateCategory = async (id, data) => {
  const res = await api.put(`/categories/${id}`, data);
  return res.data;
};

/* ==============================
   DELETE
============================== */
export const deleteCategory = async (id) => {
  const res = await api.delete(`/categories/${id}`);
  return res.data;
};
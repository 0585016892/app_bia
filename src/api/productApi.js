import api from "./axios";

/* =========================
   GET PRODUCTS
========================= */
export const getProducts = async (params) => {
  try {
    const res = await api.get("/products", { params });
    console.log(res);
    
    return res.data;
  } catch (err) {
    throw err?.response?.data || err;
  }
};

/* =========================
   CREATE PRODUCT
========================= */
export const createProduct = async (data) => {
  try {
    const res = await api.post("/products", data);
    return res.data;
  } catch (err) {
    throw err?.response?.data || err;
  }
};

/* =========================
   UPDATE PRODUCT
========================= */
export const updateProduct = async (id, data) => {
  try {
    const res = await api.put(`/products/${id}`, data);
    return res.data;
  } catch (err) {
    throw err?.response?.data || err;
  }
};

/* =========================
   DELETE PRODUCT (SOFT DELETE)
========================= */
export const deleteProduct = async (id) => {
  try {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  } catch (err) {
    throw err?.response?.data || err;
  }
};

/* =========================
   ADJUST STOCK
========================= */
export const adjustStock = async (id, data) => {
  try {
    const res = await api.post(`/products/${id}/stock`, data);
    return res.data;
  } catch (err) {
    throw err?.response?.data || err;
  }
};
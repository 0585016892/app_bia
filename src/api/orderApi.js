import api from "./axios";

/* ======================================================
   TABLE CRUD
====================================================== */

// GET ALL TABLES
export const getTables = async () => {
  const res = await api.get("/tables");
  return res.data;
};

// CREATE TABLE
export const createTable = async (data) => {
  const res = await api.post("/tables", data);
  return res.data;
};

// UPDATE TABLE
export const updateTable = async (id, data) => {
  const res = await api.put(`/tables/${id}`, data);
  return res.data;
};

// DELETE TABLE
export const deleteTable = async (id) => {
  const res = await api.delete(`/tables/${id}`);
  return res.data;
};


/* ======================================================
   POS OPERATIONS (TABLE -> ORDER)
====================================================== */

// OPEN TABLE (CREATE ORDER)
export const openTable = async (tableId) => {
  const res = await api.post(`/tables/open/${tableId}`);
  return res.data;
};


/* ======================================================
   ORDER OPERATIONS (IMPORTANT)
====================================================== */
export const getOrder = async () => {
  const res = await api.get("/orders");
  return res.data;
};
// GET ORDER DETAIL
export const getOrderDetail = async (orderId) => {
  const res = await api.get(`/orders/${orderId}`);
  return res.data;
};

// ADD ITEM TO ORDER
export const addItemToOrder = async (orderId, data) => {
  const res = await api.post(`/orders/${orderId}/items`, {
    productId: data.productId,
    quantity: data.quantity,
  });
  return res.data;
};

// REMOVE ITEM FROM ORDER
export const removeItemFromOrder = async (orderId, itemId) => {
  const res = await api.delete(`/orders/${orderId}/items/${itemId}`);
  return res.data;
};

// CHECKOUT ORDER (PAY BILL)
export const checkoutOrder = async (orderId, data) => {
  const res = await api.post(`/orders/${orderId}/checkout`, {
    amount: Number(data.amount || 0),
    method: data.method || "cash",
  });
  return res.data;
};


/* ======================================================
   TABLE SWITCHING
====================================================== */

export const switchTable = async (fromTableId, toTableId) => {
  const res = await api.post(`/tables/switch-table`, {
    fromTableId,
    toTableId,
  });
  return res.data;
};
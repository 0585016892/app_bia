import api from "./axios";

/* ======================================================
   TABLE MANAGEMENT (CRUD)
====================================================== */

// GET ALL TABLES
export const getTables = () =>
  api.get("/tables").then(res => res.data);

// CREATE TABLE
export const createTable = (data) =>
  api.post("/tables", data).then(res => res.data);

// UPDATE TABLE
export const updateTable = (id, data) =>
  api.put(`/tables/${id}`, data).then(res => res.data);

// DELETE TABLE
export const deleteTable = (id) =>
  api.delete(`/tables/${id}`).then(res => res.data);


/* ======================================================
   POS OPERATIONS
====================================================== */

/**
 * OPEN TABLE
 * POST /api/tables/open/:tableId
 */
export const openTable = (tableId) =>
  api.post(`/tables/open/${tableId}`).then(res => res.data);


/**
 * ADD ITEM TO ORDER
 * POST /api/tables/:orderId/add-item
 */
export const addItemToOrder = (orderId, data) =>
  api
    .post(`/tables/${orderId}/add-item`, {
      productId: data.productId,
      quantity: data.quantity,
    })
    .then(res => res.data);


/**
 * GET ORDER DETAIL
 * GET /api/tables/order/:orderId
 */
export const getOrderDetail = (orderId) =>
  api.get(`/tables/order/${orderId}`).then(res => res.data);


/**
 * SWITCH TABLE
 * POST /api/tables/switch-table
 */
export const switchTable = (fromTableId, toTableId) =>
  api
    .post(`/tables/switch-table`, {
      fromTableId,
      toTableId,
    })
    .then(res => res.data);


/**
 * PAYMENT / CHECKOUT
 * POST /api/tables/:orderId/pay
 */
export const checkoutOrder = (orderId, data) =>
  api
    .post(`/tables/${orderId}/pay`, {
      amount: data.amount,
      method: data.method || "cash",
    })
    .then(res => res.data);
// Xóa một món ăn khỏi đơn hàng
export const removeItemFromOrder = async (orderId, itemId) => {
  try {
    // itemId ở đây là ID của dòng trong bảng order_items
    const response = await api.delete(`/orders/${orderId}/items/${itemId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
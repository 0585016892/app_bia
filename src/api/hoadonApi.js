import api from "./axios";


/*
========================================
1️⃣ LẤY DANH SÁCH HÓA ĐƠN
========================================
*/
export const getOrders = async () => {
  try {
    const res = await api.get('/hoadon');
    return res.data;
  } catch (error) {
    console.error("Lỗi getOrders:", error);
    throw error;
  }
};


/*
========================================
2️⃣ LẤY CHI TIẾT 1 HÓA ĐƠN
========================================
*/
export const getOrderDetail = async (id) => {
  try {
    const res = await api.get(`/hoadon/${id}`);
    return res.data;
  } catch (error) {
    console.error("Lỗi getOrderDetail:", error);
    throw error;
  }
};


/*
========================================
3️⃣ TẠO HÓA ĐƠN
========================================
*/
export const createOrder = async (data) => {
  try {
    const res = await api.post('/hoadon', data);
    return res.data;
  } catch (error) {
    console.error("Lỗi createOrder:", error);
    throw error;
  }
};


/*
========================================
4️⃣ THANH TOÁN HÓA ĐƠN
========================================
*/
export const payOrder = async (id, data) => {
  try {
    const res = await api.post(`/hoadon/${id}/pay`, data);
    return res.data;
  } catch (error) {
    console.error("Lỗi payOrder:", error);
    throw error;
  }
};


/*
========================================
5️⃣ HỦY HÓA ĐƠN
========================================
*/
export const cancelOrder = async (id) => {
  try {
    const res = await api.put(`/hoadon/${id}/cancel`);
    return res.data;
  } catch (error) {
    console.error("Lỗi cancelOrder:", error);
    throw error;
  }
};
import api from "./axios";

/* 1. Doanh thu theo ngày */
export const getRevenueByDate = (from, to) =>
  api.get("/dashboard/revenue", {
    params: { from, to },
  });

/* 2. Doanh thu theo nhân viên */
export const getRevenueByStaff = () =>
  api.get("/dashboard/revenue-by-staff");

/* 3. Sản phẩm bán chạy */
export const getTopProducts = (limit = 10) =>
  api.get("/dashboard/top-products", {
    params: { limit },
  });

/* 4. Tồn kho */
export const getInventoryReport = () =>
  api.get("/dashboard/inventory");

/* 5. Thống kê đơn */
export const getOrderStats = () =>
  api.get("/dashboard/orders-stats");

/* 6. Báo cáo ca làm */
export const getShiftReport = () =>
  api.get("/dashboard/shift-report");
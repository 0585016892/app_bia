import React, { useEffect, useState } from "react";
import { 
  Card, Tabs, Table, DatePicker, Row, Col, message, 
  Typography, Tag, Space, Grid, Statistic, Divider 
} from "antd";
import { 
  LineChartOutlined, UserOutlined, ShopOutlined, 
  DatabaseOutlined, FileTextOutlined, HistoryOutlined,
  CalendarOutlined, RiseOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  getRevenueByDate,
  getRevenueByStaff,
  getTopProducts,
  getInventoryReport,
  getOrderStats,
  getShiftReport,
} from "../api/reportApi";

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const ReportPage = () => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [revenue, setRevenue] = useState([]);
  const [staffRevenue, setStaffRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [ordersStats, setOrdersStats] = useState([]);
  const [shiftReport, setShiftReport] = useState([]);
  const [loading, setLoading] = useState(false);

  const formatMoney = (v) => Number(v || 0).toLocaleString("vi-VN") + " đ";

  const loadAll = async () => {
    setLoading(true);
    try {
      const [staffRes, productRes, inventoryRes, orderRes, shiftRes] = await Promise.all([
        getRevenueByStaff(),
        getTopProducts(),
        getInventoryReport(),
        getOrderStats(),
        getShiftReport()
      ]);

      setStaffRevenue(staffRes.data || []);
      setTopProducts(productRes.data || []);
      setInventory(inventoryRes.data || []);
      setOrdersStats(orderRes.data || []);
      setShiftReport(shiftRes.data || []);
      
      // Load mặc định doanh thu 7 ngày qua
      handleDateChange([dayjs().subtract(7, "day"), dayjs()]);
    } catch (err) {
      message.error("Lỗi tải báo cáo hệ thống");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDateChange = async (dates) => {
    if (!dates) return;
    try {
      const from = dates[0].format("YYYY-MM-DD");
      const to = dates[1].format("YYYY-MM-DD");
      const res = await getRevenueByDate(from, to);
      setRevenue(res.data || []);
    } catch {
      message.error("Lỗi tải doanh thu theo ngày");
    }
  };

  const commonTableProps = {
    loading: loading,
    size: isMobile ? "small" : "middle",
    scroll: { x: 600 },
    pagination: { pageSize: 8, hideOnSinglePage: true },
    bordered: true,
    style: { marginTop: 16 }
  };

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card 
        bordered={false} 
        style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}
        title={
          <Space>
            <RiseOutlined style={{ color: MAIN_COLOR }} />
            <span style={{ fontSize: isMobile ? 16 : 18 }}>BÁO CÁO CHI TIẾT</span>
          </Space>
        }
      >
        <Tabs 
          defaultActiveKey="1" 
          type="card"
          className="custom-report-tabs"
          items={[
            {
              key: "1",
              label: <Space><CalendarOutlined />{isMobile ? "Ngày" : "Doanh thu ngày"}</Space>,
              children: (
                <>
                  <div style={{ background: "#f6ffed", padding: 16, borderRadius: 8, marginBottom: 16 }}>
                    <Text strong>Khoảng thời gian: </Text>
                    <RangePicker 
                      onChange={handleDateChange} 
                      defaultValue={[dayjs().subtract(7, "day"), dayjs()]}
                      style={{ marginLeft: isMobile ? 0 : 12, marginTop: isMobile ? 8 : 0, width: isMobile ? '100%' : 'auto' }}
                    />
                  </div>
                  <Table
                    {...commonTableProps}
                    dataSource={revenue}
                    rowKey="date"
                    columns={[
                      { title: "Ngày", dataIndex: "date", render: d => dayjs(d).format("DD/MM/YYYY") },
                      { title: "Doanh thu", dataIndex: "total", align: 'right', render: v => <Text strong style={{ color: MAIN_COLOR }}>{formatMoney(v)}</Text> },
                    ]}
                  />
                </>
              )
            },
            {
              key: "2",
              label: <Space><UserOutlined />{isMobile ? "S.Viên" : "Doanh thu nhân viên"}</Space>,
              children: (
                <Table
                  {...commonTableProps}
                  dataSource={staffRevenue}
                  rowKey="id"
                  columns={[
                    { title: "Tên nhân viên", dataIndex: "name", render: t => <Text strong>{t}</Text> },
                    { title: "Tổng doanh thu", dataIndex: "total_revenue", align: 'right', render: v => <Text style={{ color: MAIN_COLOR }}>{formatMoney(v)}</Text> },
                  ]}
                />
              )
            },
            {
              key: "3",
              label: <Space><ShopOutlined />{isMobile ? "Top SP" : "Sản phẩm bán chạy"}</Space>,
              children: (
                <Table
                  {...commonTableProps}
                  dataSource={topProducts}
                  rowKey="id"
                  columns={[
                    { title: "Sản phẩm", dataIndex: "name" },
                    { title: "Số lượng bán", dataIndex: "total_sold", align: 'center', render: s => <Tag color="orange">{s}</Tag> },
                    { title: "Giá bán", dataIndex: "price", align: 'center', render: v => <Tag color="orange">{formatMoney(v)}</Tag> },
                    { title: "Doanh thu", dataIndex: "total_revenue", align: 'center', render: v => <Tag color="orange">{formatMoney(v)}</Tag> },
                  ]}
                />
              )
            },
            {
              key: "4",
              label: <Space><DatabaseOutlined />Tồn kho</Space>,
              children: (
                <Table
                  {...commonTableProps}
                  dataSource={inventory}
                  rowKey="id"
                  columns={[
                    { title: "Sản phẩm", dataIndex: "name", fixed: 'left' },
                    { title: "Giá bán", dataIndex: "price", render: v => formatMoney(v) },
                    { title: "Tồn kho", dataIndex: "stock_quantity", align: 'center', render: v => <b>{v}</b> },
                    { 
                      title: "Trạng thái", 
                      dataIndex: "stock_status", 
                      render: (v) => {
                        let config = { color: "success", text: "Còn hàng" };
                        if (v === "low_stock") config = { color: "warning", text: "Sắp hết" };
                        if (v === "out_of_stock") config = { color: "error", text: "Hết hàng" };
                        return <Tag color={config.color}>{config.text}</Tag>;
                      }
                    }
                  ]}
                />
              )
            },
            {
              key: "5",
              label: <Space><FileTextOutlined />Đơn hàng</Space>,
              children: (
                <Table
                  {...commonTableProps}
                  dataSource={ordersStats}
                  rowKey="status"
                  columns={[
                    { title: "Trạng thái đơn", dataIndex: "status", render: s => <Tag style={{ borderRadius: 4 }}>{s.toUpperCase() === "OPEN" ? "Đang mở" : "Đã đóng"}</Tag> },
                    { title: "Số lượng đơn", dataIndex: "total", align: 'center', render: v => <Text strong>{v}</Text> },
                  ]}
                />
              )
            },
            {
              key: "6",
              label: <Space><HistoryOutlined />Ca làm</Space>,
              children: (
                <Table
                  {...commonTableProps}
                  dataSource={shiftReport}
                  rowKey="id"
                  columns={[
                    { title: "Id", dataIndex: "id" },
                    { title: "Tiền mở ca", dataIndex: "opening_balance", render: v => formatMoney(v) },
                    { title: "Tiền đóng ca", dataIndex: "closing_balance", render: v => formatMoney(v) },
                    { title: "Doanh thu", dataIndex: "total_sales", render: v => formatMoney(v) },
                    { title: "Bắt đầu", dataIndex: "started_at", render: d => dayjs(d).format("HH:mm DD/MM") },
                    { title: "Kết thúc", dataIndex: "ended_at", render: d => d ? dayjs(d).format("HH:mm DD/MM") : "Đang làm" },
                  ]}
                />
              )
            }
          ]}
        />
      </Card>

      <style>{`
        .custom-report-tabs .ant-tabs-tab-active {
          background-color: ${MAIN_COLOR} !important;
        }
        .custom-report-tabs .ant-tabs-tab-active .ant-tabs-tab-btn {
          color: white !important;
        }
        .ant-table-thead > tr > th {
          background-color: #fafafa !important;
          font-weight: 600 !important;
        }
      `}</style>
    </div>
  );
};

export default ReportPage;
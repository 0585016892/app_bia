import React, { useEffect, useState } from "react";
import { getOrders, getOrderDetail } from "../api/hoadonApi";
import { 
  message, Modal, Table, Tag, Descriptions, Divider, 
  Card, Button, Row, Col, Typography, Input, Space, Badge, Grid, Avatar
} from "antd";
import { 
  SearchOutlined, EyeOutlined, FileTextOutlined, 
  PrinterOutlined, CalendarOutlined, HistoryOutlined,
  CheckCircleOutlined, ClockCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

function OrderPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  const formatMoney = (value) => Number(value || 0).toLocaleString("vi-VN") + " đ";
  const formatDate = (date) => date ? dayjs(date).format("DD/MM/YYYY HH:mm") : "—";

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (error) {
      message.error("Lỗi tải danh sách hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleViewDetail = async (id) => {
    try {
      const res = await getOrderDetail(id);
      setSelectedOrder(res.data);
      setOpen(true);
    } catch {
      message.error("Không lấy được chi tiết hóa đơn");
    }
  };

  const mainColumns = [
    {
      title: "Hóa đơn",
      dataIndex: "id",
      key: "id",
      fixed: 'left',
      width: isMobile ? 40 : 150,
      render: (id) => <Text strong style={{ color: MAIN_COLOR }}>#{id}</Text>,
    },
    {
      title: "Bàn",
      dataIndex: "table_name",
      key: "table_name",
      width: isMobile ? 60 : 200,
      render: (name) => <Tag color="blue" style={{ borderRadius: 4 }}>{name}</Tag>,
    },
    {
      title: "Thời gian",
      dataIndex: "created_at",
      key: "created_at",
      hidden: isMobile,
      width: 180,
      render: (date) => formatDate(date),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: "Tổng tiền",
      dataIndex: "total_amount",
      key: "total_amount",
      align: "right",
      width: 150,
      render: (val) => <Text strong style={{ color: "#f5222d" }}>{formatMoney(val)}</Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      align: "center",
      width: 130,
      render: (status) => {
        const isPaid = status.toUpperCase() === "PAID";
        return (
          <Tag 
            icon={isPaid ? <CheckCircleOutlined /> : <ClockCircleOutlined />} 
            color={isPaid ? "success" : "processing"}
            style={{ borderRadius: 4 }}
          >
            {isPaid ? "HOÀN TẤT" : "ĐANG CHỜ"}
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      fixed: 'right',
      width: isMobile ? 40 : 100,
      render: (_, record) => (
        <Button 
          type="text" 
          icon={<EyeOutlined style={{ color: MAIN_COLOR }} />} 
          onClick={(e) => {
            e.stopPropagation();
            handleViewDetail(record.id);
          }}
        />
      ),
    },
  ].filter(col => !col.hidden);

  const filteredOrders = orders.filter(order => 
    order.table_name?.toLowerCase().includes(searchText.toLowerCase()) ||
    order.id?.toString().includes(searchText)
  );

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card bordered={false} style={{ borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12}>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <FileTextOutlined style={{ color: MAIN_COLOR, marginRight: 10 }} /> 
              Quản lý Hóa đơn
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>Tra cứu lịch sử giao dịch và doanh thu</Text>
          </Col>
          <Col xs={24} sm={12} style={{ textAlign: isMobile ? "left" : "right" }}>
            <Space style={{ width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
              <Input
                placeholder="Tìm bàn, mã HĐ..."
                prefix={<SearchOutlined />}
                style={{ width: isMobile ? '65%' : 220, borderRadius: "6px" }}
                allowClear
                onChange={(e) => setSearchText(e.target.value)}
              />
              <Button icon={<PrinterOutlined />} style={{ borderRadius: "6px" }}>
                {isMobile ? "" : "Báo cáo"}
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={mainColumns}
          dataSource={filteredOrders}
          rowKey="id"
          loading={loading}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: 700 }}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          onRow={(record) => ({
            onClick: () => handleViewDetail(record.id),
            style: { cursor: "pointer" }
          })}
        />
      </Card>

      {/* MODAL CHI TIẾT */}
      <Modal
        title={
          <Space>
            <HistoryOutlined style={{ color: MAIN_COLOR }} />
            <span style={{ fontSize: isMobile ? 14 : 16 }}>CHI TIẾT HÓA ĐƠN #{selectedOrder?.id}</span>
          </Space>
        }
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button key="close" onClick={() => setOpen(false)} size="large">Đóng</Button>,
          <Button key="print" type="primary" icon={<PrinterOutlined />} style={{ backgroundColor: MAIN_COLOR }} size="large">
            In lại
          </Button>,
        ]}
        width={isMobile ? "100%" : 900}
        centered
        style={isMobile ? { top: 0, margin: 0, maxWidth: '100vw' } : {}}
      >
        {selectedOrder && (
          <div style={{ padding: isMobile ? "5px" : "10px" }}>
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={15}>
                <Descriptions bordered column={isMobile ? 1 : 2} size="small" style={{ marginBottom: 20 }}>
                  <Descriptions.Item label="Bàn">{selectedOrder.table_name}</Descriptions.Item>
                  <Descriptions.Item label="Nhân viên">{selectedOrder.staff_name}</Descriptions.Item>
                  <Descriptions.Item label="Giờ mở">{formatDate(selectedOrder.opened_at)}</Descriptions.Item>
                  <Descriptions.Item label="Giờ đóng">{formatDate(selectedOrder.closed_at)}</Descriptions.Item>
                  <Descriptions.Item label="Thanh toán" span={isMobile ? 1 : 2}>
                    <Tag color="cyan">{selectedOrder.payment_method || "Tiền mặt"}</Tag>
                  </Descriptions.Item>
                </Descriptions>

                <Divider orientation="left" style={{ margin: "12px 0" }}>Danh sách dịch vụ</Divider>
                <Table
                  dataSource={selectedOrder.items}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  scroll={{ y: 250 }} 
                  columns={[
                    { title: "Tên món", dataIndex: "product_name", ellipsis: true },
                    { title: "SL", dataIndex: "quantity", align: "center", width: 50 },
                    { title: "Thành tiền", align: "right", width: 110, render: r => formatMoney(r.subtotal) },
                  ]}
                />
              </Col>

              <Col xs={24} lg={9}>
                <Card 
                  title="Tổng kết hóa đơn" 
                  size="small" 
                  style={{ background: "#f6ffed", borderRadius: "8px", border: `1px solid ${MAIN_COLOR}40` }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <Text type="secondary">Tiền dịch vụ:</Text>
                    <Text>{formatMoney(selectedOrder.subtotal)}</Text>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <Text type="secondary">Tiền giờ:</Text>
                    <Text>{formatMoney(selectedOrder.service_charge)}</Text>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <Text type="secondary">Giảm giá:</Text>
                    <Text type="danger">-{formatMoney(selectedOrder.discount_amount)}</Text>
                  </div>
                  <Divider style={{ margin: "10px 0" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: 'center' }}>
                    <Text strong style={{ fontSize: "16px" }}>TỔNG CỘNG:</Text>
                    <Text strong style={{ fontSize: "22px", color: "#f5222d" }}>
                      {formatMoney(selectedOrder.total_amount)}
                    </Text>
                  </div>
                </Card>

                {selectedOrder.payments?.length > 0 && (
                  <>
                    <Divider orientation="left" plain style={{ margin: "15px 0 10px" }}>Lịch sử trả tiền</Divider>
                    <Table
                      dataSource={selectedOrder.payments}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      columns={[
                        { title: "Lúc", dataIndex: "paid_at", render: v => dayjs(v).format("HH:mm") },
                        { title: "Số tiền", align: 'right', render: r => formatMoney(r.amount) },
                      ]}
                    />
                  </>
                )}
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default OrderPage;
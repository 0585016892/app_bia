import React, { useEffect, useState } from "react";
import {
  Card, Row, Col, Tag, message, Tabs, Button, Modal,
  Table, Typography, Divider, Select, Badge, Popconfirm, 
  Form, Input, InputNumber, Space, Avatar, Empty, Grid
} from "antd";

import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  PrinterOutlined, ClockCircleOutlined, ShopOutlined,
  SearchOutlined, CoffeeOutlined, ArrowRightOutlined,
  MenuOutlined, InfoCircleOutlined
} from "@ant-design/icons";

import {
  getTables, createTable, updateTable, deleteTable,
  openTable, addItemToOrder, checkoutOrder, getOrderDetail, removeItemFromOrder
} from "../api/tableApi";
import { getProducts } from "../api/productApi";

const { Title, Text } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

const formatVND = (value) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
};

export default function Tables() {
  const screens = useBreakpoint(); // Hook kiểm tra kích thước màn hình
  const isMobile = !screens.md; // Mobile nếu màn hình nhỏ hơn MD (768px)
  
  const user = JSON.parse(localStorage.getItem("user") || '{"role":"staff", "name": "Admin"}');
  console.log(user);
  
  const isAdmin = user.role === "admin";
  const MAIN_COLOR = "#237804";

  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [posOpen, setPosOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [elapsedTime, setElapsedTime] = useState("0h 0p");
  const [adminOpen, setAdminOpen] = useState(false);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [t, p] = await Promise.all([getTables(), getProducts({ limit: 100 })]);
      setTables(t);
      setProducts(p.data || []);
      if (selectedTable) {
        const updated = t.find(x => x.id === selectedTable.id);
        if (updated) setSelectedTable(updated);
      }
    } catch {
      message.error("Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // Timer logic
  useEffect(() => {
    let interval;
    if (posOpen && selectedTable?.start_time) {
      const run = () => {
        const start = new Date(selectedTable.start_time);
        const now = new Date();
        const diff = now - start;
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        setElapsedTime(`${h}h ${m}p`);
      };
      run();
      interval = setInterval(run, 60000);
    }
    return () => clearInterval(interval);
  }, [posOpen, selectedTable]);

  const calculateTimeMoney = () => {
    if (!selectedTable?.price || !selectedTable?.start_time) return 0;
    const start = new Date(selectedTable.start_time);
    const now = new Date();
    const minutes = Math.max(0, (now - start) / 60000);
    return Math.round((selectedTable.price / 60) * minutes);
  };

  const serviceMoney = Number(orderDetail?.total_amount || 0);
  const timeMoney = calculateTimeMoney();
  const totalMoney = timeMoney + serviceMoney;

  const handleSelectTable = async (table) => {
    setSelectedTable(table);
    if (table.order_id) {
      const res = await getOrderDetail(table.order_id);
      setOrderDetail(res);
    } else {
      setOrderDetail(null);
    }
    setPosOpen(true);
  };

  const handleOpenTable = async () => {
    setBtnLoading(true);
    try {
      await openTable(selectedTable.id);
      message.success("Bắt đầu tính giờ");
      await loadData();
      setPosOpen(false);
    } catch { message.error("Lỗi"); } finally { setBtnLoading(false); }
  };

  const handleAddItem = async (product) => {
    try {
      await addItemToOrder(selectedTable.order_id, { productId: product.id, quantity: 1 });
      const res = await getOrderDetail(selectedTable.order_id);
      setOrderDetail(res);
      loadData();
    } catch { message.error("Lỗi"); }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await removeItemFromOrder(selectedTable.order_id, itemId);
      const res = await getOrderDetail(selectedTable.order_id);
      setOrderDetail(res);
      loadData();
    } catch { message.error("Lỗi"); }
  };

  const handleCheckout = async () => {
    try {
      setBtnLoading(true);
      await checkoutOrder(selectedTable.order_id,{ amount: totalMoney, method: "cash"});
      message.success("Thành công");
      setPosOpen(false);
      await loadData();
    } catch { message.error("Lỗi"); } finally { setBtnLoading(false); }
  };

  const filteredProducts = products.filter(p => {
  const matchName = p.name?.toLowerCase().includes(searchText.toLowerCase());

  const matchStatus = statusFilter ? p.status === statusFilter : true;

  const inStock = Number(p.stock_quantity) > 0; // 👈 thêm dòng này

  return matchName && matchStatus && inStock;
});

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card bordered={false} style={{ borderRadius: 12 }}>
        {/* HEADER */}
        <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
          <Col>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <ShopOutlined style={{ color: MAIN_COLOR, marginRight: 8 }} />
              Bàn {isMobile ? "" : "Billiards"}
            </Title>
          </Col>
          {isAdmin && (
            <Col>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => { form.resetFields(); setAdminOpen(true); }}
                style={{ backgroundColor: MAIN_COLOR }}
              >
                {isMobile ? "" : "Thêm bàn"}
              </Button>
            </Col>
          )}
        </Row>

        <Tabs
          items={[
            {
              key: "pos",
              label: "Sơ đồ bàn",
              children: (
                <Row gutter={[12, 12]}>
                  {tables.map(t => (
                    <Col key={t.id} xs={12} sm={8} md={6} lg={4}>
                      <Card
                        hoverable
                        onClick={() => handleSelectTable(t)}
                        style={{
                          textAlign: "center",
                          borderRadius: 12,
                          border: t.status === "occupied" ? `2px solid ${MAIN_COLOR}` : "1px solid #f0f0f0",
                          background: t.status === "occupied" ? "#f6ffed" : "#fff"
                        }}
                        bodyStyle={{ padding: isMobile ? "12px 8px" : "20px 10px" }}
                      >
                        <Badge dot status={t.status === "occupied" ? "success" : "default"}>
                           <Avatar 
                              size={isMobile ? 48 : 64} 
                              shape="square" 
                              icon={<CoffeeOutlined />} 
                              style={{ 
                                backgroundColor: t.status === "occupied" ? MAIN_COLOR : '#f0f0f0',
                                borderRadius: 8,
                                marginBottom: 8
                              }} 
                           />
                        </Badge>
                        <div style={{ fontWeight: 'bold', fontSize: isMobile ? 14 : 16 }}>{t.name}</div>
                        <Text type="secondary" style={{ fontSize: 11 }}>{t.area}</Text>
                        <div style={{ marginTop: 4 }}>
                           <Text type="danger" style={{ fontSize: 12 }}>{formatVND(t.price)}/h</Text>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )
            },
            isAdmin && {
              key: "admin",
              label: "Thiết lập",
              children: (
                <Table
                  dataSource={tables}
                  rowKey="id"
                  size="small"
                  scroll={{ x: 500 }}
                  columns={[
                    { title: "Tên", dataIndex: "name", fixed: 'left' },
                    { title: "Giá/h", dataIndex: "price", render: v => formatVND(v) },
                    { title: "Thao tác", align: 'right', render: (_, r) => (
                      <Space>
                        <Button type="text" icon={<EditOutlined />} onClick={() => { setAdminOpen(true); form.setFieldsValue(r); }} />
                      </Space>
                    )}
                  ]}
                />
              )
            }
          ].filter(Boolean)}
        />
      </Card>

      {/* POS MODAL - TỐI ƯU RESPONSIVE */}
      <Modal
        title={`${selectedTable?.name} - ${selectedTable?.area}`}
        open={posOpen}
        onCancel={() => setPosOpen(false)}
        width={isMobile ? "100%" : 1000}
        style={isMobile ? { top: 0, margin: 0, maxWidth: '100vw' } : {}}
        bodyStyle={{ padding: 0, height: isMobile ? 'calc(100vh - 55px)' : '70vh' }}
        footer={null}
        centered={!isMobile}
      >
        {!selectedTable?.order_id ? (
          <div style={{ padding: '100px 20px', textAlign: 'center' }}>
            <Empty description="Bàn đang trống">
              <Button type="primary" size="large" onClick={handleOpenTable} loading={btnLoading} style={{ backgroundColor: MAIN_COLOR, height: 50, borderRadius: 25 }}>
                BẮT ĐẦU TÍNH GIỜ
              </Button>
            </Empty>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', height: '100%' }}>
            {/* CỘT MENU (Ẩn bớt trên mobile hoặc cho vào danh sách cuộn ngang) */}
            <div style={{ 
              width: isMobile ? '100%' : '35%', 
              borderRight: isMobile ? 'none' : '1px solid #f0f0f0',
              display: 'flex', 
              flexDirection: 'column',
              maxHeight: isMobile ? '30%' : '100%'
            }}>
              <div style={{ padding: 12 }}>
                <Input prefix={<SearchOutlined />} placeholder="Món..." onChange={e => setSearchText(e.target.value)} />
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 12px' }}>
                <Row gutter={[8, 8]}>
                  {filteredProducts.map(p => (
                    <Col span={isMobile ? 8 : 12} key={p.id}>
                      <Card
                        size="small"
                        hoverable={p.stock_quantity > 0}
                        onClick={() => p.stock_quantity > 0 && handleAddItem(p)}
                        style={{
                          borderRadius: 8,
                          textAlign: 'center',
                          fontSize: 11,
                          opacity: p.stock_quantity > 0 ? 1 : 0.4
                        }}
                      >
                        <div>{p.name}</div>
                        <Text type="danger">{formatVND(p.price)}</Text>
                        {p.stock_quantity <= 0 && (
                          <div style={{ color: "red", fontSize: 10 }}>Hết hàng</div>
                        )}
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>

            {/* CỘT HÓA ĐƠN */}
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              background: '#fafafa',
              maxHeight: isMobile ? '70%' : '100%'
            }}>
              <div style={{ padding: 16, flex: 1, overflowY: 'auto' }}>
                {/* TIỀN GIỜ */}
                <Card size="small" style={{ borderRadius: 8, marginBottom: 12, borderLeft: `4px solid ${MAIN_COLOR}` }}>
                  <Row justify="space-between" align="middle">
                    <Col><Text type="secondary" style={{ fontSize: 12 }}>THỜI GIAN: </Text> <Text strong>{elapsedTime}</Text></Col>
                    <Col><Text strong style={{ color: MAIN_COLOR }}>{formatVND(timeMoney)}</Text></Col>
                  </Row>
                </Card>

                <Table
                  dataSource={orderDetail?.items || []}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    { title: "Món", dataIndex: "name" },
                    { title: "SL", dataIndex: "quantity", width: 40 },
                    { title: "Tiền", align: 'right', render: r => formatVND(r.price * r.quantity) },
                    { title: "", width: 30, render: r => <DeleteOutlined onClick={() => handleRemoveItem(r.id)} style={{ color: 'red' }} /> }
                  ]}
                />
              </div>

              {/* TỔNG TIỀN & THANH TOÁN */}
              <div style={{ padding: 16, background: '#fff', borderTop: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justify: 'space-between', marginBottom: 12 }}>
                  <Text strong style={{display:'flex',alignItems:'center',padding:'0 5px'}}>TỔNG CỘNG:</Text>
                  <Title level={4} style={{ margin: 0, color: '#f5222d' }}>{formatVND(totalMoney)}</Title>
                </div>
                <Space style={{ width: '100%' }} direction="vertical">
                   <Button type="primary" block size="large" onClick={handleCheckout} loading={btnLoading} style={{ backgroundColor: MAIN_COLOR, height: 50 }}>
                      THANH TOÁN NGAY <ArrowRightOutlined />
                   </Button>
                   <Button block icon={<PrinterOutlined />}>Tạm tính</Button>
                </Space>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* FORM ADMIN */}
      <Modal title="Thông tin bàn" open={adminOpen} onCancel={() => setAdminOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={message => {
          const values = form.getFieldsValue();
          if (values.id) {
            updateTable(values.id, values).then(() => {
              message.success("Cập nhật thành công");
              loadData();
              setAdminOpen(false);
            });
          }
        }} onFinishFailed={() => message.error("Vui lòng kiểm tra lại thông tin")} >
          <Form.Item name="id" hidden><Input /></Form.Item>
          <Form.Item name="name" label="Tên bàn" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="price" label="Giá mỗi giờ" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
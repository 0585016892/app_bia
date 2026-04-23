import React, { useEffect, useState, useMemo } from "react";
import { 
  Table, Button, Modal, Form, Input, InputNumber, 
  Select, message, Space, Card, Tag, Badge, Typography, 
  Col, Popconfirm, Divider, Row, Grid, Avatar
} from "antd";
import { 
  EditOutlined, DeleteOutlined, PlusOutlined, 
  SearchOutlined, ReloadOutlined, BoxPlotOutlined,
  FilterOutlined, ShoppingOutlined
} from "@ant-design/icons";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/productApi";
import { getCategories } from "../api/categoryApi";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export default function Product() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);

  const [form] = Form.useForm();

  const initData = async () => {
    setLoading(true);
    try {
      const [productRes, categoryRes] = await Promise.all([
        getProducts({ page: 1, limit: 1000 }),
        getCategories()
      ]);
      setProducts(productRes.data || []);
      setCategories(categoryRes || []);
    } catch (err) {
      message.error("Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { initData(); }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(searchText.toLowerCase());
      const matchCategory = filterCategory ? item.category_id === filterCategory : true;
      const matchStatus = filterStatus ? item.status === filterStatus : true;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [products, searchText, filterCategory, filterStatus]);

  const handleOpen = (record = null) => {
    setEditing(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
      form.setFieldsValue({ status: "active", stock_quantity: 0 });
    }
    setOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      if (editing) {
        await updateProduct(editing.id, values);
        message.success("Cập nhật thành công");
      } else {
        await createProduct(values);
        message.success("Thêm mới thành công");
      }
      setOpen(false);
      initData();
    } catch (err) {
      message.error("Lỗi lưu dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      message.success("Đã xóa sản phẩm");
      initData();
    } catch {
      message.error("Lỗi khi xóa");
    }
  };

  const columns = [
    {
      title: "Sản phẩm",
      dataIndex: "name",
      key: "name",
      fixed: 'left',
      width: isMobile ? 180 : 250,
      render: (text, record) => (
        <Space>
          <Avatar 
            src={record.image} 
            shape="square" 
            size={isMobile ? 32 : 40} 
            icon={<ShoppingOutlined />} 
            style={{ borderRadius: 6, backgroundColor: '#f5f5f5', color: '#ccc' }}
          />
          <div>
            <Text strong style={{ display: "block", fontSize: isMobile ? 13 : 14 }}>{text}</Text>
            {!isMobile && <Text type="secondary" style={{ fontSize: 11 }}>Mã: #{record.id}</Text>}
          </div>
        </Space>
      ),
    },
    {
      title: "Loại",
      dataIndex: "category_id",
      width: 120,
      render: (catId) => {
        const cat = categories.find(c => c.id === catId);
        return <Tag color="default" style={{ borderRadius: 4 }}>{cat?.name || "Khác"}</Tag>;
      }
    },
    {
      title: "Giá bán",
      dataIndex: "price",
      width: 120,
      sorter: (a, b) => a.price - b.price,
      render: (v) => <Text strong style={{ color: "#d48806" }}>{v?.toLocaleString()}đ</Text>,
    },
    {
      title: "Kho",
      dataIndex: "stock_quantity",
      align: "center",
      width: 80,
      render: (v) => (
        <Badge 
          count={v} 
          showZero 
          color={v < 10 ? "#f5222d" : MAIN_COLOR} 
          style={{ boxShadow: 'none' }}
        />
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 120,
      render: (v) => (
        <Tag color={v === "active" ? "success" : "default"} variant="flat">
          {v === "active" ? "Kinh doanh" : "Ngừng bán"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      align: "center",
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined style={{ color: "#1890ff" }} />} onClick={() => handleOpen(record)} />
          <Popconfirm title="Xóa sản phẩm này?" onConfirm={() => handleDelete(record.id)}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      {/* HEADER CARD */}
      <Card bordered={false} style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <BoxPlotOutlined style={{ color: MAIN_COLOR, marginRight: 10 }} />
              Quản lý Sản phẩm
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>Danh sách đồ uống và dịch vụ</Text>
          </Col>
          <Col xs={24} sm={12} style={{ textAlign: isMobile ? "left" : "right" }}>
            <Space style={{ width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
              <Button icon={<ReloadOutlined />} onClick={initData} />
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => handleOpen()} 
                style={{ backgroundColor: MAIN_COLOR, height: 40, borderRadius: 8 }}
              >
                Thêm mới
              </Button>
            </Space>
          </Col>
        </Row>

        <Divider style={{ margin: "16px 0" }} />

        {/* FILTER BAR */}
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input 
              placeholder="Tìm tên sản phẩm..." 
              prefix={<SearchOutlined />} 
              allowClear
              onChange={(e) => setSearchText(e.target.value)}
              style={{ borderRadius: 6 }}
            />
          </Col>
          <Col xs={12} md={6}>
            <Select
              placeholder="Danh mục"
              style={{ width: '100%' }}
              allowClear
              onChange={setFilterCategory}
              options={categories.map(c => ({ value: c.id, label: c.name }))}
            />
          </Col>
          <Col xs={12} md={6}>
            <Select
              placeholder="Trạng thái"
              style={{ width: '100%' }}
              allowClear
              onChange={setFilterStatus}
              options={[
                { value: "active", label: "Đang kinh doanh" },
                { value: "inactive", label: "Ngừng bán" },
              ]}
            />
          </Col>
        </Row>
      </Card>

      {/* TABLE CARD */}
      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }} bodyStyle={{ padding: isMobile ? 8 : 24 }}>
        <Table
          dataSource={filteredProducts}
          columns={columns}
          rowKey="id"
          loading={loading}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: 800 }}
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: false,
            showTotal: (total) => !isMobile && `Tổng cộng ${total} sản phẩm` 
          }}
        />
      </Card>

      {/* MODAL */}
      <Modal
        title={editing ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={600}
        centered
        fullScreen={isMobile} // Giả định bạn có config hoặc CSS cho fullscreen mobile
        style={isMobile ? { top: 0, margin: 0, maxWidth: '100vw' } : {}}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 10 }}>
          <Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true, message: 'Nhập tên sản phẩm!' }]}>
            <Input placeholder="Sting, Coca, Khăn lạnh..." size="large" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Danh mục" name="category_id" rules={[{ required: true }]}>
                <Select options={categories.map(c => ({ value: c.id, label: c.name }))} size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Trạng thái" name="status">
                <Select size="large" options={[{ value: "active", label: "Kinh doanh" }, { value: "inactive", label: "Ngừng bán" }]} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Giá nhập" name="cost_price">
                <InputNumber 
                  style={{ width: "100%" }} size="large"
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  addonAfter="đ"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Giá bán" name="price" rules={[{ required: true }]}>
                <InputNumber 
                  style={{ width: "100%" }} size="large"
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  addonAfter="đ"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Tồn kho" name="stock_quantity">
            <InputNumber style={{ width: "100%" }} size="large" min={0} />
          </Form.Item>

          <Form.Item label="Link ảnh" name="image">
            <Input placeholder="https://..." prefix={<SearchOutlined />} />
          </Form.Item>

          <Divider />
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setOpen(false)} size="large">Hủy</Button>
            <Button type="primary" htmlType="submit" loading={loading} size="large" style={{ backgroundColor: MAIN_COLOR, minWidth: 120 }}>
              Xác nhận
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
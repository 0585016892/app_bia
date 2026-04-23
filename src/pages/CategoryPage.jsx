import React, { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Input, Switch, message,
  Space, Popconfirm, Tag, Card, Typography, Tooltip, Grid, Divider
} from "antd";
import {
  EditOutlined, DeleteOutlined, PlusOutlined,
  ReloadOutlined, FolderOpenOutlined, AppstoreOutlined
} from "@ant-design/icons";
import {
  getCategories, createCategory, updateCategory, deleteCategory,
} from "../api/categoryApi";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const CategoryPage = () => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      message.error("Không tải được danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpen = (record = null) => {
    setEditing(record);
    setOpen(true);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
      form.setFieldsValue({ is_active: true });
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (editing) {
        await updateCategory(editing.id, values);
        message.success("Cập nhật thành công");
      } else {
        await createCategory(values);
        message.success("Thêm danh mục mới thành công");
      }
      setOpen(false);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || "Lỗi xử lý");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      message.success("Đã xóa danh mục");
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể xóa");
    }
  };

  const columns = [
    {
      title: "Tên danh mục",
      dataIndex: "name",
      key: "name",
      fixed: 'left',
      render: (text) => (
        <Space>
          <FolderOpenOutlined style={{ color: MAIN_COLOR }} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      hidden: isMobile, // Ẩn mô tả trên mobile cho gọn
      render: (text) => <Text type="secondary" style={{ fontSize: 13 }}>{text || "—"}</Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      width: 120,
      align: 'center',
      render: (active) => (
        <Tag color={active ? "success" : "default"} variant="flat" style={{ borderRadius: 4 }}>
          {active ? "Hoạt động" : "Tắt"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 100,
      align: "center",
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined style={{ color: "#1890ff" }} />}
            onClick={() => handleOpen(record)}
          />
          <Popconfirm
            title="Xóa danh mục này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ].filter(col => !col.hidden);

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card 
        bordered={false} 
        style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
        bodyStyle={{ padding: isMobile ? "16px" : "24px" }}
      >
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: 20 
        }}>
          <div>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <AppstoreOutlined style={{ color: MAIN_COLOR, marginRight: 8 }} />
              Quản lý Danh mục
            </Title>
            {!isMobile && <Text type="secondary">Phân loại dịch vụ và sản phẩm của HT Billiards</Text>}
          </div>
          
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData} />
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={() => handleOpen()}
              style={{ backgroundColor: MAIN_COLOR, height: 40, borderRadius: 8 }}
            >
              {isMobile ? "Thêm" : "Thêm danh mục"}
            </Button>
          </Space>
        </div>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={categories}
          loading={loading}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: isMobile ? 400 : undefined }}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
        />
      </Card>

      <Modal
        title={editing ? "Cập nhật danh mục" : "Tạo danh mục mới"}
        open={open}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
        confirmLoading={loading}
        okText="Xác nhận"
        cancelText="Hủy"
        centered
        width={450}
        style={isMobile ? { top: 20 } : {}}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 10 }}>
          <Form.Item
            name="name"
            label={<Text strong>Tên danh mục</Text>}
            rules={[{ required: true, message: "Vui lòng nhập tên danh mục" }]}
          >
            <Input placeholder="Ví dụ: Đồ uống, Thức ăn..." size="large" />
          </Form.Item>

          <Form.Item name="description" label={<Text strong>Mô tả</Text>}>
            <Input.TextArea 
              rows={3} 
              placeholder="Nhập mô tả ngắn gọn..." 
            />
          </Form.Item>

          <Form.Item
            name="is_active"
            label={<Text strong>Trạng thái kinh doanh</Text>}
            valuePropName="checked"
          >
            <Switch 
               checkedChildren="Bật" 
               unCheckedChildren="Tắt"
               style={{ backgroundColor: form.getFieldValue('is_active') ? MAIN_COLOR : undefined }} 
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryPage;
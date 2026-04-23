import React, { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Input, Select, Space, message, 
  Tag, Popconfirm, Card, Typography, Tooltip, Avatar, Badge, Row, Col, Grid, Divider
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, UnlockOutlined,
  SearchOutlined, UserOutlined, PhoneOutlined, MailOutlined,
  TeamOutlined, FilterOutlined, InfoCircleOutlined, CalendarOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  getStaffs, createStaff, updateStaff, deleteStaff, resetStaffPassword, getStaffDetail
} from "../api/staffApi";

const { Title, Text } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

function StaffPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      // Giả sử API hỗ trợ lọc role và status
      const res = await getStaffs({ 
        page, 
        limit: 10, 
        search, 
        role_id: roleFilter, 
        status: statusFilter 
      });
      setData(res.data.data);
      setTotal(res.data.total);
    } catch {
      message.error("Lỗi tải danh sách nhân viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [page, search, roleFilter, statusFilter]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (editing) {
        await updateStaff(editing.id, values);
        message.success("Cập nhật thông tin thành công");
      } else {
        await createStaff(values);
        message.success("Đã thêm nhân viên mới");
      }
      setOpen(false);
      loadData();
    } catch (err) {
      message.error(err?.response?.data?.message || "Vui lòng kiểm tra lại thông tin");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (id) => {
    try {
      setDetailLoading(true);
      const res = await getStaffDetail(id);
      setDetailData(res.data);
      setDetailOpen(true);
    } catch {
      message.error("Không thể tải chi tiết nhân viên");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleResetPassword = (id) => {
    Modal.confirm({
      title: 'Reset Mật Khẩu',
      icon: <UnlockOutlined style={{ color: '#faad14' }} />,
      content: 'Mật khẩu sẽ được đặt lại về mặc định (123456). Bạn có chắc chắn?',
      okText: 'Xác nhận',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await resetStaffPassword(id, { new_password: "123456" });
          message.success("Reset thành công: 123456");
        } catch {
          message.error("Lỗi khi reset mật khẩu");
        }
      }
    });
  };

  const columns = [
    {
      title: "Nhân viên",
      key: "staff",
      fixed: 'left',
      width: isMobile ? 180 : 250,
      render: (_, record) => (
        <Space size="middle">
          <Badge dot status={record.status === 'active' ? "success" : "default"} offset={[-5, 32]}>
            <Avatar 
              size={isMobile ? 36 : 42}
              icon={<UserOutlined />} 
              style={{ backgroundColor: record.status === 'active' ? MAIN_COLOR : '#bfbfbf' }} 
            />
          </Badge>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Text strong style={{ fontSize: 14 }}>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{record.email}</Text>
          </div>
        </Space>
      )
    },
    { 
      title: "Thông tin", 
      key: "info",
      hidden: isMobile,
      width: 150,
      render: (_, record) => (
        <div style={{ fontSize: 13 }}>
          <div><PhoneOutlined /> {record.phone}</div>
          <Tag color={record.role_name === 'admin' ? 'red' : 'blue'} style={{ marginTop: 4, borderRadius: 4 }}>
            {record.role_name?.toUpperCase()}
          </Tag>
        </div>
      )
    },
    { 
      title: "Trạng thái", 
      dataIndex: "status", 
      width: 120,
      align: 'center',
      render: (v) => (
        <Tag color={v === "active" ? "green" : "default"} variant="flat">
          {v === "active" ? "ĐANG LÀM" : "ĐÃ KHÓA"}
        </Tag>
      ) 
    },
    {
      title: "Hành động",
      align: 'center',
      fixed: 'right',
      width: 130,
      render: (_, record) => (
        <Space>
          <Tooltip title="Sửa">
            <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} onClick={(e) => {
              e.stopPropagation();
              setEditing(record);
              form.setFieldsValue(record);
              setOpen(true);
            }} />
          </Tooltip>
          <Tooltip title="Reset mật khẩu">
            <Button type="text" icon={<UnlockOutlined style={{ color: '#faad14' }} />} onClick={(e) => {
               e.stopPropagation();
               handleResetPassword(record.id);
            }} />
          </Tooltip>
          <Popconfirm title="Vô hiệu hóa tài khoản này?" onConfirm={() => deleteStaff(record.id).then(loadData)}>
            <Button type="text" danger icon={<DeleteOutlined />} onClick={e => e.stopPropagation()} />
          </Popconfirm>
        </Space>
      ),
    },
  ].filter(c => !c.hidden);

  return (
    <div style={{ padding: isMobile ? '12px' : '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <Card bordered={false} style={{ borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        {/* Header Section */}
        <Row justify="space-between" align="middle" gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={12}>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <TeamOutlined style={{ color: MAIN_COLOR, marginRight: 10 }} />
              Quản lý Nhân sự
            </Title>
            <Text type="secondary">Quản lý tài khoản, phân quyền và trạng thái làm việc</Text>
          </Col>
          <Col xs={24} md={12} style={{ textAlign: isMobile ? 'left' : 'right' }}>
            <Space wrap style={{ width: '100%', justifyContent: isMobile ? 'flex-start' : 'flex-end' }}>
              <Input
                placeholder="Tên, SĐT, Email..."
                prefix={<SearchOutlined />}
                style={{ width: isMobile ? '100%' : 220, borderRadius: 6 }}
                allowClear
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setEditing(null);
                  form.resetFields();
                  setOpen(true);
                }}
                style={{ backgroundColor: MAIN_COLOR, borderRadius: 6, height: 36 }}
              >
                Thêm nhân viên
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Filter Section */}
        <div style={{ marginBottom: 16, background: '#fafafa', padding: '12px', borderRadius: 8 }}>
          <Space wrap size="large">
            <Space>
              <FilterOutlined style={{ color: '#8c8c8c' }} />
              <Text type="secondary">Lọc theo:</Text>
            </Space>
            <Select 
              placeholder="Tất cả vai trò" 
              style={{ width: 140 }} 
              allowClear 
              onChange={setRoleFilter}
            >
              <Option value={1}>Quản trị (Admin)</Option>
              <Option value={3}>Thu ngân</Option>
              <Option value={4}>Nhân viên ca</Option>
            </Select>
            <Select 
              placeholder="Trạng thái" 
              style={{ width: 130 }} 
              allowClear 
              onChange={setStatusFilter}
            >
              <Option value="active">Đang hoạt động</Option>
              <Option value="inactive">Đang khóa</Option>
            </Select>
          </Space>
        </div>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: 700 }}
          onRow={(record) => ({
            onClick: () => handleViewDetail(record.id),
            style: { cursor: "pointer" }
          })}
          pagination={{
            total,
            current: page,
            pageSize: 10,
            onChange: (p) => setPage(p),
            showSizeChanger: false,
            hideOnSinglePage: true,
            position: ['bottomCenter']
          }}
        />
      </Card>

      {/* MODAL FORM: THÊM/SỬA */}
      <Modal
        open={open}
        title={<Title level={4} style={{ margin: 0 }}>{editing ? "Cập nhật nhân viên" : "Thêm nhân viên mới"}</Title>}
        onOk={handleSubmit}
        onCancel={() => setOpen(false)}
        confirmLoading={loading}
        okText="Lưu thông tin"
        cancelText="Bỏ qua"
        width={550}
        centered
      >
        <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="name" label={<Text strong>Họ và tên</Text>} rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="Ví dụ: Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="phone" label={<Text strong>Số điện thoại</Text>} rules={[{ required: true, pattern: /^[0-9]{10}$/, message: 'SĐT không hợp lệ' }]}>
                <Input prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />} placeholder="09xxxxxxxx" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="email" label={<Text strong>Email liên hệ</Text>} rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}>
                <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="email@vi du.com" />
              </Form.Item>
            </Col>
            
            {!editing && (
              <Col span={24}>
                <Form.Item name="password" label={<Text strong>Mật khẩu đăng nhập</Text>} rules={[{ required: true, min: 6, message: 'Tối thiểu 6 ký tự' }]}>
                  <Input.Password placeholder="Nhập mật khẩu khởi tạo" />
                </Form.Item>
              </Col>
            )}

            <Col xs={24} sm={12}>
              <Form.Item name="role_id" label={<Text strong>Quyền hạn</Text>} rules={[{ required: true }]}>
                <Select placeholder="Chọn vai trò">
                  <Option value={1}>Quản trị viên</Option>
                  <Option value={2}>Quản lý cơ sở</Option>
                  <Option value={3}>Thu ngân</Option>
                  <Option value={4}>Nhân viên phục vụ</Option>
                </Select>
              </Form.Item>
            </Col>
            
            {editing && (
              <Col xs={24} sm={12}>
                <Form.Item name="status" label={<Text strong>Trạng thái</Text>}>
                  <Select>
                    <Option value="active">Đang hoạt động</Option>
                    <Option value="inactive">Khóa tài khoản</Option>
                  </Select>
                </Form.Item>
              </Col>
            )}
          </Row>
        </Form>
      </Modal>

      {/* MODAL CHI TIẾT: PROFILE STYLE */}
      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={450}
        centered
        styles={{ body: { padding: 0 } }}
      >
        {detailLoading ? (
          <div style={{ textAlign: "center", padding: 50 }}>Đang tải thông tin...</div>
        ) : detailData && (
          <div>
            <div style={{ 
              background: `linear-gradient(135deg, ${MAIN_COLOR} 0%, #52c41a 100%)`, 
              height: 100, 
              borderTopLeftRadius: 8, 
              borderTopRightRadius: 8 
            }} />
            <div style={{ textAlign: "center", marginTop: -50, padding: '0 24px 24px' }}>
              <Avatar
                size={100}
                icon={<UserOutlined />}
                style={{
                  backgroundColor: detailData.status === "active" ? "#fff" : "#f5f5f5",
                  color: detailData.status === "active" ? MAIN_COLOR : "#ccc",
                  border: '4px solid #fff',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                }}
              />
              <Title level={3} style={{ marginTop: 12, marginBottom: 4 }}>{detailData.name}</Title>
              <Tag color={detailData.status === "active" ? "green" : "red"} style={{ borderRadius: 10, padding: '0 12px' }}>
                {detailData.status === "active" ? "ĐANG LÀM VIỆC" : "TÀI KHOẢN KHÓA"}
              </Tag>
              
              <Divider style={{ margin: '20px 0' }} />
              
              <Row gutter={[16, 16]} style={{ textAlign: 'left' }}>
                <Col span={24}>
                  <Space><MailOutlined style={{ color: MAIN_COLOR }} /> <Text type="secondary">Email:</Text> <Text strong>{detailData.email}</Text></Space>
                </Col>
                <Col span={24}>
                  <Space><PhoneOutlined style={{ color: MAIN_COLOR }} /> <Text type="secondary">SĐT:</Text> <Text strong>{detailData.phone}</Text></Space>
                </Col>
                <Col span={24}>
                  <Space><TeamOutlined style={{ color: MAIN_COLOR }} /> <Text type="secondary">Vai trò:</Text> <Tag color="blue">{detailData.role_name}</Tag></Space>
                </Col>
                <Col span={24}>
                  <Space><CalendarOutlined style={{ color: MAIN_COLOR }} /> <Text type="secondary">Ngày gia nhập:</Text> <Text strong>{dayjs(detailData.created_at).format("DD/MM/YYYY")}</Text></Space>
                </Col>
              </Row>
              
              <Button block size="large" style={{ marginTop: 30, borderRadius: 8 }} onClick={() => setDetailOpen(false)}>
                Đóng cửa sổ
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        .ant-table-row { transition: all 0.3s; }
        .ant-table-row:hover { background-color: #f6ffed !important; }
        .ant-btn-primary { box-shadow: 0 2px 4px rgba(35, 120, 4, 0.2); }
      `}</style>
    </div>
  );
}

export default StaffPage;
import React, { useEffect, useState } from "react";
import {
  Card,
  Avatar,
  Typography,
  Form,
  Input,
  Button,
  message,
  Row,
  Col,
  Divider
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  SaveOutlined,
  LogoutOutlined
} from "@ant-design/icons";

import {
  getMe,
  updateMe,
  changePassword
} from "../api/authApi";
const { Title, Text } = Typography;

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form] = Form.useForm();
  const [passForm] = Form.useForm();

  // ================= LOAD PROFILE =================
const loadProfile = async () => {
  try {
    const res = await getMe();
    console.log(res);
    
    setUser(res);
    form.setFieldsValue(res);
  } catch {
    message.error("Không load được user");
  }
};
console.log(user);

  useEffect(() => {
    loadProfile();
  }, []);

  // ================= UPDATE INFO =================
const handleUpdate = async (values) => {
  try {
    setLoading(true);

    await updateMe(values);

    message.success("Cập nhật thành công");
    loadProfile();

  } catch (err) {
    message.error(err.response?.data?.message);
  } finally {
    setLoading(false);
  }
};

  // ================= CHANGE PASSWORD =================
const handleChangePassword = async (values) => {
  try {
    setLoading(true);

    await changePassword({
      oldPassword: values.oldPassword,
      newPassword: values.newPassword,
    });

    message.success("Đổi mật khẩu thành công");
    passForm.resetFields();

  } catch (err) {
    console.log("ERROR RESPONSE:", err.response?.data);
  message.error(err.response?.data?.message);
  } finally {
    setLoading(false);
  }
};
  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem("token");
    message.success("Đã đăng xuất");
    window.location.href = "/login";
  };

  return (
    <div style={{ padding: 24, background: "#f5f5f5", minHeight: "100vh" }}>
      
      {/* HEADER */}
      <Card style={{ borderRadius: 12, marginBottom: 20 }}>
        <Row align="middle" gutter={16}>
          <Col>
            <Avatar size={64} icon={<UserOutlined />} />
          </Col>
          <Col flex="auto">
            <Title level={4} style={{ margin: 0 }}>
              {user?.name || "User"}
            </Title>
            <Text type="secondary">{user?.email}</Text>
          </Col>
          <Col>
            <Button danger icon={<LogoutOutlined />} onClick={handleLogout}>
              Đăng xuất
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        
        {/* ================= INFO ================= */}
        <Col xs={24} md={12}>
          <Card title="Thông tin cá nhân" style={{ borderRadius: 12 }}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdate}
            >
              <Form.Item
                label="Họ tên"
                name="name"
                rules={[{ required: true }]}
              >
                <Input prefix={<UserOutlined />} />
              </Form.Item>

              <Form.Item
                label="Email"
                name="email"
              >
                <Input disabled />
              </Form.Item>

              <Form.Item
                label="Số điện thoại"
                name="phone"
              >
                <Input />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={loading}
                block
              >
                Cập nhật
              </Button>
            </Form>
          </Card>
        </Col>

        {/* ================= PASSWORD ================= */}
        <Col xs={24} md={12}>
          <Card title="Đổi mật khẩu" style={{ borderRadius: 12 }}>
            <Form
              form={passForm}
              layout="vertical"
              onFinish={handleChangePassword}
            >
              <Form.Item
                label="Mật khẩu cũ"
                name="oldPassword"
                rules={[{ required: true }]}
              >
                <Input.Password prefix={<LockOutlined />} />
              </Form.Item>

              <Form.Item
                label="Mật khẩu mới"
                name="newPassword"
                rules={[{ required: true, min: 6 }]}
              >
                <Input.Password />
              </Form.Item>

              <Form.Item
                label="Xác nhận mật khẩu"
                name="confirmPassword"
                dependencies={["newPassword"]}
                rules={[
                  { required: true },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("newPassword") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject("Mật khẩu không khớp");
                    },
                  }),
                ]}
              >
                <Input.Password />
              </Form.Item>

              <Button
                type="primary"
                danger
                htmlType="submit"
                icon={<LockOutlined />}
                loading={loading}
                block
              >
                Đổi mật khẩu
              </Button>
            </Form>
          </Card>
        </Col>

      </Row>
    </div>
  );
}
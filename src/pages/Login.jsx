import { Card, Input, Button, message, Typography, Space, Layout, ConfigProvider } from "antd";
import { useState } from "react";
import { loginApi } from "../api/authApi";
import { useUser } from "../context/UserContext";
import { UserOutlined, LockOutlined, TrophyOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const handleLogin = async () => {
    if (!email || !password) return message.warning("Vui lòng nhập đầy đủ thông tin");
    
    try {
      setLoading(true);
      const data = await loginApi(email, password);
      login(data);
      message.success("Hệ thống đã sẵn sàng!");
      window.location.href = data.user.role === "admin" ? "/dashboard" : "/tables";
    } catch (err) {
      message.error(err?.response?.data?.message || "Sai thông tin đăng nhập");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#237804", // Xanh lá đậm cho chuyên nghiệp
          borderRadius: 8,
        },
      }}
    >
      {/* Khử margin body bằng cách set trực tiếp style cho Layout */}
      <Layout style={{ 
        minHeight: "100vh", 
        background: "#f0f2f5", // Nền xám nhạt cực nhẹ
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center",
        margin: 0 
      }}>
        <div style={{ width: "100%", maxWidth: 400, padding: "0 20px" }}>
          
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ 
              width: 64, height: 64, 
              background: "#fff", 
              borderRadius: "16px", 
              display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            }}>
              <TrophyOutlined style={{ fontSize: 32, color: "#237804" }} />
            </div>
            <Title level={2} style={{ margin: 0, color: "#1a1a1a", letterSpacing: "-0.5px" }}>HT BILLIARD</Title>
            <Text type="secondary">Phần mềm quản lý bàn chuyên nghiệp</Text>
          </div>

          <Card 
            bordered={false} 
            style={{ 
              borderRadius: 16, 
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)" 
            }}
          >
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              <div style={{ marginBottom: 8 }}>
                <Text strong style={{ color: "#434343" }}>Tài khoản</Text>
                <Input 
                  size="large"
                  placeholder="Nhập email hoặc tên đăng nhập" 
                  prefix={<UserOutlined style={{ color: "#bfbfbf" }} />} 
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              </div>

              <div style={{ marginBottom: 8 }}>
                <Text strong style={{ color: "#434343" }}>Mật khẩu</Text>
                <Input.Password 
                  size="large"
                  placeholder="••••••••" 
                  prefix={<LockOutlined style={{ color: "#bfbfbf" }} />} 
                  onChange={(e) => setPassword(e.target.value)}
                  onPressEnter={handleLogin}
                  style={{ marginTop: 8 }}
                />
              </div>

              <Button 
                type="primary" 
                size="large" 
                block 
                loading={loading} 
                onClick={handleLogin}
                style={{ 
                  height: 48, 
                  fontSize: 16, 
                  fontWeight: 600,
                  marginTop: 8,
                  boxShadow: "0 4px 10px rgba(35, 120, 4, 0.2)"
                }}
              >
                ĐĂNG NHẬP
              </Button>
            </Space>
          </Card>

          <div style={{ textAlign: "center", marginTop: 40 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              © 2026 HT Billiard Management System
            </Text>
          </div>
        </div>
      </Layout>
    </ConfigProvider>
  );
}
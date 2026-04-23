import React, { useState, useEffect, useMemo } from "react";
import { Layout, Menu, Button, Typography, Avatar, Space, Dropdown, Drawer, Grid, Tag } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { 
  MenuUnfoldOutlined, MenuFoldOutlined, LogoutOutlined, 
  UserOutlined, LockOutlined, TrophyOutlined, BellOutlined 
} from "@ant-design/icons";
import { menuItems } from "../configs/menuConfig";
const { Sider, Content, Header } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export default function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const screens = useBreakpoint();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();
  const MAIN_COLOR = "#237804";

  // Logic lọc Menu theo quyền
  const authorizedMenu = useMemo(() => {
    return menuItems.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(user?.role);
    }).map(item => {
      if (item.children) {
        return {
          ...item,
          children: item.children.filter(child => !child.roles || child.roles.includes(user?.role))
        };
      }
      return item;
    });
  }, [user]);

  useEffect(() => {
    if (!user && !localStorage.getItem("accessToken")) {
      navigate("/login");
    }
  }, [user, navigate]);

  const renderMenu = (
    <Menu
      mode="inline"
      selectedKeys={[location.pathname]}
      defaultOpenKeys={['grp-stock', 'grp-human']}
      style={{ borderRight: 0, padding: '8px 0' }}
      items={authorizedMenu}
      className="custom-sidebar-menu"
      onClick={({ key }) => {
        navigate(key);
        setMobileVisible(false);
      }}
    />
  );

  const Logo = ({ showText }) => (
    <div style={{ 
      height: 64, 
      display: "flex", 
      alignItems: "center", 
      padding: "0 20px", 
      background: "#fff",
      borderBottom: "1px solid #f0f0f0" 
    }}>
      <div style={{ 
        width: 32, height: 32, background: MAIN_COLOR, 
        borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' 
      }}>
        <TrophyOutlined style={{ fontSize: 18, color: "#fff" }} />
      </div>
      {showText && (
        <Title level={5} style={{ margin: "0 0 0 12px", color: MAIN_COLOR, letterSpacing: 1, fontWeight: 700 }}>
          HT BILLIARD
        </Title>
      )}
    </div>
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      {/* SIDEBAR DESKTOP */}
      {screens.md && (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          theme="light"
          width={240}
          style={{
            boxShadow: "2px 0 8px 0 rgba(29,35,41,.05)",
            zIndex: 100,
            position: "fixed",
            height: "100vh",
            left: 0,
          }}
        >
          <Logo showText={!collapsed} />
          <div style={{ height: "calc(100vh - 64px)", overflowY: "auto", overflowX: "hidden" }}>
            {renderMenu}
          </div>
        </Sider>
      )}

      {/* DRAWER MOBILE */}
      <Drawer
        placement="left"
        onClose={() => setMobileVisible(false)}
        open={mobileVisible}
        styles={{ body: { padding: 0 } }}
        width={260}
        closable={false}
      >
        <Logo showText={true} />
        {renderMenu}
      </Drawer>

      <Layout style={{ 
        marginLeft: screens.md ? (collapsed ? 80 : 240) : 0, 
        transition: "all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1)",
        minHeight: "100vh" 
      }}>
        {/* HEADER ĐÃ LÀM LẠI */}
        <Header style={{ 
          padding: screens.md ? "0 24px" : "0 16px", 
          background: "rgba(255, 255, 255, 0.9)", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          position: "sticky",
          top: 0,
          zIndex: 99,
          backdropFilter: "blur(8px)"
        }}>
          <Space size={16}>
            <Button
              type="text"
              icon={screens.md ? (collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />) : <MenuUnfoldOutlined />}
              onClick={() => screens.md ? setCollapsed(!collapsed) : setMobileVisible(true)}
              style={{ 
                fontSize: "18px", width: 40, height: 40, 
                backgroundColor: "#f6ffed", color: MAIN_COLOR,
                borderRadius: 8
              }}
            />
            {!screens.md && <Text strong style={{ color: MAIN_COLOR }}>HT BILLIARD</Text>}
          </Space>

          <Space size={screens.md ? 24 : 12}>
            <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: '#8c8c8c' }} />} />
            
            <Dropdown
  placement="bottomRight"
  menu={{
    items: [
      {
        key: "profile",
        label: "Hồ sơ cá nhân",
        icon: <UserOutlined />,
        onClick: () => navigate("/profile"),
      },
      {
        key: "password",
        label: "Đổi mật khẩu",
        icon: <LockOutlined />,
        onClick: () => navigate("/profile?tab=password"),
      },
      {
        type: "divider",
      },
      {
        key: "logout",
        label: "Đăng xuất",
        icon: <LogoutOutlined />,
        danger: true,
        onClick: logout,
      },
    ],
  }}
>
              <Space style={{ cursor: "pointer", padding: '4px 8px', borderRadius: 8 }} className="header-user-dropdown">
                {screens.md && (
                  <div style={{ textAlign: "right", lineHeight: 1.2 }}>
                    <Text strong style={{ display: "block", fontSize: 13 }}>{user?.fullName || "Admin"}</Text>
                    <Tag color={user?.role === 'admin' ? 'red' : 'blue'} style={{ margin: 0, fontSize: 10, borderRadius: 4 }}>
                      {user?.role === 'admin' ? 'QUẢN TRỊ' : 'NHÂN VIÊN'}
                    </Tag>
                  </div>
                )}
                <Avatar 
                  style={{ 
                    backgroundColor: MAIN_COLOR, 
                    boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${MAIN_COLOR}20` 
                  }} 
                  src={user?.avatarUrl} 
                  icon={<UserOutlined />} 
                />
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* CONTENT TỐI ƯU KHOẢNG CÁCH */}
        <Content style={{ 
          margin: screens.md ? "24px" : "12px", 
          padding: 0,
          transition: "all 0.2s" 
        }}>
          <div style={{ 
            padding: screens.md ? 24 : 16, 
            background: "#fff", 
            borderRadius: 12, 
            minHeight: "calc(100vh - 112px)",
            boxShadow: "0 2px 10px rgba(0,0,0,0.02)"
          }}>
            {children}
          </div>
        </Content>
      </Layout>

      {/* Global Style để tùy chỉnh Menu Ant Design */}
      <style>{`
        .custom-sidebar-menu .ant-menu-item-selected {
          background-color: #f6ffed !important;
          color: ${MAIN_COLOR} !important;
        }
        .custom-sidebar-menu .ant-menu-item-selected::after {
          border-right: 3px solid ${MAIN_COLOR} !important;
        }
        .header-user-dropdown:hover {
          background: #f5f5f5;
        }
        .ant-menu-inline .ant-menu-item {
          height: 45px;
          line-height: 45px;
          margin-bottom: 4px;
        }
      `}</style>
    </Layout>
  );
}
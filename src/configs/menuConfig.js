// src/configs/menuConfig.js
import {
  DashboardOutlined, TableOutlined, ShoppingCartOutlined,
  AppstoreOutlined, UserOutlined, HistoryOutlined,
  BarChartOutlined, TrophyOutlined
} from "@ant-design/icons";

export const menuItems = [
  { key: "/dashboard", icon: <DashboardOutlined />, label: "Tổng quan", roles: ["admin", "staff"] },
  { key: "/tables", icon: <TableOutlined />, label: "Quản lý bàn", roles: ["admin", "staff"] },
  { key: "/hoa-don", icon: <ShoppingCartOutlined />, label: "Hóa đơn", roles: ["admin", "staff"] },
  
  // Nhóm danh mục
  { type: 'divider' },
  { 
    label: "Kho hàng", 
    key: "grp-stock", 
    icon: <AppstoreOutlined />,
    children: [
      { key: "/products", label: "Sản phẩm" },
      { key: "/categories", label: "Danh mục" },
    ],
    roles: ["admin"]
  },

  // Nhóm nhân sự
  { 
    label: "Nhân sự", 
    key: "grp-human", 
    icon: <UserOutlined />,
    children: [
      { key: "/staff", label: "Nhân viên" },
      { key: "/shifts", label: "Ca làm việc" },
    ],
    roles: ["admin"]
  },
  
  { key: "/reports", icon: <BarChartOutlined />, label: "Báo cáo", roles: ["admin"] },
  { key: "/log", icon: <BarChartOutlined />, label: "Log hệ thống", roles: ["admin"] },
];
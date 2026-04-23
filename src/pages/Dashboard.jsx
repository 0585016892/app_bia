import { Card, Row, Col, Statistic, Skeleton } from "antd";
import { useEffect, useState } from "react";
import { 
  DollarCircleOutlined, 
  ShoppingCartOutlined, 
  CoffeeOutlined, 
  TeamOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from "@ant-design/icons";
import { getDashboardToday } from "../api/dashboardApi";

export default function Dashboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getDashboardToday();
        console.log("DASHBOARD API RESPONSE:", res);
        setData({
          ordersPercent: res.orders_percent || 0,
          revenuePercent: res.revenue_percent || 0,
          revenue: res.revenue_today || 0,
          orders: res.orders_today || 0,
          tables: res.tables_occupied || 0,
          staff: res.staff_working || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);
console.log("DATA DASHBOARD :",data);

  // Hàm helper để render card cho nhanh và đồng nhất
  const StatCard = ({
  title,
  value,
  icon,
  color,
  suffix = "",
  valuePercent = 0,
  loading = false,
}) => {
  const isIncrease = valuePercent >= 0;

  return (
    <Card
      hoverable
      bordered={false}
      style={{
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
      }}
    >
      <Skeleton loading={loading} active paragraph={{ rows: 1 }}>
        <Statistic
          title={
            <span
              style={{
                fontWeight: 500,
                fontSize: "14px",
                color: "#8c8c8c",
              }}
            >
              {title}
            </span>
          }
          value={value}
          precision={0}
          valueStyle={{
            color: color,
            fontWeight: "700",
            fontSize: "24px",
          }}
          prefix={icon}
          suffix={suffix}
        />

        {/* So sánh hôm qua */}
        {valuePercent !== null && (
          <div
            style={{
              marginTop: "8px",
              fontSize: "12px",
              fontWeight: 500,
              color: isIncrease ? "#52c41a" : "#ff4d4f",
            }}
          >
            {isIncrease ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
            {" "}
            {Math.abs(valuePercent)}%
            <span style={{ color: "#999", marginLeft: 4 }}>
              so với hôm qua
            </span>
          </div>
        )}
      </Skeleton>
    </Card>
  );
};

  return (
    <div style={{ padding: "2px" }}>
      <h2 style={{ marginBottom: "24px", fontWeight: 700 }}>Tổng quan hôm nay</h2>
      
      <Row gutter={[20, 20]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard 
            title="Doanh thu hôm nay" 
            value={data.revenue} 
            icon={<DollarCircleOutlined style={{ marginRight: 8 }} />} 
            color="#1890ff"
            suffix="đ"
            valuePercent={data.revenuePercent}
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard 
            title="Đơn hàng mới" 
            value={data.orders} 
            icon={<ShoppingCartOutlined style={{ marginRight: 8 }} />} 
            color="#722ed1"
            valuePercent={data.ordersPercent}

          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard 
            title="Bàn đang hoạt động" 
            value={data.tables} 
            icon={<CoffeeOutlined style={{ marginRight: 8 }} />} 
            color="#faad14"
            suffix="/ 20" 
          />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <StatCard 
            title="Nhân viên trực" 
            value={data.staff} 
            icon={<TeamOutlined style={{ marginRight: 8 }} />} 
            color="#13c2c2"
          />
        </Col>
      </Row>

      {/* Sau này bạn có thể thêm Chart (biểu đồ) hoặc Table danh sách bàn ở dưới đây */}
    </div>
  );
}
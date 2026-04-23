import React, { useEffect, useState } from "react";
import {
  Card, Tabs, Table, Tag, Typography, Button, Space, 
  message, Divider, Input, Select, Row, Col, Modal, Grid, Tooltip
} from "antd";
import {
  ReloadOutlined, BugOutlined, LoginOutlined, 
  DatabaseOutlined, SearchOutlined, EyeOutlined,
  FilterOutlined, DeleteOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  getSystemLogs,
  getErrorLogs,
  getLoginLogs
} from "../api/logApi";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

export default function SystemLogs() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [activeTab, setActiveTab] = useState("system");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedLog, setSelectedLog] = useState(null);

  const loadLogs = async (type) => {
    setLoading(true);
    try {
      let res;
      if (type === "system") res = await getSystemLogs();
      if (type === "error") res = await getErrorLogs();
      if (type === "login") res = await getLoginLogs();
      
      // Đảm bảo data luôn là mảng
      setData(Array.isArray(res) ? res : (res?.data || []));
    } catch (err) {
      message.error("Lỗi tải log hệ thống");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(activeTab);
  }, [activeTab]);

  const renderLevelTag = (level) => {
    const map = {
      info: { color: "blue", label: "INFO" },
      warning: { color: "orange", label: "WARN" },
      error: { color: "red", label: "ERROR" },
      success: { color: "green", label: "SUCCESS" }
    };
    const config = map[level?.toLowerCase()] || { color: "default", label: level };
    return <Tag color={config.color} style={{ borderRadius: 4 }}>{config.label}</Tag>;
  };

  // Logic lọc dữ liệu tại chỗ
  const filteredData = data.filter(item => {
    const matchesSearch = Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchText.toLowerCase())
    );
    const matchesLevel = levelFilter === "all" || item.action?.toLowerCase() === levelFilter || item.level?.toLowerCase() === levelFilter;
    return matchesSearch && matchesLevel;
  });

  const columnsMap = {
    system: [
      { 
        title: "Người dùng", 
        dataIndex: "user_id", 
        width: 120,
        render: (v, record) => (
          <Space>
            <Avatar size="small" style={{ backgroundColor: v === 1 ? MAIN_COLOR : '#8c8c8c' }}>
              {v === 1 ? "A" : "S"}
            </Avatar>
            <Text strong>{v === 1 ? "Admin" : (record.user_name || "System")}</Text>
          </Space>
        )
      },
      { title: "Module", dataIndex: "module", width: 120 },
      { title: "Thao tác", dataIndex: "action", width: 160, render: v => renderLevelTag(v) },
      { title: "Nội dung", dataIndex: "description", ellipsis: true },
      { title: "Thời gian", dataIndex: "created_at", width: 160, render: t => dayjs(t).format("HH:mm DD/MM/YYYY") }
    ],
    error: [
      { title: "Module", dataIndex: "module", width: 120, render: v => <Tag color="red">{v}</Tag> },
      { title: "Lỗi", dataIndex: "message", ellipsis: true, render: v => <Text type="danger">{v}</Text> },
      { 
        title: "Thời gian", 
        dataIndex: "created_at", 
        width: 160, 
        render: t => dayjs(t).format("HH:mm:ss DD/MM") 
      },
      {
        title: "Xem",
        key: "view",
        width: 60,
        align: "center",
        render: (_, record) => (
          <Button type="text" icon={<EyeOutlined />} onClick={() => setSelectedLog(record)} />
        )
      }
    ],
    login: [
      { title: "Nhân viên", dataIndex: "name", render: t => <Text strong>{t}</Text> },
      { title: "Địa chỉ IP", dataIndex: "ip_address", render: v => <Text code>{v}</Text> },
      { title: "Thiết bị", dataIndex: "user_agent", ellipsis: true, hidden: isMobile },
      { title: "Thời gian", dataIndex: "created_at", render: t => dayjs(t).format("HH:mm:ss DD/MM/YYYY") }
    ]
  };

  return (
    <div style={{ padding: isMobile ? "12px" : "24px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card 
        bordered={false} 
        style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={12}>
            <Title level={isMobile ? 4 : 3} style={{ margin: 0 }}>
              <DatabaseOutlined style={{ color: MAIN_COLOR, marginRight: 10 }} />
              Nhật ký hệ thống
            </Title>
            <Text type="secondary">Theo dõi hoạt động, lỗi và lịch sử đăng nhập</Text>
          </Col>
          <Col xs={24} md={12} style={{ textAlign: isMobile ? 'left' : 'right' }}>
            <Space style={{ width: '100%', justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
              <Input
                placeholder="Tìm từ khóa..."
                prefix={<SearchOutlined />}
                style={{ width: isMobile ? '60%' : 220, borderRadius: 6 }}
                onChange={e => setSearchText(e.target.value)}
                allowClear
              />
              <Button 
                icon={<ReloadOutlined />} 
                onClick={() => loadLogs(activeTab)}
                loading={loading}
              >
                {!isMobile && "Làm mới"}
              </Button>
            </Space>
          </Col>
        </Row>

        <div style={{ marginBottom: 16 }}>
          <Space wrap>
            <Text type="secondary"><FilterOutlined /> Lọc nhanh:</Text>
            <Select 
              defaultValue="all" 
              style={{ width: 130 }} 
              onChange={setLevelFilter}
              variant="filled"
            >
              <Option value="all">Tất cả mức độ</Option>
              <Option value="info">Thông tin</Option>
              <Option value="warning">Cảnh báo</Option>
              <Option value="error">Lỗi hệ thống</Option>
            </Select>
          </Space>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          type="line"
          items={[
            { key: "system", label: <Space><DatabaseOutlined /> Hệ thống</Space> },
            { key: "error", label: <Space><BugOutlined /> Lỗi API</Space> },
            { key: "login", label: <Space><LoginOutlined /> Đăng nhập</Space> }
          ]}
        />

        <Table
          dataSource={filteredData}
          rowKey={(record, index) => record.id || index}
          columns={columnsMap[activeTab].filter(c => !c.hidden)}
          loading={loading}
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: false,
            size: isMobile ? "small" : "default"
          }}
          scroll={{ x: 800 }}
          size={isMobile ? "small" : "middle"}
          onRow={(record) => ({
            onClick: () => activeTab === 'error' && setSelectedLog(record),
            style: { cursor: activeTab === 'error' ? 'pointer' : 'default' }
          })}
        />
      </Card>

      {/* MODAL XEM CHI TIẾT LOG LỖI */}
      <Modal
        title={<Space><BugOutlined color="red" /> Chi tiết lỗi hệ thống</Space>}
        open={!!selectedLog}
        onCancel={() => setSelectedLog(null)}
        footer={[<Button key="close" onClick={() => setSelectedLog(null)}>Đóng</Button>]}
        width={700}
        centered
      >
        {selectedLog && (
          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Module: </Text><Tag color="red">{selectedLog.module}</Tag>
              <Text type="secondary" style={{ marginLeft: 16 }}>Thời gian: </Text><Text>{dayjs(selectedLog.created_at).format("DD/MM/YYYY HH:mm:ss")}</Text>
            </div>
            <Paragraph strong copyable>
              {selectedLog.message || selectedLog.description}
            </Paragraph>
            <Divider plain>Stack Trace / Data</Divider>
            <pre style={{ 
              background: '#001529', 
              color: '#fff', 
              padding: 16, 
              borderRadius: 8, 
              fontSize: 12,
              overflowX: 'auto',
              whiteSpace: 'pre-wrap'
            }}>
              {selectedLog.stack || JSON.stringify(selectedLog, null, 2)}
            </pre>
          </div>
        )}
      </Modal>

      <style>{`
        .ant-tabs-nav::before { border-bottom: none !important; }
        .ant-tabs-tab-active .ant-tabs-tab-btn { color: ${MAIN_COLOR} !important; }
        .ant-tabs-ink-bar { background: ${MAIN_COLOR} !important; }
        .ant-table-row:hover { background-color: #f6ffed !important; }
      `}</style>
    </div>
  );
}

// Giả lập component Avatar nếu chưa import
const Avatar = ({ children, style, size }) => (
  <div style={{ 
    width: size === 'small' ? 24 : 32, 
    height: size === 'small' ? 24 : 32, 
    borderRadius: '50%', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    color: '#fff', 
    fontSize: 12,
    ...style 
  }}>
    {children}
  </div>
);
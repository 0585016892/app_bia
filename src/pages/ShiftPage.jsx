import React, { useEffect, useState } from "react";
import {
  Card, Button, InputNumber, message, Typography, Space, Table,
  Tag, Row, Col, Statistic, DatePicker, Select, Grid, Badge, Empty, Divider, Modal, Form, Input, Avatar
} from "antd";
import {
  HistoryOutlined, PlayCircleOutlined, StopOutlined,
  WalletOutlined, UserOutlined, ReloadOutlined, 
  ArrowRightOutlined, RiseOutlined, PlusOutlined,
  SwapOutlined, CalculatorOutlined, WarningOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  openShift,
  closeShift,
  getCurrentShift,
  getShiftHistory,
  getShiftDetail,
  addStaffToShift,
  getShiftStaff
} from "../api/shiftApi";
import { getStaffs } from "../api/staffApi";

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

const formatMoney = (v) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(v || 0);

export default function ShiftPage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const MAIN_COLOR = "#237804";

  const [openStaffModal, setOpenStaffModal] = useState(false);
  const [staffForm] = Form.useForm();
  const [shift, setShift] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openingCash, setOpeningCash] = useState(0);
  const [closingCash, setClosingCash] = useState(0);
  const [dateRange, setDateRange] = useState(null);
  const [shiftDetail, setShiftDetail] = useState(null);
  const [staffList, setStaffList] = useState([]);

  // Tính toán tiền trong két dự kiến
  const expectedCash = (shift?.opening_balance || 0) + (shift?.total_sales || 0);
  const diffCash = closingCash - expectedCash;

  const loadShiftDetail = async (shiftId) => {
    try {
      const res = await getShiftDetail(shiftId);
      setShiftDetail(prev => ({ ...prev, ...res.data }));
    } catch { message.error("Lỗi tải chi tiết ca"); }
  };

  const loadShiftStaff = async (shiftId) => {
    try {
      const res = await getShiftStaff(shiftId);
      setShiftDetail(prev => ({ ...prev, staff: res.data || [] }));
    } catch { message.error("Lỗi tải nhân viên ca"); }
  };

  const loadStaffList = async () => {
    try {
      const res = await getStaffs();
      setStaffList(res.data.data);
    } catch { message.error("Lỗi tải danh sách nhân viên"); }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [currRes, histRes] = await Promise.all([getCurrentShift(), getShiftHistory()]);
      const current = currRes.data || null;
      setShift(current);
      setHistory(histRes.data || []);
      if (current?.id) {
        await Promise.all([loadShiftDetail(current.id), loadShiftStaff(current.id)]);
      } else {
        setShiftDetail(null);
      }
    } catch { message.error("Lỗi đồng bộ dữ liệu"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []);

  const handleOpen = async () => {
    setLoading(true);
    try {
      await openShift({ opening_cash: openingCash });
      message.success("Mở ca thành công");
      setOpeningCash(0);
      loadAll();
    } catch (err) { message.error("Không thể mở ca"); }
    finally { setLoading(false); }
  };

  const handleClose = async () => {
    setLoading(true);
    try {
      await closeShift({ closing_cash: closingCash });
      message.success("Đóng ca và quyết toán thành công");
      setShift(null);
      setClosingCash(0);
      loadAll();
    } catch (err) { message.error("Lỗi khi chốt ca"); }
    finally { setLoading(false); }
  };

  const handleAddStaff = async () => {
    try {
      const values = await staffForm.validateFields();
      await addStaffToShift(shift.id, values);
      message.success("Đã thêm nhân viên vào ca");
      setOpenStaffModal(false);
      staffForm.resetFields();
      loadShiftStaff(shift.id);
    } catch (err) { message.error("Lỗi thêm nhân viên"); }
  };
console.log(history);

  return (
    <div style={{ padding: isMobile ? 12 : 24, background: "#f5f5f5", minHeight: "100vh" }}>
      {/* HEADER */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
        <Col>
          <Title level={isMobile ? 4 : 2} style={{ margin: 0 }}>
            <WalletOutlined style={{ color: MAIN_COLOR, marginRight: 12 }} />
            Điều hành Ca & Dòng tiền
          </Title>
        </Col>
        <Col>
          <Space>
            {shift && (
              <Button icon={<PlusOutlined />} onClick={() => { setOpenStaffModal(true); loadStaffList(); }}>
                Thêm nhân viên
              </Button>
            )}
            <Button icon={<ReloadOutlined />} onClick={loadAll} loading={loading} />
          </Space>
        </Col>
      </Row>

      {/* KHU VỰC CA HIỆN TẠI */}
      <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(0,0,0,0.05)", marginBottom: 24 }}>
        {shift ? (
          <Row gutter={[32, 24]}>
            <Col xs={24} md={14}>
              <Badge.Ribbon text="ĐANG HOẠT ĐỘNG" color="green">
                <div style={{ padding: isMobile ? 0 : 10 }}>
                  <Text type="secondary">Nhân viên trực ca:</Text>
                  <div style={{ marginTop: 8, marginBottom: 16 }}>
                    <Space wrap>
                      <Tag color={MAIN_COLOR} style={{ padding: '4px 10px', borderRadius: 4 }}>
                        <UserOutlined /> {shift.staff_name} (Chủ ca)
                      </Tag>
                      {shiftDetail?.staff?.map(s => (
                        <Tag key={s.id} color="blue" style={{ padding: '4px 10px', borderRadius: 4 }}>
                          {s.name} ({s.role === 'cashier' ? 'Thu ngân' : 'Phục vụ'})
                        </Tag>
                      ))}
                    </Space>
                  </div>

                  <Row gutter={[16, 16]}>
                    <Col span={12}><Statistic title="Bắt đầu" value={dayjs(shift.started_at).format("HH:mm - DD/MM")} valueStyle={{ fontSize: 16 }} /></Col>
                    <Col span={12}><Statistic title="Vốn đầu ca" value={shift.opening_balance} formatter={formatMoney} valueStyle={{ fontSize: 16 }} /></Col>
                    <Col xs={24} md={12}>
                      <Card size="small" style={{ background: '#f6ffed', border: '1px solid #b7eb8f' }}>
                        <Statistic title="Doanh thu hệ thống" value={shift.total_sales} formatter={formatMoney} valueStyle={{ color: MAIN_COLOR, fontWeight: 700 }} prefix={<RiseOutlined />} />
                      </Card>
                    </Col>
                    <Col xs={24} md={12}>
                      <Card size="small" style={{ background: '#e6f7ff', border: '1px solid #91d5ff' }}>
                        <Statistic title="Tiền trong két (Dự kiến)" value={expectedCash} formatter={formatMoney} valueStyle={{ color: '#1890ff', fontWeight: 700 }} prefix={<CalculatorOutlined />} />
                      </Card>
                    </Col>
                  </Row>
                </div>
              </Badge.Ribbon>
            </Col>

            <Col xs={24} md={10} style={{ borderLeft: isMobile ? 'none' : '1px solid #f0f0f0' }}>
              <div style={{ padding: isMobile ? 0 : '0 20px' }}>
                <Title level={5}><StopOutlined color="red" /> Kết thúc ca làm việc</Title>
                <Text type="secondary" size="small">Kiểm kê tiền mặt thực tế tại két:</Text>
                <InputNumber
                  style={{ width: "100%", margin: "12px 0" }}
                  size="large"
                  placeholder="Nhập số tiền mặt..."
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={v => v.replace(/\$\s?|(,*)/g, '')}
                  addonAfter="đ"
                  value={closingCash}
                  onChange={setClosingCash}
                />
                
                {closingCash > 0 && (
                  <div style={{ marginBottom: 16, padding: 12, borderRadius: 8, background: diffCash === 0 ? '#f6ffed' : '#fff1f0' }}>
                    <Row justify="space-between">
                      <Text>Chênh lệch:</Text>
                      <Text strong style={{ color: diffCash >= 0 ? MAIN_COLOR : 'red' }}>
                        {diffCash > 0 ? "+" : ""}{formatMoney(diffCash)}
                      </Text>
                    </Row>
                    {diffCash !== 0 && <Text size="small" type="danger"><WarningOutlined /> Số tiền thực tế khác với hệ thống!</Text>}
                  </div>
                )}

                <Button type="primary" danger block size="large" loading={loading} onClick={handleClose} style={{ height: 50, borderRadius: 8 }}>
                  CHỐT CA & QUYẾT TOÁN
                </Button>
              </div>
            </Col>
          </Row>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Empty description="Hệ thống đang đóng ca" />
            <div style={{ maxWidth: 400, margin: '24px auto 0' }}>
              <Text strong>Số tiền mặt bàn giao đầu ca:</Text>
              <InputNumber
                style={{ width: "100%", marginTop: 12 }}
                size="large"
                placeholder="Ví dụ: 2,000,000"
                formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={v => v.replace(/\$\s?|(,*)/g, '')}
                addonAfter="đ"
                value={openingCash}
                onChange={setOpeningCash}
              />
              <Button type="primary" block size="large" icon={<PlayCircleOutlined />} loading={loading} onClick={handleOpen} style={{ marginTop: 16, height: 50, borderRadius: 8, background: MAIN_COLOR }}>
                BẮT ĐẦU CA MỚI
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* LỊCH SỬ */}
      <Card title={<Space><HistoryOutlined /> Lịch sử hoạt động</Space>} bordered={false} style={{ borderRadius: 12 }} extra={<RangePicker onChange={setDateRange} style={{ width: isMobile ? 200 : 300 }} />}>
        <Table
          dataSource={history.filter(item => !dateRange || (dayjs(item.started_at).isAfter(dateRange[0].startOf('day')) && dayjs(item.started_at).isBefore(dateRange[1].endOf('day'))))}
          rowKey="id"
          loading={loading}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: 800 }}
          columns={[
            { title: "Mã ca", dataIndex: "id", render: id => <Text code>#{id}</Text> },
            { title: "Ca", dataIndex: "shift_code", render: code => <Text strong>{code === "SHIFT_2" ? "Ca 2" : "Ca 1"}</Text> },
            { title: "Thời gian", render: (_, r) => <Text size="small">{dayjs(r.started_at).format("HH:mm DD/MM")} <SwapOutlined /> {r.ended_at ? dayjs(r.ended_at).format("HH:mm DD/MM") : '...'}</Text> },
            { title: "Doanh thu", dataIndex: "total_sales", align: 'right', render: v => <Text strong style={{ color: MAIN_COLOR }}>{formatMoney(v)}</Text> },
            { title: "Thực tế", dataIndex: "closing_balance", align: 'right', render: v => formatMoney(v) },
            { title: "Trạng thái", dataIndex: "status", render: v => <Tag color={v === 'open' ? 'green' : 'default'}>{v === 'open' ? 'ĐANG MỞ' : 'ĐÃ CHỐT'}</Tag> }
          ]}
        />
      </Card>

      {/* MODAL THÊM NHÂN VIÊN */}
      <Modal title="Thêm nhân viên vào ca trực" open={openStaffModal} onCancel={() => setOpenStaffModal(false)} onOk={handleAddStaff} centered>
        <Form form={staffForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="staff_id" label="Chọn nhân viên" rules={[{ required: true }]}>
            <Select placeholder="Tìm nhân viên...">
              {staffList.map(s => <Select.Option key={s.id} value={s.id}>{s.name} - {s.phone}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="role" label="Vai trò" initialValue="staff">
            <Select>
              <Select.Option value="cashier">Thu ngân (Quản lý két)</Select.Option>
              <Select.Option value="staff">Nhân viên phục vụ</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <style>{`
        .ant-statistic-title { font-size: 12px !important; color: #8c8c8c !important; }
        .ant-table-thead > tr > th { background: #fafafa !important; }
      `}</style>
    </div>
  );
}
import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Button,
  Modal,
  Tag,
  message,
  Space,
  Typography,
  Divider,
  Popconfirm,
  InputNumber,
  Select
} from "antd";

import {
  getOrderDetail,
  checkoutOrder,
  addItemToOrder,
  removeItemFromOrder,
  getOrder
} from "../api/orderApi";

import { getTables } from "../api/tableApi";
import { getProducts } from "../api/productApi";

const { Title, Text } = Typography;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [addProductId, setAddProductId] = useState(null);
  const [addQty, setAddQty] = useState(1);

  /* ================= LOAD ================= */
  const loadData = async () => {
    setLoading(true);
    try {
      const resTables = await getTables();
      const resProducts = await getProducts({ limit: 100 });

      setTables(resTables);
      setProducts(resProducts.data || []);

      const activeOrders = resTables
        .filter(t => t.order_id)
        .map(t => ({
          order_id: t.order_id,
          table_name: t.name,
          total_amount: Number(t.total_amount || 0),
          start_time: t.start_time,
          status: t.status
        }));

      setOrders(activeOrders);
    } catch {
      message.error("Lỗi load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= OPEN DETAIL ================= */
  const openOrder = async (order) => {
    const data = await getOrderDetail(order.order_id);
    setSelectedOrder(data);
    setOpen(true);
  };

  /* ================= ADD ITEM ================= */
  const handleAddItem = async () => {
    if (!addProductId || !selectedOrder) return;

    try {
      await addItemToOrder(selectedOrder.id, {
        productId: addProductId,
        quantity: addQty
      });

      message.success("Đã thêm món");

      const updated = await getOrderDetail(selectedOrder.id);
      setSelectedOrder(updated);

      loadData();

      setAddProductId(null);
      setAddQty(1);
    } catch {
      message.error("Lỗi thêm món");
    }
  };

  /* ================= REMOVE ITEM ================= */
  const handleRemoveItem = async (itemId) => {
    try {
      await removeItemFromOrder(selectedOrder.id, itemId);

      const updated = await getOrderDetail(selectedOrder.id);
      setSelectedOrder(updated);

      loadData();

      message.success("Đã xóa món");
    } catch {
      message.error("Lỗi xóa món");
    }
  };

  /* ================= CHECKOUT ================= */
  const handleCheckout = async () => {
    try {
      const total = Number(selectedOrder.total_amount || 0);

      await checkoutOrder(selectedOrder.id, {
        amount: total,
        method: "cash"
      });

      message.success("Thanh toán thành công");

      setOpen(false);
      setSelectedOrder(null);
      loadData();
    } catch {
      message.error("Lỗi thanh toán");
    }
  };

  /* ================= TABLE ================= */
  const columns = [
    { title: "Bàn", dataIndex: "table_name" },
    {
      title: "Tổng tiền",
      dataIndex: "total_amount",
      render: (v) => `${Number(v || 0).toLocaleString()}đ`
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s) =>
        s === "occupied"
          ? <Tag color="green">Đang dùng</Tag>
          : <Tag color="blue">Trống</Tag>
    },
    {
      title: "Thao tác",
      render: (_, r) => (
        <Button type="primary" onClick={() => openOrder(r)}>
          Xem
        </Button>
      )
    }
  ];

  return (
    <Card title="QUẢN LÝ ORDERS">
      <Table
        dataSource={orders}
        columns={columns}
        rowKey="order_id"
        loading={loading}
      />

      {/* ================= MODAL ================= */}
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        width={1000}
        footer={null}
      >
        {selectedOrder && (
          <>
            <Title level={4}>
              Order #{selectedOrder.id}
            </Title>

            <Text>
              Tổng:{" "}
              <b>{Number(selectedOrder.total_amount || 0).toLocaleString()}đ</b>
            </Text>

            <Divider />

            {/* ADD ITEM */}
            <Space style={{ marginBottom: 10 }}>
              <Select
                style={{ width: 250 }}
                placeholder="Chọn món"
                value={addProductId}
                onChange={setAddProductId}
              >
                {products.map(p => (
                  <Select.Option key={p.id} value={p.id}>
                    {p.name}
                  </Select.Option>
                ))}
              </Select>

              <InputNumber
                min={1}
                value={addQty}
                onChange={setAddQty}
              />

              <Button type="primary" onClick={handleAddItem}>
                Thêm
              </Button>
            </Space>

            {/* ITEMS */}
            <Table
              dataSource={selectedOrder.items || []}
              rowKey="id"
              pagination={false}
              columns={[
                { title: "Món", dataIndex: "product_name" },
                { title: "SL", dataIndex: "quantity" },
                {
                  title: "Giá",
                  render: (_, r) =>
                    `${Number(r.price * r.quantity).toLocaleString()}đ`
                },
                {
                  title: "Xóa",
                  render: (_, r) => (
                    <Popconfirm
                      title="Xóa món?"
                      onConfirm={() => handleRemoveItem(r.id)}
                    >
                      <Button danger size="small">X</Button>
                    </Popconfirm>
                  )
                }
              ]}
            />

            <Divider />

            {/* CHECKOUT */}
            <Button
              type="primary"
              danger
              block
              size="large"
              onClick={handleCheckout}
            >
              THANH TOÁN
            </Button>
          </>
        )}
      </Modal>
    </Card>
  );
}
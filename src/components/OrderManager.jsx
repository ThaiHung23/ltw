import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Dropdown, Form, Modal } from 'react-bootstrap';
import axios from 'axios';

const OrderManager = () => {
    const [orders, setOrders] = useState([]);
    const [filterStatus, setFilterStatus] = useState('all');
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Các trạng thái đơn hàng
    const statusList = [
        { value: 'Đang xử lý', color: 'warning', bg: 'warning', icon: '⏳' },
        { value: 'Đang giao', color: 'primary', bg: 'info', icon: '🚚' },
        { value: 'Đã giao', color: 'success', bg: 'success', icon: '✅' },
        { value: 'Đã hủy', color: 'danger', bg: 'danger', icon: '❌' }
    ];

    // Lấy danh sách đơn hàng
    const loadOrders = async () => {
        try {
            const res = await axios.get('http://localhost:9999/Orders');
            // Sắp xếp theo thời gian mới nhất lên đầu
            const sortedOrders = res.data.sort((a, b) => {
                // Parse thời gian đơn giản (có thể cải thiện)
                return b.time.localeCompare(a.time);
            });
            setOrders(sortedOrders);
        } catch (err) {
            console.error('Lỗi lấy đơn hàng:', err);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    // Cập nhật trạng thái đơn hàng
    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const order = orders.find(o => o.id === orderId);
            if (order) {
                await axios.patch(`http://localhost:9999/Orders/${orderId}`, {
                    ...order,
                    status: newStatus
                });
                loadOrders(); // Tải lại danh sách
            }
        } catch (err) {
            console.error('Lỗi cập nhật trạng thái:', err);
            alert('Có lỗi xảy ra, vui lòng thử lại!');
        }
    };

    // Lọc đơn hàng theo trạng thái
    const filteredOrders = filterStatus === 'all' 
        ? orders 
        : orders.filter(order => order.status === filterStatus);

    // Format giá tiền
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
    };

    // Lấy màu badge theo trạng thái
    const getStatusBadge = (status) => {
        const statusConfig = statusList.find(s => s.value === status);
        if (statusConfig) {
            return (
                <Badge bg={statusConfig.bg} pill className="px-3 py-2">
                    {statusConfig.icon} {status}
                </Badge>
            );
        }
        return <Badge bg="secondary">{status}</Badge>;
    };

    // Hiển thị chi tiết đơn hàng
    const showOrderDetail = (order) => {
        setSelectedOrder(order);
        setShowDetailModal(true);
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <h2>📋 Quản lý Đơn hàng</h2>
                <div className="d-flex gap-2">
                    <Dropdown>
                        <Dropdown.Toggle variant="outline-secondary">
                            🔽 Lọc theo trạng thái
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                            <Dropdown.Item onClick={() => setFilterStatus('all')}>
                                📦 Tất cả ({orders.length})
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            {statusList.map(status => (
                                <Dropdown.Item 
                                    key={status.value} 
                                    onClick={() => setFilterStatus(status.value)}
                                >
                                    {status.icon} {status.value} ({orders.filter(o => o.status === status.value).length})
                                </Dropdown.Item>
                            ))}
                        </Dropdown.Menu>
                    </Dropdown>
                    <Button variant="secondary" onClick={loadOrders}>
                        🔄 Làm mới
                    </Button>
                </div>
            </div>

            {/* Thống kê nhanh */}
            <Row className="mb-4">
                <Col md={3} sm={6} className="mb-2">
                    <Card className="text-center border-primary">
                        <Card.Body>
                            <h5 className="text-primary">📦 Tổng đơn</h5>
                            <h3>{orders.length}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-2">
                    <Card className="text-center border-warning">
                        <Card.Body>
                            <h5 className="text-warning">⏳ Đang xử lý</h5>
                            <h3>{orders.filter(o => o.status === 'Đang xử lý').length}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-2">
                    <Card className="text-center border-info">
                        <Card.Body>
                            <h5 className="text-info">🚚 Đang giao</h5>
                            <h3>{orders.filter(o => o.status === 'Đang giao').length}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-2">
                    <Card className="text-center border-success">
                        <Card.Body>
                            <h5 className="text-success">✅ Đã giao</h5>
                            <h3>{orders.filter(o => o.status === 'Đã giao').length}</h3>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Danh sách đơn hàng */}
            {filteredOrders.length === 0 ? (
                <Card className="text-center py-5">
                    <Card.Body>
                        <h5 className="text-muted">📭 Không có đơn hàng nào</h5>
                    </Card.Body>
                </Card>
            ) : (
                filteredOrders.map(order => (
                    <Card key={order.id} className="mb-3 shadow-sm">
                        <Card.Body>
                            <Row className="align-items-center">
                                <Col md={2}>
                                    <div className="fw-bold text-primary">#{order.id}</div>
                                    <small className="text-muted">{order.time}</small>
                                </Col>
                                <Col md={3}>
                                    <div className="fw-semibold">{order.customer.name}</div>
                                    <small className="text-muted">{order.customer.phone}</small>
                                    <br />
                                    <small className="text-muted">{order.paymentMethod}</small>
                                </Col>
                                <Col md={2}>
                                    <div className="text-truncate" style={{ maxWidth: '150px' }}>
                                        {order.items.map((item, idx) => (
                                            <div key={idx}>
                                                <small>{item.quantity}x {item.name}</small>
                                            </div>
                                        ))}
                                    </div>
                                </Col>
                                <Col md={2}>
                                    <div className="fw-bold text-success">{formatPrice(order.total)}</div>
                                </Col>
                                <Col md={2}>
                                    <Dropdown>
                                        <Dropdown.Toggle 
                                            variant={statusList.find(s => s.value === order.status)?.color || 'secondary'} 
                                            size="sm"
                                        >
                                            {getStatusBadge(order.status)}
                                        </Dropdown.Toggle>
                                        <Dropdown.Menu>
                                            <Dropdown.Item onClick={() => updateOrderStatus(order.id, 'Đang xử lý')}>
                                                ⏳ Đang xử lý
                                            </Dropdown.Item>
                                            <Dropdown.Item onClick={() => updateOrderStatus(order.id, 'Đang giao')}>
                                                🚚 Đang giao
                                            </Dropdown.Item>
                                            <Dropdown.Item onClick={() => updateOrderStatus(order.id, 'Đã giao')}>
                                                ✅ Đã giao
                                            </Dropdown.Item>
                                            <Dropdown.Item onClick={() => updateOrderStatus(order.id, 'Đã hủy')}>
                                                ❌ Đã hủy
                                            </Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown>
                                </Col>
                                <Col md={1}>
                                    <Button 
                                        variant="outline-primary" 
                                        size="sm"
                                        onClick={() => showOrderDetail(order)}
                                    >
                                        📋 Chi tiết
                                    </Button>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                ))
            )}

            {/* Modal Chi tiết đơn hàng */}
            <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>📋 Chi tiết đơn hàng #{selectedOrder?.id}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedOrder && (
                        <>
                            <Row>
                                <Col md={6}>
                                    <h6>👤 Thông tin khách hàng</h6>
                                    <p className="mb-1"><strong>Tên:</strong> {selectedOrder.customer.name}</p>
                                    <p className="mb-1"><strong>SĐT:</strong> {selectedOrder.customer.phone}</p>
                                    <p className="mb-1"><strong>Địa chỉ:</strong> {selectedOrder.customer.address}</p>
                                    <p className="mb-1"><strong>Thanh toán:</strong> {selectedOrder.paymentMethod}</p>
                                </Col>
                                <Col md={6}>
                                    <h6>📅 Thông tin đơn hàng</h6>
                                    <p className="mb-1"><strong>Mã đơn:</strong> #{selectedOrder.id}</p>
                                    <p className="mb-1"><strong>Thời gian:</strong> {selectedOrder.time}</p>
                                    <p className="mb-1">
                                        <strong>Trạng thái:</strong> {getStatusBadge(selectedOrder.status)}
                                    </p>
                                </Col>
                            </Row>
                            <hr />
                            <h6>🍰 Danh sách món ăn</h6>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th>Đơn giá</th>
                                        <th>Số lượng</th>
                                        <th>Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedOrder.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td>{item.name}</td>
                                            <td>{formatPrice(item.price)}</td>
                                            <td>{item.quantity}</td>
                                            <td>{formatPrice(item.price * item.quantity)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="fw-bold">
                                        <td colSpan="3" className="text-end">Tổng cộng:</td>
                                        <td className="text-primary">{formatPrice(selectedOrder.total)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                            <div className="mt-3">
                                <h6>✏️ Cập nhật trạng thái</h6>
                                <div className="d-flex gap-2 flex-wrap">
                                    <Button 
                                        size="sm" 
                                        variant="warning"
                                        onClick={() => {
                                            updateOrderStatus(selectedOrder.id, 'Đang xử lý');
                                            setShowDetailModal(false);
                                        }}
                                    >
                                        ⏳ Đang xử lý
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="info"
                                        onClick={() => {
                                            updateOrderStatus(selectedOrder.id, 'Đang giao');
                                            setShowDetailModal(false);
                                        }}
                                    >
                                        🚚 Đang giao
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="success"
                                        onClick={() => {
                                            updateOrderStatus(selectedOrder.id, 'Đã giao');
                                            setShowDetailModal(false);
                                        }}
                                    >
                                        ✅ Đã giao
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="danger"
                                        onClick={() => {
                                            updateOrderStatus(selectedOrder.id, 'Đã hủy');
                                            setShowDetailModal(false);
                                        }}
                                    >
                                        ❌ Đã hủy
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
                        Đóng
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default OrderManager;

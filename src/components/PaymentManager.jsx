import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Modal, Form, Alert, Table } from 'react-bootstrap';
import axios from 'axios';

const PaymentManager = () => {
    const [paymentInfo, setPaymentInfo] = useState({
        title: "💳 Chính sách thanh toán",
        content: "Hiện tại Ngọt - Brownies & Cookies hỗ trợ 2 hình thức thanh toán chính:\n- Thanh toán tiền mặt khi nhận hàng (Ship COD).\n- Chuyển khoản qua số tài khoản ngân hàng (Thông tin sẽ được cung cấp sau khi xác nhận đơn hàng)."
    });
    const [bankInfo, setBankInfo] = useState({
        bankName: "Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)",
        accountName: "NGOT - BROWNIES & COOKIES",
        accountNumber: "1234567890",
        branch: "Chi nhánh TP. HCM"
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [loading, setLoading] = useState(false);

    // Lấy thông tin thanh toán từ API
    useEffect(() => {
        axios.get('http://localhost:9999/pagesText')
            .then(res => {
                if (res.data.thanhtoan) {
                    setPaymentInfo(res.data.thanhtoan);
                }
            })
            .catch(err => console.error('Lỗi lấy thông tin thanh toán:', err));
    }, []);

    const handleEditClick = () => {
        setEditForm({
            title: paymentInfo.title,
            content: paymentInfo.content
        });
        setShowEditModal(true);
    };

    const handleChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            // Lấy toàn bộ pagesText
            const res = await axios.get('http://localhost:9999/pagesText');
            const pagesText = res.data;
            
            // Cập nhật phần thanhtoan
            const updatedPages = {
                ...pagesText,
                thanhtoan: {
                    title: editForm.title,
                    content: editForm.content
                }
            };
            
            // Gửi cập nhật
            await axios.put('http://localhost:9999/pagesText', updatedPages);
            
            // Cập nhật state
            setPaymentInfo({
                title: editForm.title,
                content: editForm.content
            });
            
            setShowEditModal(false);
            alert('Cập nhật thông tin thanh toán thành công!');
        } catch (err) {
            console.error('Lỗi cập nhật:', err);
            alert('Có lỗi xảy ra!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>💳 Quản lý Thanh toán</h4>
                <Button variant="primary" onClick={handleEditClick}>
                    ✏️ Chỉnh sửa chính sách
                </Button>
            </div>

            <Row>
                <Col lg={6} className="mb-4">
                    <Card className="h-100 shadow-sm">
                        <Card.Header className="bg-primary text-white">
                            <h5 className="mb-0">📜 Chính sách thanh toán</h5>
                        </Card.Header>
                        <Card.Body>
                            <h6 className="text-primary">{paymentInfo.title}</h6>
                            <p style={{ whiteSpace: 'pre-line' }}>{paymentInfo.content}</p>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={6} className="mb-4">
                    <Card className="h-100 shadow-sm">
                        <Card.Header className="bg-success text-white">
                            <h5 className="mb-0">🏦 Thông tin chuyển khoản</h5>
                        </Card.Header>
                        <Card.Body>
                            <Table borderless>
                                <tbody>
                                    <tr>
                                        <td style={{ width: '40%' }}><strong>Ngân hàng:</strong></td>
                                        <td>{bankInfo.bankName}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Tên tài khoản:</strong></td>
                                        <td>{bankInfo.accountName}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Số tài khoản:</strong></td>
                                        <td className="fw-bold text-primary">{bankInfo.accountNumber}</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Chi nhánh:</strong></td>
                                        <td>{bankInfo.branch}</td>
                                    </tr>
                                </tbody>
                            </Table>
                            <Alert variant="info" className="mt-3">
                                <small>
                                    💡 Khách hàng vui lòng nhập đúng nội dung chuyển khoản: 
                                    <br />
                                    <code>[Mã đơn hàng] - [Họ tên]</code>
                                </small>
                            </Alert>
                        </Card.Body>
                        <Card.Footer className="bg-light">
                            <Button variant="outline-success" size="sm" disabled>
                                🔧 Chỉnh sửa thông tin (Đang phát triển)
                            </Button>
                        </Card.Footer>
                    </Card>
                </Col>
            </Row>

            <Card className="shadow-sm mt-3">
                <Card.Header className="bg-info text-white">
                    <h5 className="mb-0">📊 Thống kê thanh toán</h5>
                </Card.Header>
                <Card.Body>
                    <Row>
                        <Col md={4} className="text-center">
                            <div className="p-3 border rounded">
                                <h6>💵 COD (Tiền mặt)</h6>
                                <h3 className="text-primary">75%</h3>
                                <small className="text-muted">Đơn hàng</small>
                            </div>
                        </Col>
                        <Col md={4} className="text-center">
                            <div className="p-3 border rounded">
                                <h6>🏦 Chuyển khoản</h6>
                                <h3 className="text-success">25%</h3>
                                <small className="text-muted">Đơn hàng</small>
                            </div>
                        </Col>
                        <Col md={4} className="text-center">
                            <div className="p-3 border rounded">
                                <h6>📈 Doanh thu tháng</h6>
                                <h3 className="text-warning">15,2M ₫</h3>
                                <small className="text-muted">Tháng 6/2026</small>
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Modal chỉnh sửa chính sách thanh toán */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>✏️ Chỉnh sửa chính sách thanh toán</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Tiêu đề</Form.Label>
                            <Form.Control
                                type="text"
                                name="title"
                                value={editForm.title || ''}
                                onChange={handleChange}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Nội dung</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={8}
                                name="content"
                                value={editForm.content || ''}
                                onChange={handleChange}
                                placeholder="Nhập chính sách thanh toán..."
                            />
                            <Form.Text className="text-muted">
                                Bạn có thể sử dụng \n để xuống dòng
                            </Form.Text>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                        Hủy
                    </Button>
                    <Button variant="primary" onClick={handleSave} disabled={loading}>
                        {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default PaymentManager;
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Row, Col, Badge } from 'react-bootstrap';
import axios from 'axios';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({ Category_Name: '' });
    const [loading, setLoading] = useState(false);

    const loadCategories = async () => {
        try {
            const res = await axios.get('http://localhost:9999/Category');
            setCategories(res.data);
        } catch (err) {
            console.error('Lỗi lấy danh mục:', err);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const handleOpenModal = (category = null) => {
        setEditingCategory(category);
        setFormData({ Category_Name: category ? category.Category_Name : '' });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({ Category_Name: '' });
    };

    const handleChange = (e) => {
        setFormData({ Category_Name: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingCategory) {
                // Cập nhật
                await axios.put(`http://localhost:9999/Category/${editingCategory.id}`, {
                    ...editingCategory,
                    Category_Name: formData.Category_Name
                });
            } else {
                // Thêm mới
                const maxId = Math.max(...categories.map(c => parseInt(c.id)), 0);
                const newCategory = {
                    id: String(maxId + 1),
                    Category_Name: formData.Category_Name
                };
                await axios.post('http://localhost:9999/Category', newCategory);
            }
            loadCategories();
            handleCloseModal();
        } catch (err) {
            console.error('Lỗi lưu danh mục:', err);
            alert('Có lỗi xảy ra!');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Bạn có chắc muốn xóa danh mục "${name}"?`)) {
            try {
                await axios.delete(`http://localhost:9999/Category/${id}`);
                loadCategories();
            } catch (err) {
                console.error('Lỗi xóa danh mục:', err);
                alert('Không thể xóa danh mục này!');
            }
        }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>📂 Quản lý Thực đơn (Danh mục)</h4>
                <Button variant="primary" onClick={() => handleOpenModal()}>
                    ➕ Thêm danh mục
                </Button>
            </div>

            <Table hover striped bordered responsive>
                <thead className="table-dark">
                    <tr>
                        <th style={{ width: '20%' }}>ID</th>
                        <th>Tên danh mục</th>
                        <th style={{ width: '30%' }}>Số lượng sản phẩm</th>
                        <th style={{ width: '20%' }}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {categories.map(cat => (
                        <tr key={cat.id}>
                            <td>#{cat.id}</td>
                            <td className="fw-bold">
                                <Badge bg="info" pill className="me-2">
                                    {cat.Category_Name.charAt(0)}
                                </Badge>
                                {cat.Category_Name}
                            </td>
                            <td>—</td>
                            <td>
                                <Button 
                                    variant="warning" 
                                    size="sm" 
                                    onClick={() => handleOpenModal(cat)}
                                    className="me-2"
                                >
                                    ✏️ Sửa
                                </Button>
                                <Button 
                                    variant="danger" 
                                    size="sm" 
                                    onClick={() => handleDelete(cat.id, cat.Category_Name)}
                                >
                                    🗑️ Xóa
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            {/* Modal Thêm/Sửa danh mục */}
            <Modal show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {editingCategory ? '✏️ Sửa danh mục' : '➕ Thêm danh mục mới'}
                    </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group>
                            <Form.Label>Tên danh mục *</Form.Label>
                            <Form.Control
                                type="text"
                                value={formData.Category_Name}
                                onChange={handleChange}
                                required
                                autoFocus
                                placeholder="VD: Bánh Kem, Bánh Mì, ..."
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Hủy
                        </Button>
                        <Button variant="primary" type="submit" disabled={loading}>
                            {loading ? 'Đang lưu...' : (editingCategory ? 'Cập nhật' : 'Thêm mới')}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </div>
    );
};

export default CategoryManager;
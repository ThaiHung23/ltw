import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Row, Col, Badge, Card } from 'react-bootstrap';
import axios from 'axios';

const MenuManager = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        Category_ID: '',
        Name: '',
        Price: '',
        Image: '',
        Pmotangan: '',
        Pmotadaydu: ''
    });
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const loadProducts = async () => {
        const res = await axios.get('http://localhost:9999/Product');
        setProducts(res.data);
    };

    const loadCategories = async () => {
        const res = await axios.get('http://localhost:9999/Category');
        setCategories(res.data);
    };

    useEffect(() => {
        loadProducts();
        loadCategories();
    }, []);

    const getCategoryName = (categoryId) => {
        const cat = categories.find(c => c.id === categoryId);
        return cat ? cat.Category_Name : 'Không xác định';
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                Category_ID: product.Category_ID || '',
                Name: product.Name || '',
                Price: product.Price || '',
                Image: product.Image || '',
                Pmotangan: product.Pmotangan || '',
                Pmotadaydu: product.Pmotadaydu || ''
            });
        } else {
            setEditingProduct(null);
            setFormData({
                Category_ID: '',
                Name: '',
                Price: '',
                Image: '',
                Pmotangan: '',
                Pmotadaydu: ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingProduct(null);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const productData = {
                ...formData,
                Price: parseFloat(formData.Price)
            };

            if (editingProduct) {
                await axios.put(`http://localhost:9999/Product/${editingProduct.id}`, productData);
            } else {
                const maxId = Math.max(...products.map(p => parseInt(p.id)), 0);
                productData.id = String(maxId + 1);
                await axios.post('http://localhost:9999/Product', productData);
            }
            loadProducts();
            handleCloseModal();
            alert(editingProduct ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
        } catch (err) {
            console.error('Lỗi:', err);
            alert('Có lỗi xảy ra!');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Bạn có chắc muốn xóa "${name}"?`)) {
            try {
                await axios.delete(`http://localhost:9999/Product/${id}`);
                loadProducts();
            } catch (err) {
                console.error('Lỗi xóa:', err);
                alert('Không thể xóa sản phẩm này!');
            }
        }
    };

    // Lọc sản phẩm
    const filteredProducts = products.filter(product => {
        const matchSearch = product.Name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = selectedCategory === '' || product.Category_ID === selectedCategory;
        return matchSearch && matchCategory;
    });

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>🍰 Quản lý Thực đơn (Món ăn)</h4>
                <Button variant="success" onClick={() => handleOpenModal()}>
                    ➕ Thêm món mới
                </Button>
            </div>

            {/* Bộ lọc */}
            <Row className="mb-3">
                <Col md={6}>
                    <Form.Control
                        type="text"
                        placeholder="🔍 Tìm kiếm món ăn..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </Col>
                <Col md={4}>
                    <Form.Select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="">Tất cả danh mục</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.Category_Name}</option>
                        ))}
                    </Form.Select>
                </Col>
                <Col md={2}>
                    <Button 
                        variant="secondary" 
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory('');
                        }}
                        className="w-100"
                    >
                        🔄 Xóa lọc
                    </Button>
                </Col>
            </Row>

            {/* Thống kê nhanh */}
            <Card className="mb-3 bg-light">
                <Card.Body>
                    <Row className="text-center">
                        <Col md={3}>
                            <h6>📦 Tổng món</h6>
                            <h4>{products.length}</h4>
                        </Col>
                        <Col md={3}>
                            <h6>📁 Danh mục</h6>
                            <h4>{categories.length}</h4>
                        </Col>
                        <Col md={3}>
                            <h6>💰 Giá TB</h6>
                            <h4>
                                {formatPrice(
                                    products.reduce((sum, p) => sum + p.Price, 0) / (products.length || 1)
                                )}
                            </h4>
                        </Col>
                        <Col md={3}>
                            <h6>⭐ Hiển thị</h6>
                            <h4>{filteredProducts.length}</h4>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <Table hover striped bordered responsive>
                <thead className="table-dark">
                    <tr>
                        <th style={{ width: '5%' }}>ID</th>
                        <th style={{ width: '10%' }}>Hình ảnh</th>
                        <th style={{ width: '10%' }}>Danh mục</th>
                        <th style={{ width: '15%' }}>Tên sản phẩm</th>
                        <th style={{ width: '10%' }}>Giá</th>
                        <th style={{ width: '25%' }}>Mô tả ngắn</th>
                        <th style={{ width: '15%' }}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredProducts.length === 0 ? (
                        <tr>
                            <td colSpan="7" className="text-center py-4">
                                Không tìm thấy sản phẩm nào
                            </td>
                        </tr>
                    ) : (
                        filteredProducts.map(p => (
                            <tr key={p.id}>
                                <td>#{p.id}</td>
                                <td>
                                    <img 
                                        src={p.Image}
                                        alt={p.Name}
                                        width={50}
                                        height={50}
                                        style={{ objectFit: 'cover', borderRadius: '8px' }}
                                        onError={(e) => e.target.src = 'https://via.placeholder.com/50'}
                                    />
                                </td>
                                <td>
                                    <Badge bg="info" pill>
                                        {getCategoryName(p.Category_ID)}
                                    </Badge>
                                </td>
                                <td className="fw-bold">{p.Name}</td>
                                <td className="text-primary">{formatPrice(p.Price)}</td>
                                <td><small>{p.Pmotangan}</small></td>
                                <td>
                                    <Button 
                                        variant="warning" 
                                        size="sm" 
                                        onClick={() => handleOpenModal(p)}
                                        className="me-2"
                                    >
                                        ✏️ Sửa
                                    </Button>
                                    <Button 
                                        variant="danger" 
                                        size="sm" 
                                        onClick={() => handleDelete(p.id, p.Name)}
                                    >
                                        🗑️ Xóa
                                    </Button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>

            {/* Modal Thêm/Sửa sản phẩm */}
            <Modal show={showModal} onHide={handleCloseModal} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        {editingProduct ? '✏️ Sửa món ăn' : '➕ Thêm món ăn mới'}
                    </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Danh mục *</Form.Label>
                                    <Form.Select
                                        name="Category_ID"
                                        value={formData.Category_ID}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Chọn danh mục</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.Category_Name}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Tên món ăn *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="Name"
                                        value={formData.Name}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Giá (VNĐ) *</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="Price"
                                        value={formData.Price}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>URL Hình ảnh *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="Image"
                                        value={formData.Image}
                                        onChange={handleChange}
                                        required
                                        placeholder="https://..."
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Mô tả ngắn *</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={2}
                                name="Pmotangan"
                                value={formData.Pmotangan}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Mô tả chi tiết</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="Pmotadaydu"
                                value={formData.Pmotadaydu}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        {formData.Image && (
                            <div className="text-center">
                                <img 
                                    src={formData.Image} 
                                    alt="Preview" 
                                    style={{ maxWidth: '150px', maxHeight: '100px' }}
                                    onError={(e) => e.target.style.display = 'none'}
                                />
                            </div>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Hủy
                        </Button>
                        <Button variant="primary" type="submit" disabled={loading}>
                            {loading ? 'Đang lưu...' : (editingProduct ? 'Cập nhật' : 'Thêm mới')}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </div>
    );
};

export default MenuManager;
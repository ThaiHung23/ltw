import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';

const ProductForm = ({ show, handleClose, product, onSave }) => {
  const [formData, setFormData] = useState({
    Category_ID: '',
    Name: '',
    Price: '',
    Image: '',
    Pmotangan: '',
    Pmotadaydu: ''
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // Lấy danh sách danh mục
  useEffect(() => {
    axios.get('http://localhost:9999/Category')
      .then(res => setCategories(res.data))
      .catch(err => console.error('Lỗi lấy danh mục:', err));
  }, []);

  // Khi có product (sửa) thì load dữ liệu vào form
  useEffect(() => {
    if (product) {
      setFormData({
        Category_ID: product.Category_ID || '',
        Name: product.Name || '',
        Price: product.Price || '',
        Image: product.Image || '',
        Pmotangan: product.Pmotangan || '',
        Pmotadaydu: product.Pmotadaydu || ''
      });
    } else {
      // Reset form khi thêm mới
      setFormData({
        Category_ID: '',
        Name: '',
        Price: '',
        Image: '',
        Pmotangan: '',
        Pmotadaydu: ''
      });
    }
  }, [product, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const productData = {
      ...formData,
      Price: parseFloat(formData.Price)
    };

    try {
      if (product) {
        // Cập nhật sản phẩm
        await axios.put(`http://localhost:9999/Product/${product.id}`, productData);
      } else {
        // Thêm sản phẩm mới
        // Lấy id lớn nhất + 1
        const res = await axios.get('http://localhost:9999/Product');
        const maxId = Math.max(...res.data.map(p => parseInt(p.id)), 0);
        productData.id = String(maxId + 1);
        await axios.post('http://localhost:9999/Product', productData);
      }
      onSave();
      handleClose();
    } catch (err) {
      console.error('Lỗi lưu sản phẩm:', err);
      alert('Có lỗi xảy ra, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{product ? '✏️ Sửa sản phẩm' : '➕ Thêm sản phẩm mới'}</Modal.Title>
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
                <Form.Label>Tên sản phẩm *</Form.Label>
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
              placeholder="Mô tả ngắn gọn về sản phẩm..."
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
              placeholder="Mô tả đầy đủ về sản phẩm..."
            />
          </Form.Group>

          {formData.Image && (
            <div className="text-center mt-2">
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
          <Button variant="secondary" onClick={handleClose}>
            Hủy
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Đang lưu...' : (product ? 'Cập nhật' : 'Thêm mới')}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ProductForm;
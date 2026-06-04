import { useState } from "react";
import { Button, Nav } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import MenuManager from "../components/MenuManager";
import CategoryManager from "../components/CategoryManager";
import OrderManager from "../components/OrderManager";
import PaymentManager from "../components/PaymentManager";

function Dashboard() {
    const [activeTab, setActiveTab] = useState('menu');
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('adminUsername');
        navigate('/login');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'menu':
                return <MenuManager />;
            case 'category':
                return <CategoryManager />;
            case 'orders':
                return <OrderManager />;
            case 'payment':
                return <PaymentManager />;
            default:
                return <MenuManager />;
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h2>🔐 Admin Panel - Ngọt Bakery</h2>
                <Button variant="danger" onClick={handleLogout}>
                    🚪 Đăng xuất
                </Button>
            </div>

            {/* Navigation Tabs */}
            <Nav variant="tabs" className="mb-4" activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Nav.Item>
                    <Nav.Link eventKey="menu" className="fw-semibold">
                        🍰 Quản lý Món ăn
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="category" className="fw-semibold">
                        📂 Quản lý Thực đơn
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="orders" className="fw-semibold">
                        📋 Quản lý Đơn hàng
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                    <Nav.Link eventKey="payment" className="fw-semibold">
                        💳 Quản lý Thanh toán
                    </Nav.Link>
                </Nav.Item>
            </Nav>

            {/* Nội dung theo tab */}
            {renderContent()}
        </div>
    );
}

export default Dashboard;
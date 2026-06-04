import Profilecard from "./components/profilecard";
import Footer from "./components/footer";
import Trangchu from "./page/trangchu";
import Giaodich from "./page/giaodich";
import Gioithieu from "./page/gioithieu";
import Thanhtoan from "./page/thanhtoan";
import Vanchuyen from "./page/vanchuyen";
import Dashboard from "./dashboard/dashboard";
import Securitycheck from "./dashboard/securitycheck";
import Payment from "./components/payment";
import Login from "./page/Login";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from "react-bootstrap";

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang login - không có Profilecard và Footer */}
        <Route path="/login" element={<Login />} />
        
        {/* Các trang khác - có Profilecard và Footer */}
        <Route
          path="/*"
          element={
            <Container className='d-flex flex-column min-vh-100 p-0'>
              <Profilecard />
              <main className='flex-grow-1 my-4'>
                <Routes>
                  <Route path='/' element={<Navigate to="/login" replace />} />
                  <Route path='/trangchu' element={<Trangchu />} />
                  <Route path='/vanchuyen' element={<Vanchuyen />} />
                  <Route path='/gioithieu' element={<Gioithieu />} />
                  <Route path='/giaodich' element={<Giaodich />} />
                  <Route path='/thanhtoan' element={<Thanhtoan />} />
                  <Route path='/dashboard' element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  <Route path='/securitycheck' element={<Securitycheck />} />
                  <Route path='/payment' element={<Payment />} />
                </Routes>
              </main>
              <Footer />
            </Container>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
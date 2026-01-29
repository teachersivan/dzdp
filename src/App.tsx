import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MerchantList from './pages/MerchantList';
import MerchantDetail from './pages/MerchantDetail';
import Profile from './pages/Profile';
import WriteReview from './pages/WriteReview';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/search" element={<MerchantList />} />
        <Route path="/merchant/:id" element={<MerchantDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/write-review/:merchantId" element={<WriteReview />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Layout>
  );
}

export default App;

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { Users, Store, Star, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Stats {
  users: number;
  merchants: number;
  reviews: number;
}

interface Merchant {
  id: string;
  name: string;
  category: { name: string };
  is_active: boolean;
  status: string;
  created_at: string;
  rating: number;
}

interface User {
  id: string;
  email: string;
  nickname: string;
  role: string;
  created_at: string;
}

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'merchants' | 'users'>('overview');
  const [stats, setStats] = useState<Stats | null>(null);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, navigate, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } else if (activeTab === 'merchants') {
        const res = await api.get('/admin/merchants');
        setMerchants(res.data);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsers(res.data);
      }
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/admin/merchants/${id}/status`, { status });
      fetchData(); // Refresh list
    } catch (error) {
      console.error('Failed to update merchant status', error);
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">管理后台</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-4 px-4 font-medium ${
            activeTab === 'overview'
              ? 'border-b-2 border-orange-500 text-orange-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          总览
        </button>
        <button
          onClick={() => setActiveTab('merchants')}
          className={`pb-4 px-4 font-medium ${
            activeTab === 'merchants'
              ? 'border-b-2 border-orange-500 text-orange-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          商家管理
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 px-4 font-medium ${
            activeTab === 'users'
              ? 'border-b-2 border-orange-500 text-orange-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          用户管理
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">加载中...</div>
      ) : (
        <>
          {/* Overview Tab */}
          {activeTab === 'overview' && stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100 flex items-center">
                <div className="p-4 bg-blue-100 rounded-full text-blue-600 mr-4">
                  <Users size={24} />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">总用户数</p>
                  <p className="text-2xl font-bold">{stats.users}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100 flex items-center">
                <div className="p-4 bg-orange-100 rounded-full text-orange-600 mr-4">
                  <Store size={24} />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">总商家数</p>
                  <p className="text-2xl font-bold">{stats.merchants}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100 flex items-center">
                <div className="p-4 bg-yellow-100 rounded-full text-yellow-600 mr-4">
                  <Star size={24} />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">总点评数</p>
                  <p className="text-2xl font-bold">{stats.reviews}</p>
                </div>
              </div>
            </div>
          )}

          {/* Merchants Tab */}
          {activeTab === 'merchants' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">商家名称</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">评分</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">注册时间</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {merchants.map((merchant) => (
                    <tr key={merchant.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{merchant.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {(merchant as any).categories?.name || '未分类'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {merchant.rating}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          merchant.status === 'approved' ? 'bg-green-100 text-green-800' : 
                          merchant.status === 'rejected' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {merchant.status === 'approved' ? '已通过' : 
                           merchant.status === 'rejected' ? '已拒绝' : '待审核'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                        {new Date(merchant.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        {merchant.status !== 'approved' && (
                          <button
                            onClick={() => handleStatusChange(merchant.id, 'approved')}
                            className="text-green-600 hover:text-green-900 inline-flex items-center"
                            title="通过"
                          >
                            <CheckCircle size={18} className="mr-1" /> 通过
                          </button>
                        )}
                        {merchant.status !== 'rejected' && (
                          <button
                            onClick={() => handleStatusChange(merchant.id, 'rejected')}
                            className="text-red-600 hover:text-red-900 inline-flex items-center"
                            title="拒绝"
                          >
                            <XCircle size={18} className="mr-1" /> 拒绝
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">昵称</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">邮箱</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">注册时间</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{u.nickname}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {u.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, LogOut, Star, Heart, Store, Edit, Plus, Save, Image as ImageIcon } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';

const Profile = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [merchantInfo, setMerchantInfo] = useState<any>(null);
  const [menus, setMenus] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'favorites' | 'reviews' | 'merchant'>('favorites');
  
  // Merchant Form State
  const [merchantForm, setMerchantForm] = useState({
    name: '',
    category_id: '',
    address: '',
    phone: '',
    business_hours: '',
    avg_price: '',
    description: '',
    images: '' // simplified for now, comma separated or single url
  });
  const [savingMerchant, setSavingMerchant] = useState(false);
  const [merchantMessage, setMerchantMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const parseImages = (images: any): string[] => {
    if (!images) return [];
    if (Array.isArray(images)) return images;
    if (typeof images === 'string') {
      try {
        const parsed = JSON.parse(images);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const promises = [
        api.get('/auth/favorites'),
        api.get('/auth/reviews')
      ];

      if (user?.role === 'merchant') {
        promises.push(api.get('/merchants/my'));
        promises.push(api.get('/categories'));
      }

      const results = await Promise.all(promises);
      
      setFavorites(results[0].data || []);
      setReviews(results[1].data || []);

      if (user?.role === 'merchant' && results[2]) {
        const mData = results[2].data.data;
        setMerchantInfo(mData);
        if (mData) {
          const imgs = parseImages(mData.images);
          setMerchantForm({
            name: mData.name || '',
            category_id: mData.category_id || '',
            address: mData.address || '',
            phone: mData.phone || '',
            business_hours: mData.business_hours || '',
            avg_price: mData.avg_price || '',
            description: mData.description || '',
            images: imgs.length > 0 ? imgs[0] : ''
          });
        }
        setCategories(results[3].data.data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMerchantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMerchant(true);
    setMerchantMessage('');

    try {
      const payload = {
        ...merchantForm,
        avg_price: parseFloat(merchantForm.avg_price),
        category_id: parseInt(merchantForm.category_id),
        images: merchantForm.images ? JSON.stringify([merchantForm.images]) : null
      };
      
      const res = await api.post('/merchants/my', payload);
      setMerchantInfo(res.data.data);
      setMerchantMessage('店铺信息保存成功！');
    } catch (error: any) {
      setMerchantMessage('保存失败: ' + (error.response?.data?.error || error.message));
    } finally {
      setSavingMerchant(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
        <div className="h-32 bg-gradient-to-r from-orange-400 to-orange-600"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
             <div className="bg-white p-1 rounded-full">
                <div className="h-24 w-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                   <User className="h-12 w-12" />
                </div>
             </div>
             <button 
               onClick={handleLogout}
               className="flex items-center text-gray-600 hover:text-orange-500 mb-2"
             >
               <LogOut className="h-5 w-5 mr-1" />
               退出登录
             </button>
          </div>
          
          <div>
            <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900 mr-2">{user.nickname}</h1>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                      user.role === 'merchant' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {user.role === 'admin' ? '管理员' : user.role === 'merchant' ? '商家' : '用户'}
                </span>
            </div>
            <p className="text-gray-500">{user.email}</p>
            
            <div className="mt-6 flex space-x-8 border-b border-gray-200">
               <button 
                 onClick={() => setActiveTab('favorites')}
                 className={`pb-3 font-medium ${activeTab === 'favorites' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 我的收藏 ({favorites.length})
               </button>
               <button 
                 onClick={() => setActiveTab('reviews')}
                 className={`pb-3 font-medium ${activeTab === 'reviews' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 我的评价 ({reviews.length})
               </button>
               {user.role === 'merchant' && (
                   <button 
                     onClick={() => setActiveTab('merchant')}
                     className={`pb-3 font-medium ${activeTab === 'merchant' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     商家中心
                   </button>
               )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
            <div className="text-center py-10 text-gray-500">加载中...</div>
        ) : (
            <>
                {/* Favorites Tab */}
                {activeTab === 'favorites' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {favorites.map((fav: any) => (
                            <Link key={fav.id} to={`/merchant/${fav.merchant_id}`} className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-start">
                                <div className="h-20 w-20 bg-gray-200 rounded-md flex-shrink-0 overflow-hidden">
                                    {(() => {
                                      const imgs = parseImages(fav.merchants?.images);
                                      return imgs.length > 0 ? (
                                        <img src={imgs[0]} alt={fav.merchants?.name} className="w-full h-full object-cover" />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <Store size={24} />
                                        </div>
                                      );
                                    })()}
                                </div>
                                <div className="ml-4 flex-1">
                                    <h3 className="font-bold text-gray-900">{fav.merchants?.name}</h3>
                                    <p className="text-sm text-gray-500 mt-1">{fav.merchants?.categories?.name}</p>
                                    <div className="flex items-center mt-2 text-orange-500 text-sm">
                                        <Star size={14} className="fill-current mr-1" />
                                        {fav.merchants?.rating}
                                    </div>
                                </div>
                            </Link>
                        ))}
                        {favorites.length === 0 && (
                            <div className="col-span-full text-center py-10 text-gray-500 bg-white rounded-lg">
                                暂无收藏，快去探索美食吧！
                            </div>
                        )}
                    </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                    <div className="space-y-4">
                        {reviews.map((review: any) => (
                            <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-900">
                                        评价了 <Link to={`/merchant/${review.merchant_id}`} className="text-orange-500 hover:underline">{review.merchants?.name}</Link>
                                    </h3>
                                    <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="flex text-orange-400 mb-3">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={14} className={i < review.rating ? 'fill-current' : 'text-gray-300'} />
                                    ))}
                                </div>
                                <p className="text-gray-700">{review.content}</p>
                            </div>
                        ))}
                        {reviews.length === 0 && (
                            <div className="text-center py-10 text-gray-500 bg-white rounded-lg">
                                暂无评价
                            </div>
                        )}
                    </div>
                )}

                {/* Merchant Tab */}
                {activeTab === 'merchant' && user.role === 'merchant' && (
                    <div className="bg-white p-8 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                          <h3 className="text-lg font-bold text-gray-900 flex items-center">
                            <Store className="mr-2 text-orange-500" />
                            店铺管理
                          </h3>
                          {merchantInfo && (
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              merchantInfo.status === 'approved' ? 'bg-green-100 text-green-800' :
                              merchantInfo.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {merchantInfo.status === 'approved' ? '已通过' :
                               merchantInfo.status === 'rejected' ? '已拒绝' : '审核中'}
                            </span>
                          )}
                        </div>

                        {merchantMessage && (
                          <div className={`p-4 rounded-md mb-6 ${merchantMessage.includes('失败') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                            {merchantMessage}
                          </div>
                        )}

                        <div className="bg-blue-50 text-blue-700 p-4 rounded-md mb-6 text-sm">
                          注意：修改店铺信息后，店铺将重新进入审核状态并暂时下架，直到管理员审核通过。
                        </div>

                        <form onSubmit={handleMerchantSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">店铺名称</label>
                                <input
                                  type="text"
                                  required
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.name}
                                  onChange={e => setMerchantForm({...merchantForm, name: e.target.value})}
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                                <select
                                  required
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.category_id}
                                  onChange={e => setMerchantForm({...merchantForm, category_id: e.target.value})}
                                >
                                  <option value="">请选择分类</option>
                                  {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">店铺地址</label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  required
                                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.address}
                                  onChange={e => setMerchantForm({...merchantForm, address: e.target.value})}
                                />
                                <button
                                  type="button"
                                  onClick={handleLocation}
                                  disabled={locating}
                                  className="bg-gray-100 text-gray-600 px-3 py-2 rounded-md hover:bg-gray-200 transition flex items-center disabled:opacity-50"
                                >
                                  <MapPin size={18} className={locating ? 'animate-pulse' : ''} />
                                  <span className="ml-1 hidden sm:inline">{locating ? '定位中...' : '定位'}</span>
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                                <input
                                  type="text"
                                  required
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.phone}
                                  onChange={e => setMerchantForm({...merchantForm, phone: e.target.value})}
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">人均价格</label>
                                <input
                                  type="number"
                                  required
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.avg_price}
                                  onChange={e => setMerchantForm({...merchantForm, avg_price: e.target.value})}
                                />
                              </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">营业时间</label>
                                <input
                                  type="text"
                                  placeholder="例如: 09:00 - 22:00"
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.business_hours}
                                  onChange={e => setMerchantForm({...merchantForm, business_hours: e.target.value})}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">店铺简介</label>
                                <textarea
                                  rows={4}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                  value={merchantForm.description}
                                  onChange={e => setMerchantForm({...merchantForm, description: e.target.value})}
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">封面图片</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:bg-gray-50 transition relative">
                                  <input 
                                    type="file" 
                                    accept="image/png, image/jpeg, image/gif, image/jpg"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={handleImageUpload}
                                    disabled={uploadingImage}
                                  />
                                  <div className="flex flex-col items-center justify-center py-2 text-gray-500">
                                    {uploadingImage ? (
                                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mb-2"></div>
                                    ) : (
                                      <Upload className="h-8 w-8 mb-2 text-gray-400" />
                                    )}
                                    <p className="text-sm font-medium">
                                      {uploadingImage ? '上传中...' : '点击上传图片 (JPG, PNG, GIF)'}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">最大 5MB</p>
                                  </div>
                                </div>
                                
                                {merchantForm.images && (
                                  <div className="mt-4 relative w-full h-48 bg-gray-100 rounded-md overflow-hidden group">
                                    <img src={merchantForm.images} alt="Preview" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition flex items-center justify-center">
                                      <button 
                                        type="button"
                                        onClick={() => setMerchantForm({...merchantForm, images: ''})}
                                        className="bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition transform scale-90 group-hover:scale-100"
                                      >
                                        <X size={16} />
                                      </button>
                                    </div>
                                  </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex justify-end">
                              <button
                                type="submit"
                                disabled={savingMerchant}
                                className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition flex items-center shadow-sm disabled:opacity-50"
                              >
                                <Save className="mr-2 h-4 w-4" />
                                {savingMerchant ? '保存中...' : '保存店铺信息'}
                              </button>
                            </div>
                        </form>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};

export default Profile;

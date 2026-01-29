/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Star, Filter } from 'lucide-react';
import api from '../lib/api';

interface Merchant {
  id: string;
  name: string;
  images: string[] | string;
  rating: number;
  avg_price: number;
  category: { name: string };
  address: string;
  review_count: number;
}

interface Category {
  id: string;
  name: string;
}

const MerchantList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryId = searchParams.get('category');
  const searchQuery = searchParams.get('q');
  const sort = searchParams.get('sort') || 'default';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch categories for filter
        const catRes = await api.get('/categories');
        setCategories(catRes.data.data);

        // Fetch merchants
        let res;
        if (searchQuery && !categoryId) {
             res = await api.get(`/merchants/search?q=${encodeURIComponent(searchQuery)}`);
        } else {
             // Fallback or category filter
             const params = new URLSearchParams();
             if (categoryId) params.append('category', categoryId);
             if (sort) params.append('sort', sort);
             res = await api.get(`/merchants?${params.toString()}`);
        }
        
        setMerchants(res.data.data);
      } catch (error) {
        console.error('Error fetching merchants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [categoryId, searchQuery, sort]);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSort = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    newParams.set('sort', newSort);
    setSearchParams(newParams);
  };

  const handleCategoryChange = (id: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (id) newParams.set('category', id);
    else newParams.delete('category');
    setSearchParams(newParams);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const parseImages = (images: any): string[] => {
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

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Filters Sidebar */}
      <div className="w-full md:w-64 flex-shrink-0">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center mb-4">
             <Filter className="w-5 h-5 mr-2 text-gray-500" />
             <h3 className="font-bold text-gray-700">筛选</h3>
          </div>
          
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-2">分类</h4>
            <div className="space-y-2">
              <button
                onClick={() => handleCategoryChange(null)}
                className={`block text-sm ${!categoryId ? 'text-orange-500 font-bold' : 'text-gray-600 hover:text-orange-500'}`}
              >
                全部
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`block text-sm ${categoryId === cat.id ? 'text-orange-500 font-bold' : 'text-gray-600 hover:text-orange-500'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Toolbar */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-800">
            {searchQuery ? `"${searchQuery}" 的搜索结果` : '商家列表'}
          </h1>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-2">排序:</span>
            <select
              value={sort}
              onChange={handleSortChange}
              className="text-sm border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="default">默认</option>
              <option value="rating">评分最高</option>
              <option value="popularity">人气最高</option>
              <option value="price_asc">价格从低到高</option>
              <option value="price_desc">价格从高到低</option>
            </select>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="text-center py-10">加载中...</div>
        ) : merchants.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg">没有找到相关商家</div>
        ) : (
          <div className="space-y-4">
            {merchants.map(merchant => {
               const imgs = parseImages(merchant.images);
               const cover = imgs.length > 0 ? imgs[0] : 'https://via.placeholder.com/200x150';

               return (
                <Link key={merchant.id} to={`/merchant/${merchant.id}`} className="flex flex-col sm:flex-row bg-white rounded-lg shadow-sm hover:shadow-md transition overflow-hidden">
                  <div className="sm:w-48 h-48 sm:h-auto relative">
                    <img src={cover} alt={merchant.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{merchant.name}</h3>
                      <div className="flex items-center mb-2">
                        <div className="flex text-orange-400 mr-2">
                           {[...Array(5)].map((_, i) => (
                             <Star key={i} className={`h-4 w-4 ${i < Math.round(merchant.rating) ? 'fill-current' : 'text-gray-300'}`} />
                           ))}
                        </div>
                        <span className="text-sm text-gray-600">{merchant.review_count} 条评价</span>
                        <span className="mx-2 text-gray-300">|</span>
                        <span className="text-sm text-gray-600">人均 ￥{merchant.avg_price}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                         <span className="mr-2">{merchant.category?.name}</span>
                         <span className="mx-1">·</span>
                         <span className="truncate">{merchant.address}</span>
                      </div>
                    </div>
                  </div>
                </Link>
               );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MerchantList;

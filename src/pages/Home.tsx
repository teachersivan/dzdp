/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Utensils, ShoppingBag, Film, HeartHandshake, Hotel, Star, MapPin, Heart } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface Merchant {
  id: string;
  name: string;
  images: string[] | string; // Handle JSON string or array
  rating: number;
  avg_price: number;
  category: { name: string };
  address: string;
  favorite_count?: number; // Added field
}

const iconMap: Record<string, React.ReactNode> = {
  restaurant: <Utensils className="h-8 w-8 text-white" />,
  shopping: <ShoppingBag className="h-8 w-8 text-white" />,
  entertainment: <Film className="h-8 w-8 text-white" />,
  service: <HeartHandshake className="h-8 w-8 text-white" />,
  hotel: <Hotel className="h-8 w-8 text-white" />,
};

const Home = () => {
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises: Promise<any>[] = [
          api.get('/categories'),
          api.get('/merchants?limit=6&sort=rating')
        ];

        if (user) {
          promises.push(api.get('/auth/favorites'));
        }

        const results = await Promise.all(promises);
        const catRes = results[0];
        const merchRes = results[1];
        
        setCategories(catRes.data.data);
        setMerchants(merchRes.data.data);

        if (user && results[2]) {
          const favs = results[2].data;
          setFavoriteIds(new Set(favs.map((f: any) => f.merchant_id)));
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const toggleFavorite = async (e: React.MouseEvent, merchantId: string) => {
    e.preventDefault(); // Prevent navigation
    if (!user) {
      alert('请先登录');
      return;
    }

    const isFavorited = favoriteIds.has(merchantId);
    
    // Optimistic update
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (isFavorited) {
        next.delete(merchantId);
      } else {
        next.add(merchantId);
      }
      return next;
    });

    try {
      await api.post(`/merchants/${merchantId}/favorite`);
    } catch (error) {
      console.error('Toggle favorite failed', error);
      // Revert on error
      setFavoriteIds(prev => {
        const next = new Set(prev);
        if (isFavorited) {
          next.add(merchantId);
        } else {
          next.delete(merchantId);
        }
        return next;
      });
    }
  };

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

  if (loading) {
    return <div className="flex justify-center items-center h-64">加载中...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Categories */}
      <section>
        <h2 className="text-xl font-bold mb-4">热门分类</h2>
        <div className="grid grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/search?category=${cat.id}`} className="flex flex-col items-center group">
              <div className="w-16 h-16 rounded-full bg-orange-400 flex items-center justify-center mb-2 shadow-md group-hover:bg-orange-500 transition">
                {iconMap[cat.icon] || <Utensils className="h-8 w-8 text-white" />}
              </div>
              <span className="text-gray-700 font-medium group-hover:text-orange-500">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Merchants */}
      <section>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">猜你喜欢</h2>
            <Link to="/search" className="text-gray-500 hover:text-orange-500 text-sm">查看全部 &gt;</Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {merchants.map((merchant) => {
             const imgs = parseImages(merchant.images);
             const coverImage = imgs.length > 0 ? imgs[0] : 'https://via.placeholder.com/400x300?text=No+Image';
             const isFavorited = favoriteIds.has(merchant.id);
             
             return (
              <Link key={merchant.id} to={`/merchant/${merchant.id}`} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition relative group">
                <div className="h-48 w-full relative">
                  <img src={coverImage} alt={merchant.name} className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => toggleFavorite(e, merchant.id)}
                    className={`absolute top-2 right-2 p-2 rounded-full shadow-sm transition ${
                      isFavorited ? 'bg-white text-red-500' : 'bg-white/80 text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <Heart size={18} className={isFavorited ? 'fill-current' : ''} />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{merchant.name}</h3>
                  </div>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-orange-400">
                       {[...Array(5)].map((_, i) => (
                         <Star key={i} className={`h-4 w-4 ${i < Math.round(merchant.rating) ? 'fill-current' : 'text-gray-300'}`} />
                       ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-500">￥{merchant.avg_price}/人</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                     <span className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded text-xs mr-2">{merchant.category?.name}</span>
                     <MapPin className="h-3 w-3 mr-1" />
                     <span className="truncate">{merchant.address}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;

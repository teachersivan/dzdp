/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MapPin, Phone, Clock, MessageSquare, ThumbsUp, Heart } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const MerchantDetail = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [merchant, setMerchant] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises = [
          api.get(`/merchants/${id}`),
          api.get(`/reviews/merchant/${id}`)
        ];

        if (user) {
          promises.push(api.get(`/merchants/${id}/favorite`));
        }

        const [merchRes, revRes, favRes] = await Promise.all(promises);
        
        setMerchant(merchRes.data.data);
        setFavoriteCount(merchRes.data.data.favorite_count || 0);
        
        // Process reviews to add isLiked property
        const processedReviews = revRes.data.data.map((r: any) => ({
            ...r,
            isLiked: user ? r.review_likes?.some((l: any) => l.user_id === user.id) : false
        }));
        setReviews(processedReviews);

        if (favRes) {
          setIsFavorited(favRes.data.isFavorited);
        }

      } catch (error) {
        console.error('Error fetching detail:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleFavorite = async () => {
    if (!user) {
      alert('请先登录');
      return;
    }

    try {
      // Optimistic update
      setIsFavorited(!isFavorited);
      setFavoriteCount(prev => isFavorited ? prev - 1 : prev + 1);

      const res = await api.post(`/merchants/${id}/favorite`);
      
      // Sync with server response
      setIsFavorited(res.data.isFavorited);
      setFavoriteCount(res.data.favoriteCount);
    } catch (error) {
      console.error('Toggle favorite failed', error);
      // Revert on error
      setIsFavorited(!isFavorited);
      setFavoriteCount(prev => isFavorited ? prev + 1 : prev - 1);
    }
  };

  const handleLike = async (reviewId: string, isLiked: boolean) => {
    if (!user) {
        alert('请先登录');
        return;
    }

    try {
        // Optimistic update
        setReviews(prev => prev.map(r => {
            if (r.id === reviewId) {
                return {
                    ...r,
                    isLiked: !isLiked,
                    like_count: isLiked ? Math.max(0, r.like_count - 1) : r.like_count + 1
                };
            }
            return r;
        }));

        if (isLiked) {
            await api.delete(`/reviews/${reviewId}/like`);
        } else {
            await api.post(`/reviews/${reviewId}/like`);
        }
    } catch (error) {
        console.error('Like failed', error);
        // Revert on error (could be improved)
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

  if (loading) return <div className="text-center py-10">加载中...</div>;
  if (!merchant) return <div className="text-center py-10">商家不存在</div>;

  const images = parseImages(merchant.images);

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-start">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{merchant.name}</h1>
            <button
                onClick={handleFavorite}
                className={`flex flex-col items-center p-2 rounded-lg transition ${
                    isFavorited ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:bg-gray-50'
                }`}
            >
                <Heart className={`h-6 w-6 ${isFavorited ? 'fill-current' : ''}`} />
                <span className="text-xs mt-1">{favoriteCount} 收藏</span>
            </button>
        </div>
        
        <div className="flex items-center mb-4">
          <div className="flex text-orange-400 mr-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-5 w-5 ${i < Math.round(merchant.rating) ? 'fill-current' : 'text-gray-300'}`} />
              ))}
          </div>
          <span className="text-gray-600 mr-4">{merchant.rating} 分</span>
          <span className="text-gray-600">{merchant.review_count} 条评价</span>
          <span className="mx-4 text-gray-300">|</span>
          <span className="text-gray-600">人均 ￥{merchant.avg_price}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6 border-t pt-6">
          <div className="space-y-3 text-sm text-gray-600">
             <div className="flex items-start">
               <MapPin className="h-5 w-5 mr-2 text-gray-400 mt-0.5" />
               <span>{merchant.address}</span>
             </div>
             <div className="flex items-center">
               <Phone className="h-5 w-5 mr-2 text-gray-400" />
               <span>{merchant.phone || '暂无电话'}</span>
             </div>
             <div className="flex items-center">
               <Clock className="h-5 w-5 mr-2 text-gray-400" />
               <span>{merchant.business_hours || '营业时间未知'}</span>
             </div>
          </div>
          
          {/* Images Gallery Preview */}
          <div className="flex gap-2 overflow-x-auto pb-2">
             {images.map((img, i) => (
               <img key={i} src={img} alt="Environment" className="h-32 w-48 object-cover rounded-md flex-shrink-0" />
             ))}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">用户评价 ({reviews.length})</h2>
          <Link 
            to={`/write-review/${merchant.id}`}
            className="flex items-center bg-orange-500 text-white px-4 py-2 rounded-full hover:bg-orange-600 transition"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            写评价
          </Link>
        </div>

        <div className="space-y-6">
           {reviews.map((review) => (
             <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                <div className="flex items-center mb-2">
                  <div className="h-10 w-10 rounded-full bg-gray-200 overflow-hidden mr-3">
                    {/* User Avatar Placeholder */}
                    <div className="flex items-center justify-center h-full text-gray-500">
                      {review.users?.avatar_url ? <img src={review.users.avatar_url} className="w-full h-full object-cover" /> : <UserIcon />}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{review.users?.nickname || '匿名用户'}</div>
                    <div className="flex text-orange-400 text-xs mt-0.5">
                       {[...Array(5)].map((_, i) => (
                         <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                       ))}
                    </div>
                  </div>
                  <div className="ml-auto text-xs text-gray-400">
                    {new Date(review.created_at).toLocaleDateString()}
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed mb-3">{review.content}</p>
                {/* Review Images */}
                {review.images && (
                   <div className="flex gap-2 mb-3">
                      {parseImages(review.images).map((img, i) => (
                        <img key={i} src={img} className="h-24 w-24 object-cover rounded" />
                      ))}
                   </div>
                )}

                {/* Like Button */}
                <div className="flex items-center">
                    <button 
                        onClick={() => handleLike(review.id, review.isLiked)}
                        className={`flex items-center text-sm ${review.isLiked ? 'text-orange-500' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <ThumbsUp className={`h-4 w-4 mr-1 ${review.isLiked ? 'fill-current' : ''}`} />
                        {review.like_count || 0}
                    </button>
                </div>
             </div>
           ))}
           {reviews.length === 0 && <div className="text-gray-500 text-center py-4">暂无评价，快来抢沙发吧！</div>}
        </div>
      </div>
    </div>
  );
};

const UserIcon = () => (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default MerchantDetail;
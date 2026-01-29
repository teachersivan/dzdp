import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import api from '../lib/api';

const WriteReview = () => {
  const { merchantId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return alert('请选择评分');
    if (!content.trim()) return alert('请输入评价内容');

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        merchantId,
        rating,
        content,
        // images: [] // Image upload not implemented yet for simplicity
      });
      alert('评价发布成功！');
      navigate(`/merchant/${merchantId}`);
    } catch (error) {
      console.error('Submit review error:', error);
      alert('发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-sm">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">写评价</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">总体评分</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="focus:outline-none"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`h-8 w-8 ${
                    star <= (hoverRating || rating)
                      ? 'text-orange-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-gray-500 self-center">
              {rating > 0 ? `${rating} 分` : '点击星星评分'}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">评价内容</label>
          <textarea
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
            placeholder="分享你的消费体验，帮助更多人..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-orange-500 text-white py-3 rounded-full hover:bg-orange-600 transition disabled:opacity-50 font-medium"
        >
          {submitting ? '发布中...' : '发布评价'}
        </button>
      </form>
    </div>
  );
};

export default WriteReview;

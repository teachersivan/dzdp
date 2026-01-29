## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Express后端API]
    C --> D[PostgreSQL数据库]
    C --> E[文件存储服务]
    
    subgraph "前端层"
        B
    end
    
    subgraph "后端服务层"
        C
    end
    
    subgraph "数据存储层"
        D
        E
    end
```

## 2. 技术栈描述

* **前端**: React\@18 + Tailwind CSS\@3 + Vite

* **初始化工具**: vite-init

* **后端**: Node.js\@18 + Express\@4

* **数据库**: PostgreSQL\@14

* **文件上传**: Multer + 本地存储/云存储

* **身份验证**: JWT + bcrypt

* **API文档**: Swagger/OpenAPI

## 3. 路由定义

| 路由                        | 用途              |
| ------------------------- | --------------- |
| /                         | 首页，展示热门商家和搜索功能  |
| /search                   | 搜索页面，显示搜索结果     |
| /category/:id             | 分类页面，展示特定分类的商家  |
| /merchant/:id             | 商家详情页，展示商家信息和评价 |
| /login                    | 登录页面            |
| /register                 | 注册页面            |
| /profile                  | 用户个人中心          |
| /write-review/:merchantId | 写评价页面           |
| /admin                    | 后台管理首页          |
| /admin/merchants          | 商家管理页面          |
| /admin/users              | 用户管理页面          |
| /admin/statistics         | 数据统计页面          |

## 4. API定义

### 4.1 用户认证API

**用户注册**

```
POST /api/auth/register
```

请求参数：

| 参数名      | 类型     | 必填 | 描述        |
| -------- | ------ | -- | --------- |
| email    | string | 是  | 用户邮箱      |
| password | string | 是  | 密码（6-20位） |
| nickname | string | 是  | 用户昵称      |
| phone    | string | 否  | 手机号       |

响应：

```json
{
  "success": true,
  "data": {
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "nickname": "用户昵称",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**用户登录**

```
POST /api/auth/login
```

请求参数：

| 参数名      | 类型     | 必填 | 描述   |
| -------- | ------ | -- | ---- |
| email    | string | 是  | 注册邮箱 |
| password | string | 是  | 密码   |

### 4.2 商家API

**获取商家列表**

```
GET /api/merchants
```

查询参数：

| 参数名      | 类型     | 必填 | 描述                                 |
| -------- | ------ | -- | ---------------------------------- |
| category | string | 否  | 分类ID                               |
| area     | string | 否  | 区域                                 |
| sort     | string | 否  | 排序方式（rating, popularity, distance） |
| page     | number | 否  | 页码，默认1                             |
| limit    | number | 否  | 每页数量，默认20                          |

**获取商家详情**

```
GET /api/merchants/:id
```

### 4.3 评价API

**发布评价**

```
POST /api/reviews
```

请求参数：

| 参数名        | 类型     | 必填 | 描述      |
| ---------- | ------ | -- | ------- |
| merchantId | string | 是  | 商家ID    |
| rating     | number | 是  | 评分（1-5） |
| content    | string | 是  | 评价内容    |
| images     | array  | 否  | 图片URL数组 |

**获取商家评价列表**

```
GET /api/reviews/merchant/:merchantId
```

查询参数：

| 参数名   | 类型     | 必填 | 描述                 |
| ----- | ------ | -- | ------------------ |
| sort  | string | 否  | 排序方式（time, rating） |
| page  | number | 否  | 页码，默认1             |
| limit | number | 否  | 每页数量，默认10          |

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端请求] --> B[路由层]
    B --> C[中间件层]
    C --> D[控制器层]
    D --> E[服务层]
    E --> F[数据访问层]
    F --> G[(PostgreSQL)]
    
    subgraph "Express服务器"
        B
        C
        D
        E
        F
    end
    
    C --> H[身份验证]
    C --> I[错误处理]
    C --> J[日志记录]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : saves
    MERCHANT ||--o{ REVIEW : receives
    MERCHANT ||--o{ FAVORITE : bookmarked
    MERCHANT }o--|| CATEGORY : belongs
    REVIEW ||--o{ REVIEW_LIKE : likes
    USER ||--o{ REVIEW_LIKE : gives

    USER {
        uuid id PK
        string email UK
        string password_hash
        string nickname
        string phone
        string avatar_url
        string bio
        string role
        timestamp created_at
        timestamp updated_at
    }
    
    MERCHANT {
        uuid id PK
        string name
        uuid category_id FK
        string address
        string phone
        string business_hours
        decimal avg_price
        decimal rating
        integer review_count
        string description
        string images
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    CATEGORY {
        uuid id PK
        string name
        string icon
        integer sort_order
    }
    
    REVIEW {
        uuid id PK
        uuid user_id FK
        uuid merchant_id FK
        integer rating
        string content
        string images
        integer like_count
        timestamp created_at
        timestamp updated_at
    }
    
    FAVORITE {
        uuid id PK
        uuid user_id FK
        uuid merchant_id FK
        timestamp created_at
    }
    
    REVIEW_LIKE {
        uuid id PK
        uuid review_id FK
        uuid user_id FK
        timestamp created_at
    }
```

### 6.2 数据定义语言

**用户表（users）**

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    bio TEXT,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'merchant', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_nickname ON users(nickname);
```

**商家表（merchants）**

```sql
CREATE TABLE merchants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    category_id UUID NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(50),
    business_hours VARCHAR(100),
    avg_price DECIMAL(10,2),
    rating DECIMAL(3,2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    review_count INTEGER DEFAULT 0,
    description TEXT,
    images JSON,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE INDEX idx_merchants_category ON merchants(category_id);
CREATE INDEX idx_merchants_rating ON merchants(rating DESC);
CREATE INDEX idx_merchants_active ON merchants(is_active);
```

**分类表（categories）**

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(100),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 初始化分类数据
INSERT INTO categories (name, icon, sort_order) VALUES
('美食', 'restaurant', 1),
('购物', 'shopping', 2),
('娱乐', 'entertainment', 3),
('生活服务', 'service', 4),
('酒店', 'hotel', 5);
```

**评价表（reviews）**

```sql
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    merchant_id UUID NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    content TEXT NOT NULL,
    images JSON,
    like_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE
);

CREATE INDEX idx_reviews_user ON reviews(user_id);
CREATE INDEX idx_reviews_merchant ON reviews(merchant_id);
CREATE INDEX idx_reviews_created ON reviews(created_at DESC);
```

**收藏表（favorites）**

```sql
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    merchant_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, merchant_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
```

**评价点赞表（review\_likes）**

```sql
CREATE TABLE review_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL,
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(review_id, user_id),
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_review_likes_review ON review_likes(review_id);
```


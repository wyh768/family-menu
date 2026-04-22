/** 评论 */
export interface Comment {
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createTime: Date
}

/** 动态/帖子 */
export interface Post {
  _id: string
  authorId: string
  authorName: string
  authorAvatar: string
  familyId: string
  content: string
  images: string[]       // 云存储fileID数组
  dishId?: string        // 关联的菜品ID
  dishName?: string      // 关联的菜品名称
  likes: string[]        // 点赞用户ID列表
  comments: Comment[]
  isPublic: boolean      // 是否公开到家庭圈
  createTime: Date
  updateTime?: Date
}

/** 创建动态参数 */
export interface CreatePostParams {
  content: string
  images?: string[]
  dishId?: string
  dishName?: string
  isPublic?: boolean
}

/** 添加评论参数 */
export interface AddCommentParams {
  postId: string
  content: string
}

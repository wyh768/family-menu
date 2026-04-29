<template>
  <view class="container">
    <view class="header">
      <text class="title">家庭灵感圈 🌟</text>
      <text class="subtitle">看看大家今天都在吃什么</text>
    </view>

    <!-- 发布入口 -->
    <view class="publish-entry" @click="showPublishModal = true">
      <text class="publish-icon">✏️</text>
      <text class="publish-text">分享今天的美食...</text>
    </view>

    <!-- 动态列表 -->
    <view class="post-list" v-if="posts.length > 0">
      <view class="post-card" v-for="post in posts" :key="post._id">
        <view class="post-header">
          <image
            v-if="post.authorAvatar"
            class="author-avatar"
            :src="post.authorAvatar"
            mode="aspectFill"
          />
          <view v-else class="avatar-placeholder">
            <text class="avatar-text">{{ post.authorName?.charAt(0) || '?' }}</text>
          </view>
          <view class="user-info">
            <text class="author-name">{{ post.authorName }}</text>
            <text class="post-time">{{ formatTime(post.createTime) }}</text>
          </view>
        </view>

        <text class="post-content">{{ post.content }}</text>

        <!-- 关联菜品 -->
        <view class="linked-dish" v-if="post.dishName" @click="goToDish(post.dishId)">
          <text class="dish-icon">🍲</text>
          <text class="dish-name">{{ post.dishName }}</text>
        </view>

        <!-- 图片 -->
        <view class="post-images" v-if="post.images && post.images.length > 0">
          <image
            v-for="(img, idx) in post.images.slice(0, 3)"
            :key="idx"
            class="post-image"
            :src="img"
            mode="aspectFill"
            @click="previewImage(post.images, idx)"
          />
        </view>

        <!-- 互动区 -->
        <view class="post-actions">
          <view class="action-btn" @click="toggleLike(post)">
            <text class="action-icon">{{ post.likes?.includes(userStore.userInfo?._id || '') ? '❤️' : '🤍' }}</text>
            <text class="action-count">{{ post.likes?.length || 0 }}</text>
          </view>
          <view class="action-btn" @click="showCommentInput(post._id)">
            <text class="action-icon">💬</text>
            <text class="action-count">{{ post.comments?.length || 0 }}</text>
          </view>
        </view>

        <!-- 评论列表 -->
        <view class="comment-list" v-if="post.comments && post.comments.length > 0">
          <view class="comment-item" v-for="(comment, cIdx) in post.comments.slice(0, 3)" :key="cIdx">
            <text class="comment-author">{{ comment.userName }}：</text>
            <text class="comment-content">{{ comment.content }}</text>
          </view>
          <text class="more-comments" v-if="post.comments.length > 3">
            查看更多{{ post.comments.length - 3 }}条评论
          </text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">📝</text>
      <text class="empty-text">还没有动态，快来分享第一篇吧~</text>
    </view>

    <!-- 发布弹窗 -->
    <view class="modal-mask" v-if="showPublishModal" @click="showPublishModal = false">
      <view class="publish-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">发布动态</text>
          <text class="modal-close" @click="showPublishModal = false">×</text>
        </view>

        <view class="modal-body">
          <textarea
            class="content-input"
            v-model="newPostContent"
            placeholder="分享今天的美食..."
            maxlength="500"
          />

          <!-- 图片选择 -->
          <view class="image-picker">
            <view class="image-item" v-for="(img, idx) in newPostImages" :key="idx">
              <image class="preview-image" :src="img" mode="aspectFill" />
              <text class="remove-btn" @click="removeImage(idx)">×</text>
            </view>
            <view class="add-image" v-if="newPostImages.length < 9" @click="choosePostImage">
              <text class="add-icon">+</text>
              <text class="add-text">添加图片</text>
            </view>
          </view>

          <!-- 关联菜品 -->
          <view class="link-dish-section" @click="showDishPicker = true">
            <text class="link-icon">🔗</text>
            <text class="link-text" v-if="linkedDish">{{ linkedDish.name }}</text>
            <text class="link-text placeholder" v-else>关联菜品（可选）</text>
          </view>
        </view>

        <view class="modal-footer">
          <button class="publish-btn" @click="publishPost" :disabled="!canPublish">
            发布
          </button>
        </view>
      </view>
    </view>

    <!-- 评论输入 -->
    <view class="comment-input-bar" v-if="commentingPostId">
      <input
        class="comment-input"
        v-model="commentContent"
        placeholder="写评论..."
        :focus="!!commentingPostId"
        @blur="commentingPostId = ''"
        @confirm="submitComment"
      />
      <button class="send-btn" @click="submitComment">发送</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow, onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useMenuStore } from '@/store/menu'
import { PostService } from '@/services/post.service'
import { UploadService } from '@/services/upload.service'
import { ContentCheckService } from '@/services/content_check.service'
import type { Post, Dish } from '@/types'

const userStore = useUserStore()
const menuStore = useMenuStore()

const posts = ref<Post[]>([])
const showPublishModal = ref(false)
const newPostContent = ref('')
const newPostImages = ref<string[]>([])
const newPostImageFiles = ref<string[]>([])
const linkedDish = ref<Dish | null>(null)
const showDishPicker = ref(false)
const commentingPostId = ref('')
const commentContent = ref('')

const canPublish = computed(() => {
  return newPostContent.value.trim().length > 0 || newPostImages.value.length > 0
})

onShow(() => {
  loadPosts()
})

async function loadPosts() {
  const familyId = userStore.userInfo?.familyId
  if (!familyId) return

  posts.value = await PostService.getPosts(familyId)
}

function formatTime(time: Date | string): string {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`

  return `${date.getMonth() + 1}月${date.getDate()}日`
}

async function choosePostImage() {
  // #ifdef MP-WEIXIN
  try {
    const res = await uni.chooseImage({
      count: 9 - newPostImages.value.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera']
    })

    if (res.tempFilePaths) {
      for (const path of res.tempFilePaths) {
        const imageCheck = await ContentCheckService.checkImage(path)
        if (!imageCheck.pass) {
          uni.showToast({ title: '图片内容不合规', icon: 'none' })
          continue
        }
        if (imageCheck.error) {
          uni.showToast({ title: imageCheck.error, icon: 'none' })
        }
        newPostImages.value.push(path)
        const fileID = await UploadService.uploadPostImage(path)
        if (fileID) {
          newPostImageFiles.value.push(fileID)
        }
      }
    }
  } catch (error) {
    console.error('选择图片失败:', error)
  }
  // #endif
}

function removeImage(index: number) {
  newPostImages.value.splice(index, 1)
  newPostImageFiles.value.splice(index, 1)
}

async function publishPost() {
  if (!canPublish.value || !userStore.userInfo) return

  uni.showLoading({ title: '发布中...' })

  const postId = await PostService.createPost({
    content: newPostContent.value,
    images: newPostImageFiles.value,
    dishId: linkedDish.value?._id,
    dishName: linkedDish.value?.name,
    authorId: userStore.userInfo._id,
    authorName: userStore.userInfo.nickName,
    authorAvatar: userStore.userInfo.avatarUrl,
    familyId: userStore.userInfo.familyId || ''
  })

  uni.hideLoading()

  if (postId) {
    uni.showToast({ title: '发布成功', icon: 'success' })
    showPublishModal.value = false
    newPostContent.value = ''
    newPostImages.value = []
    newPostImageFiles.value = []
    linkedDish.value = null
    loadPosts()
  } else {
    uni.showToast({ title: '发布失败', icon: 'none' })
  }
}

async function toggleLike(post: Post) {
  if (!userStore.userInfo) return

  await PostService.toggleLike(post._id, userStore.userInfo._id)
  loadPosts()
}

function showCommentInput(postId: string) {
  commentingPostId.value = postId
  commentContent.value = ''
}

async function submitComment() {
  if (!commentContent.value.trim() || !commentingPostId.value || !userStore.userInfo) return

  await PostService.addComment({
    postId: commentingPostId.value,
    content: commentContent.value.trim(),
    userId: userStore.userInfo._id,
    userName: userStore.userInfo.nickName,
    userAvatar: userStore.userInfo.avatarUrl
  })

  commentContent.value = ''
  commentingPostId.value = ''
  loadPosts()
}

function previewImage(images: string[], index: number) {
  // #ifdef MP-WEIXIN
  wx.previewImage({
    urls: images,
    current: images[index]
  })
  // #endif
}

function goToDish(dishId?: string) {
  if (dishId) {
    uni.navigateTo({ url: `/pages/dish/detail?id=${dishId}` })
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 16px;
  padding-bottom: 80px;
  min-height: 100vh;
  background-color: #F7F8FA;
}

.header {
  margin-bottom: 16px;

  .title {
    display: block;
    font-size: 22px;
    font-weight: bold;
    color: #222;
  }

  .subtitle {
    font-size: 14px;
    color: #999;
  }
}

.publish-entry {
  background-color: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .publish-icon {
    font-size: 20px;
  }

  .publish-text {
    font-size: 15px;
    color: #999;
  }
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.post-card {
  background-color: #FFFFFF;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);

  .post-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px;

    .author-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background-color: #F0F0F0;
    }

    .avatar-placeholder {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: linear-gradient(135deg, #E8A0B0, #F5A87A);
      display: flex;
      align-items: center;
      justify-content: center;

      .avatar-text {
        color: #FFFFFF;
        font-size: 16px;
        font-weight: bold;
      }
    }

    .user-info {
      display: flex;
      flex-direction: column;
      gap: 2px;

      .author-name {
        font-size: 15px;
        font-weight: 600;
        color: #222;
      }

      .post-time {
        font-size: 12px;
        color: #999;
      }
    }
  }

  .post-content {
    font-size: 15px;
    color: #222;
    line-height: 1.6;
    padding: 0 16px 12px;
  }

  .linked-dish {
    display: flex;
    align-items: center;
    gap: 8px;
    background-color: #FFF8F5;
    padding: 10px 12px;
    border-radius: 12px;
    margin: 0 16px 12px;

    .dish-icon {
      font-size: 16px;
    }

    .dish-name {
      font-size: 14px;
      color: #F5A87A;
      font-weight: 500;
    }
  }

  .post-images {
    display: flex;
    gap: 4px;
    padding: 0 16px 12px;

    .post-image {
      width: calc(33.33% - 3px);
      height: 120px;
      border-radius: 10px;
      background-color: #F0F0F0;
    }
  }

  .post-actions {
    display: flex;
    gap: 24px;
    padding: 14px 16px;
    border-top: 1px solid #F0F0F0;

    .action-btn {
      display: flex;
      align-items: center;
      gap: 6px;

      .action-icon {
        font-size: 18px;
      }

      .action-count {
        font-size: 13px;
        color: #999;
      }
    }
  }

  .comment-list {
    padding: 12px 16px 16px;
    background-color: #F7F8FA;
    border-top: 1px solid #F0F0F0;

    .comment-item {
      margin-bottom: 8px;

      .comment-author {
        font-size: 13px;
        color: #F5A87A;
        font-weight: 500;
      }

      .comment-content {
        font-size: 13px;
        color: #555;
      }
    }

    .more-comments {
      font-size: 12px;
      color: #999;
    }
  }
}

.empty-state {
  padding: 60px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }

  .empty-text {
    font-size: 14px;
    color: #999;
  }
}

// 发布弹窗
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}

.publish-modal {
  width: 100%;
  background-color: #FFFFFF;
  border-radius: 16px 16px 0 0;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #F0F0F0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .modal-title {
    font-size: 17px;
    font-weight: bold;
    color: #222;
  }

  .modal-close {
    font-size: 24px;
    color: #999;
  }
}

.modal-body {
  padding: 16px 20px;
  flex: 1;
  overflow-y: auto;

  .content-input {
    width: 100%;
    height: 120px;
    font-size: 15px;
    padding: 12px;
    background-color: #F7F8FA;
    border-radius: 12px;
    margin-bottom: 16px;
  }

  .image-picker {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;

    .image-item {
      width: 80px;
      height: 80px;
      position: relative;

      .preview-image {
        width: 100%;
        height: 100%;
        border-radius: 10px;
      }

      .remove-btn {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 20px;
        height: 20px;
        background-color: #FF4D4F;
        color: #FFFFFF;
        border-radius: 50%;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    .add-image {
      width: 80px;
      height: 80px;
      background-color: #F7F8FA;
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;

      .add-icon {
        font-size: 24px;
        color: #999;
      }

      .add-text {
        font-size: 12px;
        color: #999;
      }
    }
  }

  .link-dish-section {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background-color: #F7F8FA;
    border-radius: 12px;

    .link-icon {
      font-size: 16px;
    }

    .link-text {
      font-size: 14px;
      color: #222;

      &.placeholder {
        color: #999;
      }
    }
  }
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #F0F0F0;

  .publish-btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
    border-radius: 24px;
    font-size: 16px;

    &[disabled] {
      background-color: #FFB84D;
      color: rgba(255, 255, 255, 0.6);
    }
  }
}

// 评论输入栏
.comment-input-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #FFFFFF;
  padding: 12px 16px;
  display: flex;
  gap: 12px;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);

  .comment-input {
    flex: 1;
    height: 44px;
    background-color: #F7F8FA;
    border-radius: 24px;
    padding: 0 16px;
    font-size: 14px;
  }

  .send-btn {
    width: 70px;
    height: 44px;
    background: linear-gradient(135deg, #E8A0B0, #F5A87A);
    color: #FFFFFF;
    border-radius: 24px;
    font-size: 14px;
  }
}
</style>

<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { initCloud } from '@/services/cloud'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

onLaunch(async () => {
  console.log('App Launch')

  // 初始化微信云开发环境
  initCloud()
  console.log('云开发初始化完成')

  // 先从本地缓存恢复，让页面立刻显示正确状态
  userStore.restoreFromCache()

  // 等待云开发初始化完成
  await new Promise(resolve => setTimeout(resolve, 500))

  // 云端登录刷新最新数据
  try {
    const success = await userStore.login()
    if (success) {
      console.log('自动登录成功:', userStore.userInfo?.nickName)
    } else {
      console.log('自动登录失败，可能是网络问题')
    }
  } catch (error) {
    console.error('自动登录失败:', error)
  }
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
/* 全局公共样式 */
page {
  background-color: #F8F8F8;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 通用卡片样式 */
.card {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

/* 通用按钮样式 */
.btn-primary {
  background-color: #FF8C00;
  color: #FFFFFF;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
}

.btn-primary:active {
  background-color: #E67E00;
}

/* 通用输入框样式 */
.input {
  background-color: #F5F5F5;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 14px;
}

/* 空状态样式 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #999999;
}

.empty-state-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-state-text {
  font-size: 14px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* 安全区域适配 */
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>

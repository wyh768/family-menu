import type { CloudCallParams, CloudResponse } from '@/types'

/** 云环境ID */
const CLOUD_ENV_ID = 'cloud1-1gdswpkc18306d4a'

/**
 * 初始化云开发环境
 */
export function initCloud(): void {
  // #ifdef MP-WEIXIN
  if (wx.cloud) {
    wx.cloud.init({
      env: CLOUD_ENV_ID,
      traceUser: true
    })
  }
  // #endif
}

/**
 * 获取数据库实例
 */
export function getDatabase(): any {
  // #ifdef MP-WEIXIN
  return wx.cloud.database()
  // #endif
  return null
}

/**
 * 调用云函数
 */
export async function callCloud<T = any>(params: CloudCallParams): Promise<CloudResponse<T>> {
  // #ifdef MP-WEIXIN
  try {
    const result = await wx.cloud.callFunction({
      name: params.name,
      data: params.data
    })
    return result.result as CloudResponse<T>
  } catch (error: any) {
    console.error(`云函数 ${params.name} 调用失败:`, error)
    return {
      success: false,
      error: error.errMsg || error.message || '云函数调用失败'
    }
  }
  // #endif
  return { success: false, error: '非微信小程序环境' }
}

/**
 * 上传文件到云存储，返回永久fileID
 * 读取数据时通过 resolveCloudUrls 将 fileID 转为可公开访问的临时链接
 */
export async function uploadFile(cloudPath: string, filePath: string): Promise<string | null> {
  // #ifdef MP-WEIXIN
  try {
    const result = await wx.cloud.uploadFile({
      cloudPath,
      filePath
    })
    return result.fileID
  } catch (error: any) {
    console.error('文件上传失败:', error)
    return null
  }
  // #endif
  return null
}

/**
 * 将 cloud:// fileID 转为可公开访问的临时HTTP链接
 * 通过云函数解析（客户端getTempFileURL也受安全规则限制，云函数有完整权限）
 */
export async function resolveCloudUrls(urls: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>()
  const cloudUrls = urls.filter(u => u && u.startsWith('cloud://'))

  if (cloudUrls.length === 0) return result

  // #ifdef MP-WEIXIN
  try {
    const res = await callCloud<Record<string, string>>({
      name: 'resolve_urls',
      data: { fileIds: cloudUrls }
    })

    if (res.success && res.data) {
      for (const [fileID, tempURL] of Object.entries(res.data)) {
        result.set(fileID, tempURL)
      }
    }
  } catch (error) {
    console.error('解析云存储URL失败:', error)
  }
  // #endif

  return result
}

/**
 * 删除云存储文件
 */
export async function deleteFile(fileIDs: string[]): Promise<boolean> {
  // #ifdef MP-WEIXIN
  try {
    await wx.cloud.deleteFile({
      fileList: fileIDs
    })
    return true
  } catch (error: any) {
    console.error('文件删除失败:', error)
    return false
  }
  // #endif
  return false
}

/**
 * 获取服务器时间
 */
export function serverDate(): any {
  // #ifdef MP-WEIXIN
  return wx.cloud.database().serverDate()
  // #endif
  return new Date()
}
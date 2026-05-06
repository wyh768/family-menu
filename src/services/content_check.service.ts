import { callCloud } from './cloud'

interface ContentCheckResult {
  pass: boolean
  error?: string
}

export class ContentCheckService {
  static async checkText(content: string): Promise<ContentCheckResult> {
    // #ifdef MP-WEIXIN
    try {
      const result = await callCloud<{ pass: boolean }>({
        name: 'content_check',
        data: { content, type: 'text' }
      })

      if (result.success) {
        return {
          pass: result.data?.pass === true,
          error: result.data?.pass === true ? undefined : '内容包含不合规文字'
        }
      }

      // 云函数调用失败时，不直接判定为不合规，返回pass=true让用户可以继续操作
      return { pass: true, error: '审核服务暂时不可用，已跳过审核' }
    } catch (error) {
      console.error('文本审核异常:', error)
      return { pass: true, error: '审核服务暂时不可用，已跳过审核' }
    }
    // #endif
    return { pass: true }
  }

  static async checkImage(filePath: string): Promise<ContentCheckResult> {
    // #ifdef MP-WEIXIN
    try {
      const fs = wx.getFileSystemManager()
      const base64 = fs.readFileSync(filePath, 'base64') as string

      // 根据文件后缀判断格式
      const ext = filePath.split('.').pop()?.toLowerCase() || 'jpg'
      const format = ext === 'png' ? 'png' : ext === 'webp' ? 'webp' : 'jpg'

      const result = await callCloud<{ pass: boolean }>({
        name: 'content_check',
        data: { content: base64, type: 'image', format }
      })

      if (result.success) {
        return {
          pass: result.data?.pass === true,
          error: result.data?.pass === true ? undefined : '图片内容不合规'
        }
      }

      // API调用失败时，不直接判定为不合规，返回pass=true让用户可以继续操作
      return { pass: true, error: '审核服务暂时不可用，已跳过审核' }
    } catch (error) {
      console.error('图片审核异常:', error)
      return { pass: true, error: '审核服务暂时不可用，已跳过审核' }
    }
    // #endif
    return { pass: true }
  }
}
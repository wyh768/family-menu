import { callCloud } from './cloud'

interface ContentCheckResult {
  pass: boolean
  error?: string
}

export class ContentCheckService {
  static async checkText(content: string): Promise<ContentCheckResult> {
    // #ifdef MP-WEIXIN
    const result = await callCloud<{ pass: boolean }>({
      name: 'content_check',
      data: { content, type: 'text' }
    })
    return {
      pass: result.success && result.data?.pass === true,
      error: result.error
    }
    // #endif
    return { pass: true }
  }

  static async checkImage(filePath: string): Promise<ContentCheckResult> {
    // #ifdef MP-WEIXIN
    const fs = wx.getFileSystemManager()
    const base64 = fs.readFileSync(filePath, 'base64') as string
    const result = await callCloud<{ pass: boolean }>({
      name: 'content_check',
      data: { content: base64, type: 'image' }
    })
    return {
      pass: result.success && result.data?.pass === true,
      error: result.error
    }
    // #endif
    return { pass: true }
  }
}
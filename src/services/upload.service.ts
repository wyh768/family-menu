import { uploadFile } from './cloud'

export class UploadService {
  /**
   * 上传菜品图片
   */
  static async uploadDishImage(filePath: string): Promise<string | null> {
    const ext = filePath.split('.').pop() || 'jpg'
    const cloudPath = `dishes/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${ext}`
    return await uploadFile(cloudPath, filePath)
  }

  /**
   * 上传动态图片
   */
  static async uploadPostImage(filePath: string): Promise<string | null> {
    const ext = filePath.split('.').pop() || 'jpg'
    const cloudPath = `posts/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${ext}`
    return await uploadFile(cloudPath, filePath)
  }

  /**
   * 上传头像
   */
  static async uploadAvatar(filePath: string): Promise<string | null> {
    const ext = filePath.split('.').pop() || 'jpg'
    const cloudPath = `avatars/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${ext}`
    return await uploadFile(cloudPath, filePath)
  }

  /**
   * 批量上传图片
   */
  static async uploadImages(filePaths: string[], type: 'dish' | 'post' | 'avatar' = 'dish'): Promise<string[]> {
    const results: string[] = []

    for (const filePath of filePaths) {
      let fileID: string | null = null

      switch (type) {
        case 'dish':
          fileID = await this.uploadDishImage(filePath)
          break
        case 'post':
          fileID = await this.uploadPostImage(filePath)
          break
        case 'avatar':
          fileID = await this.uploadAvatar(filePath)
          break
      }

      if (fileID) {
        results.push(fileID)
      }
    }

    return results
  }
}

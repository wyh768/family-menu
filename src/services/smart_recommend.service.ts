import { callCloud } from './cloud'
import type { Meal } from '@/types'

interface RecommendResult {
  name: string
  displayName: string
  dishId: string
  dishName: string
  dishImage: string
}

export class SmartRecommendService {
  static async getRecommendations(familyId: string, date: string): Promise<RecommendResult[]> {
    // #ifdef MP-WEIXIN
    const result = await callCloud<RecommendResult[]>({
      name: 'smart_recommend',
      data: { familyId, date }
    })

    if (result.success && result.data) {
      return result.data
    }
    throw new Error(result.error || '推荐生成失败')
    // #endif
    return []
  }
}
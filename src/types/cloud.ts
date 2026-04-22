/** 云函数通用响应 */
export interface CloudResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  errMsg?: string
}

/** 云函数调用参数 */
export interface CloudCallParams {
  name: string
  data?: Record<string, any>
}

/** 数据库查询结果 */
export interface DbQueryResult<T> {
  data: T[]
  errMsg: string
}

/** 数据库添加结果 */
export interface DbAddResult {
  _id: string
  errMsg: string
}

/** 数据库更新结果 */
export interface DbUpdateResult {
  stats: {
    updated: number
  }
  errMsg: string
}

/** 数据库删除结果 */
export interface DbRemoveResult {
  stats: {
    removed: number
  }
  errMsg: string
}

/** 文件上传结果 */
export interface UploadResult {
  fileID: string
  errMsg: string
}

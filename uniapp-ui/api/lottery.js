
import request from '@/utils/request'

// api地址
const api = {
  info: 'clientApi/lottery/info',
  draw: 'clientApi/lottery/draw',
  myRecord: 'clientApi/lottery/myRecord',
  prizeList: 'clientApi/lottery/prizeList'
}

// 当前店铺抽奖活动信息（剩余机会、转盘奖品、规则）
export const info = (param, option) => {
  const options = {
    isPrompt: true,
    load: true,
    ...option
  }
  return request.get(api.info, param, options)
}

// 抽奖
export const draw = (param, option) => {
  const options = {
    isPrompt: true,
    load: true,
    ...option
  }
  return request.post(api.draw, param, options)
}

// 我的抽奖记录
export const myRecord = (param, option) => {
  const options = {
    isPrompt: true,
    load: false,
    ...option
  }
  return request.get(api.myRecord, param, options)
}

// 转盘奖品列表
export const prizeList = (param, option) => {
  const options = {
    isPrompt: true,
    load: false,
    ...option
  }
  return request.get(api.prizeList, param, options)
}

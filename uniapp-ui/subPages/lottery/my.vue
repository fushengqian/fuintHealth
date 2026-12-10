<template>
  <view class="my-prize-page">
    <view class="tabs">
      <view
        class="tab"
        v-for="(tab, index) in tabs"
        :key="index"
        :class="{ active: activeTab === index }"
        @click="switchTab(index)"
      >
        {{ tab.name }}
      </view>
    </view>

    <view class="prize-list">
      <view class="prize-item" v-for="(item, index) in list" :key="index">
        <view class="prize-icon">{{ typeIcon(item.prizeType, item.isWin) }}</view>
        <view class="prize-main">
          <view class="prize-name">{{ item.isWin === 'Y' ? item.prizeName : '谢谢参与' }}</view>
          <view class="prize-time">{{ formatTime(item.createTime) }}</view>
          <view class="prize-sn" v-if="item.awardSn">领奖凭证号：{{ item.awardSn }}</view>
        </view>
        <view class="prize-status" :class="statusClass(item)">
          {{ statusText(item) }}
        </view>
      </view>

      <view class="loading-text" v-if="loading">加载中...</view>
      <view class="empty" v-if="!loading && list.length === 0">
        <view class="empty-icon">🎁</view>
        <view class="empty-text">暂无抽奖记录</view>
      </view>
      <view class="no-more" v-if="!loading && list.length > 0 && noMore">没有更多了</view>
    </view>
  </view>
</template>

<script>
import * as lotteryApi from '@/api/lottery'

export default {
  data() {
    return {
      tabs: [
        { name: '全部', value: '' },
        { name: '已中奖', value: 'Y' },
        { name: '未中奖', value: 'N' }
      ],
      activeTab: 0,
      list: [],
      page: 1,
      pageSize: 20,
      loading: false,
      noMore: false
    }
  },
  onLoad() {
    this.getList(true)
  },
  onPullDownRefresh() {
    this.getList(true, () => {
      uni.stopPullDownRefresh()
    })
  },
  onReachBottom() {
    if (this.noMore || this.loading) return
    this.page++
    this.getList(false)
  },
  methods: {
    switchTab(index) {
      this.activeTab = index
      this.getList(true)
    },
    getList(reset, callback) {
      if (this.loading) return
      if (reset) {
        this.page = 1
        this.noMore = false
        this.list = []
      }
      this.loading = true
      const param = {
        page: this.page,
        pageSize: this.pageSize
      }
      const tabValue = this.tabs[this.activeTab].value
      if (tabValue) {
        param.isWin = tabValue
      }
      lotteryApi.myRecord(param).then((res) => {
        const data = (res && res.data) || {}
        const content = data.content || []
        this.list = reset ? content : this.list.concat(content)
        this.noMore = content.length < this.pageSize
        this.loading = false
        if (callback) callback()
      }).catch(() => {
        this.loading = false
        if (callback) callback()
      })
    },
    typeIcon(type, isWin) {
      if (isWin !== 'Y') return '🍀'
      if (type === 'P') return '⭐'
      if (type === 'B') return '💰'
      if (type === 'C') return '🎫'
      if (type === 'G') return '🎁'
      return '🎉'
    },
    statusText(item) {
      if (item.isWin !== 'Y') return '未中奖'
      if (item.sendStatus === 'S') return '已发放'
      if (item.sendStatus === 'F') return '发放失败'
      return '待领取'
    },
    statusClass(item) {
      if (item.isWin !== 'Y') return 'grey'
      if (item.sendStatus === 'S') return 'green'
      if (item.sendStatus === 'F') return 'red'
      return 'orange'
    },
    formatTime(time) {
      if (!time) return ''
      const date = new Date(Number(time) || time)
      if (isNaN(date.getTime())) return ''
      const pad = (num) => (num < 10 ? '0' + num : num)
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
        ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes())
    }
  }
}
</script>

<style lang="scss" scoped>
.my-prize-page {
  min-height: 100vh;
  background: #f7f7f7;
  padding-bottom: 40rpx;
}
.tabs {
  display: flex;
  background: #fff;
  padding: 0 24rpx;
  position: sticky;
  top: 0;
  z-index: 10;
  .tab {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    font-size: 28rpx;
    color: #666;
    position: relative;
    &.active {
      color: #ff5b57;
      font-weight: bold;
      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 8rpx;
        width: 48rpx;
        height: 6rpx;
        margin-left: -24rpx;
        border-radius: 3rpx;
        background: #ff5b57;
      }
    }
  }
}
.prize-list {
  padding: 24rpx;
}
.prize-item {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  .prize-icon {
    width: 88rpx;
    height: 88rpx;
    border-radius: 50%;
    background: #fff5e6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 44rpx;
    margin-right: 20rpx;
  }
  .prize-main {
    flex: 1;
    overflow: hidden;
    .prize-name {
      font-size: 30rpx;
      color: #333;
      font-weight: bold;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .prize-time {
      margin-top: 8rpx;
      font-size: 22rpx;
      color: #999;
    }
    .prize-sn {
      margin-top: 4rpx;
      font-size: 22rpx;
      color: #ff8a00;
    }
  }
  .prize-status {
    font-size: 24rpx;
    padding: 6rpx 16rpx;
    border-radius: 20rpx;
    &.green {
      color: #67c23a;
      background: #f0f9eb;
    }
    &.orange {
      color: #e6a23c;
      background: #fdf6ec;
    }
    &.red {
      color: #f56c6c;
      background: #fef0f0;
    }
    &.grey {
      color: #999;
      background: #f4f4f5;
    }
  }
}
.loading-text,
.no-more {
  text-align: center;
  font-size: 24rpx;
  color: #999;
  padding: 20rpx 0;
}
.empty {
  margin-top: 160rpx;
  text-align: center;
  .empty-icon {
    font-size: 96rpx;
  }
  .empty-text {
    margin-top: 20rpx;
    font-size: 26rpx;
    color: #999;
  }
}
</style>

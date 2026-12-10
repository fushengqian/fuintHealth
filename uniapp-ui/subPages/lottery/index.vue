<template>
  <view class="lottery-page">
    <!-- 活动头部 -->
    <view class="header-card">
      <view class="activity-name">{{ activity.name || '大转盘抽奖' }}</view>
      <view class="chance-line">
        剩余抽奖机会：<text class="chance-num">{{ remainChance }}</text> 次
      </view>
      <view class="tip-line" v-if="activity.minPayAmount > 0">
        单笔订单实付满 {{ activity.minPayAmount }} 元，可获 {{ activity.perOrderTimes || 1 }} 次抽奖机会
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty" v-if="statusFlag === 'N'">
      <image class="empty-image" src="/static/empty.png" mode="widthFix"></image>
      <view class="empty-text">当前店铺暂无进行中的抽奖活动</view>
      <view class="empty-sub">敬请期待</view>
    </view>

    <!-- 转盘 -->
    <view class="wheel-wrap" v-else>
      <view class="wheel-outer">
        <view class="wheel" :style="wheelStyle">
          <view
            class="slot"
            v-for="(slot, index) in wheelPrizes"
            :key="index"
            :style="slotStyle(index)"
          >
            <image v-if="slot.img" class="slot-img" :src="slot.img" mode="aspectFit"></image>
            <view v-else class="slot-placeholder">
              <i class="iconfont" :class="slotIcon(slot)"></i>
            </view>
            <view class="slot-name">{{ slot.name }}</view>
          </view>
        </view>
        <!-- 指针 -->
        <view class="pointer"></view>
        <!-- 抽奖按钮 -->
        <view class="draw-btn" :class="{ disabled: spinning || remainChance <= 0 }" @click="startDraw">
          <text class="draw-text">{{ spinning ? '抽奖中' : '抽奖' }}</text>
        </view>
      </view>
      <view class="wheel-tip" v-if="remainChance <= 0 && !spinning">暂无抽奖机会，先去下个单吧~</view>
    </view>

    <!-- 底部操作 -->
    <view class="footer-actions">
      <view class="action-btn" @click="showRule = true">活动规则</view>
      <view class="action-btn primary" @click="toMyPrize">我的奖品</view>
    </view>

    <!-- 规则弹层 -->
    <view class="mask" v-if="showRule" @click="showRule = false">
      <view class="rule-box" @click.stop>
        <view class="rule-title">活动规则</view>
        <scroll-view scroll-y class="rule-content">
          <text class="rule-text">{{ activity.ruleText || '暂无规则说明' }}</text>
        </scroll-view>
        <view class="rule-close" @click="showRule = false">我知道了</view>
      </view>
    </view>

    <!-- 中奖结果弹层 -->
    <view class="mask" v-if="showResult" @click="showResult = false">
      <view class="result-box" @click.stop>
        <view class="result-icon">{{ isWin ? '🎉' : '🍀' }}</view>
        <view class="result-title">{{ isWin ? '恭喜中奖' : '谢谢参与' }}</view>
        <view class="result-prize" v-if="isWin">{{ resultPrize }}
          <text v-if="awardSn" class="result-sn">凭证号：{{ awardSn }}</text>
        </view>
        <view class="result-sub" v-else>{{ activity.notWinTip || '未中奖，再接再厉' }}</view>
        <view class="result-actions">
          <view class="result-btn" @click="showResult = false">继续抽奖</view>
          <view class="result-btn primary" @click="toMyPrize">查看奖品</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import * as lotteryApi from '@/api/lottery'

export default {
  data() {
    return {
      statusFlag: 'A',
      activity: {},
      remainChance: 0,
      wheelPrizes: [],
      spinning: false,
      rotateDeg: 0,
      showRule: false,
      showResult: false,
      isWin: false,
      resultPrize: '',
      awardSn: ''
    }
  },
  computed: {
    wheelStyle() {
      return `transform: rotate(${this.rotateDeg}deg);`
    }
  },
  onShow() {
    this.getInfo()
  },
  methods: {
    getInfo() {
      lotteryApi.info({}).then((res) => {
        const data = (res && res.data) || {}
        this.statusFlag = data.statusFlag || 'N'
        if (this.statusFlag === 'A') {
          this.activity = data.activity || {}
          this.remainChance = data.remainChance || 0
          this.wheelPrizes = data.wheelPrizes || []
          if (this.activity.name) {
            uni.setNavigationBarTitle({ title: this.activity.name })
          }
        }
      }).catch(() => {})
    },
    slotStyle(index) {
      const deg = index * 45
      return `transform: rotate(${deg}deg) translateY(-215rpx) rotate(${-deg}deg);`
    },
    slotIcon(slot) {
      if (slot.type === 'P') return '⭐'
      if (slot.type === 'B') return '💰'
      if (slot.type === 'C') return '🎫'
      if (slot.type === 'G') return '🎁'
      return '🍀'
    },
    startDraw() {
      if (this.spinning) return
      if (this.remainChance <= 0) {
        uni.showToast({ title: '抽奖机会不足', icon: 'none' })
        return
      }
      if (!this.activity.id) return
      this.spinning = true
      lotteryApi.draw({ activityId: this.activity.id }).then((res) => {
        const data = (res && res.data) || {}
        const record = data.record || {}
        const stopIndex = Number(data.stopIndex || 0)
        // 先把当前角度归一化，再算增量，避免多次抽奖时角度误差累积（否则第2次起指针就会错位）
        const current = ((this.rotateDeg % 360) + 360) % 360
        const target = (360 - stopIndex * 45) % 360
        const delta = (target - current + 360) % 360
        this.rotateDeg += 360 * 5 + delta
        setTimeout(() => {
          this.spinning = false
          this.remainChance = Math.max(this.remainChance - 1, 0)
          this.isWin = record.isWin === 'Y'
          this.resultPrize = record.prizeName || ''
          this.awardSn = record.awardSn || ''
          this.showResult = true
        }, 4200)
      }).catch(() => {
        this.spinning = false
      })
    },
    toMyPrize() {
      this.showResult = false
      uni.navigateTo({ url: '/subPages/lottery/my' })
    }
  }
}
</script>

<style lang="scss" scoped>
.lottery-page {
  min-height: 100vh;
  padding: 24rpx 24rpx 180rpx;
  box-sizing: border-box;
  background: linear-gradient(180deg, #fff5e6 0%, #fffaf2 40%, #f7f7f7 100%);
}
.header-card {
  text-align: center;
  padding: 24rpx 0 8rpx;
  .activity-name {
    font-size: 40rpx;
    font-weight: bold;
    color: #ff5b57;
  }
  .chance-line {
    margin-top: 12rpx;
    font-size: 26rpx;
    color: #666;
    .chance-num {
      color: #ff5b57;
      font-size: 34rpx;
      font-weight: bold;
      padding: 0 6rpx;
    }
  }
  .tip-line {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #999;
  }
}
.empty {
  margin-top: 100rpx;
  text-align: center;
  .empty-image {
    width: 320rpx;
    display: block;
    margin: 0 auto;
  }
  .empty-text {
    margin-top: 24rpx;
    font-size: 28rpx;
    color: #999;
  }
  .empty-sub {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #ccc;
  }
}
.wheel-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 40rpx;
}
.wheel-outer {
  position: relative;
  width: 640rpx;
  height: 640rpx;
  border-radius: 50%;
  background: #ffd97a;
  box-shadow: 0 12rpx 40rpx rgba(255, 122, 66, 0.35);
  .wheel {
    position: absolute;
    left: 20rpx;
    top: 20rpx;
    width: 600rpx;
    height: 600rpx;
    border-radius: 50%;
    background: #fff;
    transition: transform 4s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .slot {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 150rpx;
    height: 150rpx;
    margin: -75rpx 0 0 -75rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .slot-img {
      width: 64rpx;
      height: 64rpx;
    }
    .slot-placeholder {
      font-size: 44rpx;
      color: #ff8a00;
    }
    .slot-name {
      margin-top: 6rpx;
      font-size: 20rpx;
      color: #666;
      text-align: center;
      max-width: 140rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .pointer {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0;
    height: 0;
    margin: -300rpx 0 0 -18rpx;
    border-left: 18rpx solid transparent;
    border-right: 18rpx solid transparent;
    border-top: 48rpx solid #ff5b57;
    z-index: 10;
  }
  .draw-btn {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 170rpx;
    height: 170rpx;
    margin: -85rpx 0 0 -85rpx;
    border-radius: 50%;
    background: linear-gradient(180deg, #ff8a00, #ff5b57);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 11;
    box-shadow: 0 8rpx 20rpx rgba(255, 91, 87, 0.4);
    .draw-text {
      color: #fff;
      font-size: 34rpx;
      font-weight: bold;
    }
    &.disabled {
      opacity: 0.6;
    }
  }
}
.wheel-tip {
  margin-top: 28rpx;
  font-size: 24rpx;
  color: #999;
}
.footer-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  .action-btn {
    flex: 1;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    border-radius: 40rpx;
    font-size: 28rpx;
    color: #ff5b57;
    border: 1rpx solid #ff5b57;
    &:first-child {
      margin-right: 24rpx;
    }
    &.primary {
      background: linear-gradient(90deg, #ff8a00, #ff5b57);
      color: #fff;
      border: none;
    }
  }
}
.mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rule-box {
  width: 600rpx;
  max-height: 70vh;
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  .rule-title {
    font-size: 32rpx;
    font-weight: bold;
    text-align: center;
    color: #333;
  }
  .rule-content {
    margin-top: 24rpx;
    flex: 1;
    max-height: 50vh;
    .rule-text {
      font-size: 26rpx;
      color: #666;
      line-height: 1.7;
      white-space: pre-wrap;
    }
  }
  .rule-close {
    margin-top: 24rpx;
    height: 76rpx;
    line-height: 76rpx;
    text-align: center;
    border-radius: 38rpx;
    background: linear-gradient(90deg, #ff8a00, #ff5b57);
    color: #fff;
    font-size: 28rpx;
  }
}
.result-box {
  width: 560rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 32rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  .result-icon {
    font-size: 96rpx;
  }
  .result-title {
    margin-top: 16rpx;
    font-size: 36rpx;
    font-weight: bold;
    color: #ff5b57;
  }
  .result-prize {
    margin-top: 16rpx;
    font-size: 30rpx;
    color: #333;
    text-align: center;
    .result-sn {
      display: block;
      margin-top: 8rpx;
      font-size: 22rpx;
      color: #999;
    }
  }
  .result-sub {
    margin-top: 16rpx;
    font-size: 26rpx;
    color: #999;
  }
  .result-actions {
    margin-top: 36rpx;
    display: flex;
    width: 100%;
    .result-btn {
      flex: 1;
      height: 76rpx;
      line-height: 76rpx;
      text-align: center;
      border-radius: 38rpx;
      font-size: 28rpx;
      color: #ff5b57;
      border: 1rpx solid #ff5b57;
      &:first-child {
        margin-right: 20rpx;
      }
      &.primary {
        background: linear-gradient(90deg, #ff8a00, #ff5b57);
        color: #fff;
        border: none;
      }
    }
  }
}
</style>

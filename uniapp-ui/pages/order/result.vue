<template>
  <view :style="themeVars" class="container">
      <view class="success">
        <view v-if="isSuccess" class="result">
           <image class="icon" src='/static/pay/success.png'></image>
           <text class="text" v-if="message && message != undefined">{{ message }}</text>           <text class="text" v-if="!message || message == undefined">恭喜，支付成功！</text>
        </view>
        <view v-if="!isSuccess" class="result">
           <image class="icon" src='/static/pay/fail.png'></image>
           <text class="text" v-if="message && message != undefined" style="color:#888888;">支付失败：{{ message }}</text>
           <text class="text" v-if="!message || message == undefined" style="color:#888888;">哎呀，支付失败啦~</text>
        </view>
        <view class="options">
            <view class="to-home" @click="toHome()"><text class="iconfont icon-home"></text>返回首页</view>
            <view class="to-order" @click="toOrderInfo()"><text class="iconfont icon-form"></text>查看订单</view>
        </view>
        <view v-if="isSuccess && showLottery" class="lottery-entry" @click="goLottery()">
          <view class="lottery-icon">🎁</view>
          <view class="lottery-text">
            <view class="lottery-title">恭喜获得抽奖机会</view>
            <view class="lottery-desc">点击参与大转盘，赢取好礼</view>
          </view>
          <view class="lottery-arrow">去抽奖</view>
        </view>
      </view>
      <block>
          <Goods ref="mescrollItem" :itemStyle="goodsStyle" :params="goodsParams"/>
      </block>
  </view>
</template>

<script>
  import Goods from '@/components/page/goods'
  import * as Api from '@/api/page'
  import * as OrderApi from '@/api/order'
  import * as MessageApi from '@/api/message'
  import * as lotteryApi from '@/api/lottery'

  import MescrollCompMixin from "@/components/mescroll-uni/mixins/mescroll-comp.js"
  export default {
    mixins: [MescrollCompMixin],
    components: {
       Goods
    },
    data() {
      return {
        orderId: 0,
        orderInfo: null,
        isLoading: true,
        isSuccess: false,
        message: '',
        showLottery: false,
        goodsStyle: {
                "background": "#F6F6F6",
                "display": "list",
                "column": 1,
                "show": ["goodsName", "goodsPrice", "linePrice", "sellingPoint", "goodsSales"]
        },
        goodsParams: {
                "source": "auto",
                "auto": {
                    "category": 0,
                    "goodsSort": "all",
                    "showNum": 40
                }
        }
      }
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        // 当前页面参数
        this.orderId = options.orderId ? options.orderId : 0
        this.message = options.message ? options.message : ''
        this.getOrderDetail();
    },

    methods: {
      /**
       * 检查抽奖入口：有进行中的活动且用户有剩余抽奖机会才显示
       */
      checkLottery() {
        lotteryApi.info({}, { isPrompt: false, load: false }).then((res) => {
          const data = (res && res.data) || {}
          this.showLottery = data.statusFlag === 'A' && Number(data.remainChance || 0) > 0
        }).catch(() => {
          this.showLottery = false
        })
      },

      /**
       * 跳转抽奖页
       */
      goLottery() {
        uni.navigateTo({ url: '/subPages/lottery/index' })
      },


      /**
       * 去首页
       * */
      toHome() {
        const app = this
        // #ifdef MP-WEIXIN
        MessageApi.getSubTemplate({keys: "orderCreated,deliverGoods"}).then(result => {
            const templateIds = result.data
            wx.requestSubscribeMessage({tmplIds: templateIds, 
                success(res) {
                    console.log("调用成功！")
                }, fail(res) {
                    console.log("调用失败:", res)
                }, complete() {
                    app.$navTo('pages/index/index')
                }
            })
        })
        // #endif
        // #ifndef MP-WEIXIN
           app.$navTo('pages/index/index')
        // #endif
      },
      
      /**
       * 去订单详情
       * */
      toOrderInfo() {    
        const app = this
        // #ifdef MP-WEIXIN
        MessageApi.getSubTemplate({keys: "orderCreated,deliverGoods"}).then(result => {
            const templateIds = result.data
            wx.requestSubscribeMessage({tmplIds: templateIds, 
                success(res) {
                    console.log("调用成功！")
                }, fail(res) {
                    console.log("调用失败:", res)
                }, complete() {
                    app.$navTo('pages/order/detail?orderId=' + app.orderId)
                }
            })
        })
        // #endif
        // #ifndef MP-WEIXIN
           app.$navTo('pages/order/detail?orderId=' + app.orderId)
        // #endif
      },
      getOrderDetail() {
        const app = this
        app.isLoading = true
        OrderApi.detail(app.orderId)
          .then(result => {
              app.isSuccess = result.data.payStatus === 'B' ? true : false;
              if (app.isSuccess) {
                  app.message = "支付成功！";
              }
              if (result.data.payType == 'STORE') {
                  app.isSuccess = true;
                  app.message = "订单已提交！";
              }
              app.isLoading = false;
              if (app.isSuccess) {
                  app.checkLottery();
              }
          })
      },
    }
  }
</script>

<style lang="scss" scoped>
      .success {
        width: 100%;
        text-align: center;
        margin-top: 60rpx;
        margin-bottom: 80rpx;
        .result {
            font-size: 35rpx;
            text-align: center;
            padding: 10rpx;
            height: 70rpx;
            .icon {
                width: 55rpx;
                height: 55rpx;
                display: inline-block;
                box-sizing: border-box;
                vertical-align: middle; 
            }
            .text {
                text-align: center;
                height: 100%;
                display: inline-block;
                box-sizing: border-box;
                vertical-align: middle;
                color: #00B83F;
                margin-left: 10rpx;
                font-weight: bold;
            }
        }
        .options {
            margin-top: 0rpx;
            text-align: center;
            display: flex;
            align-items: center;
            flex-direction:row;
            padding: 50rpx 100rpx 60rpx 100rpx;
            .to-home,.to-order {
              margin: 0 auto;
              font-size: 28rpx;
              height: 72rpx;
              line-height: 72rpx;
              text-align: center;
              color: #888;
              border-radius: 72rpx;
              width: 240rpx;
              background: #fff;
              border: solid 1rpx #888;
              float: left;
            }
            .iconfont {
                font-weight: bold;
                margin-right: 5rpx;
            }
        }
      }
      .lottery-entry {
        display: flex;
        align-items: center;
        margin: 0 30rpx;
        padding: 24rpx 28rpx;
        background: linear-gradient(90deg, #fff7e6, #fff1d6);
        border: 1rpx solid #ffe0a3;
        border-radius: 16rpx;
        .lottery-icon {
          font-size: 56rpx;
          line-height: 1;
          margin-right: 20rpx;
        }
        .lottery-text {
          flex: 1;
          text-align: left;
          .lottery-title {
            font-size: 30rpx;
            font-weight: bold;
            color: #a86200;
          }
          .lottery-desc {
            font-size: 24rpx;
            color: #b98b47;
            margin-top: 6rpx;
          }
        }
        .lottery-arrow {
          font-size: 26rpx;
          color: #fff;
          background: var(--fuint-theme, #e6a23c);
          padding: 12rpx 24rpx;
          border-radius: 30rpx;
          white-space: nowrap;
        }
      }
      .attention {
        width: 100%;
        text-align: center;
        margin-top: 14rpx;
      }
</style>

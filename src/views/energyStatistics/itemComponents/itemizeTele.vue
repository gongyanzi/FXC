<template>
  <div class="sysEnergy">
    <title-card :titles="'分项'+(filterData.energyName?'用'+filterData.energyName:'')+'排名'" @onDownload="onDownload"
      style="padding: 16px 16px 0;">
      <template slot="amplify">
        <title-card :titles="'分项'+(filterData.energyName?'用'+filterData.energyName:'')+'排名'" 
        :downLoad="false" :amplify="false"></title-card>
        <div class="energyCont bigEne scrollWarrp" v-if="dataList.length > 0">
          <div class="nav bigN" v-for="item in dataList" :key="item.index">
            <div class="header">
              <div class="header-left">
                <div class="indexs">{{ item.index }}</div>
                <div class="title">{{ item.energySubName }}</div>
              </div>
              <div class="standard">{{ item.totalEnergy }}{{ item.totalEnergyUnit }}</div>
            </div>
            <div class="line bigLine">
              <span>{{(Number(item.rate) * 100)==0?"":(Number(item.rate) * 100).toFixed(2)+"%"}}</span>
              <div class="line_num" :style="'width: '+widthNum(item,840)+'px'"></div>
              <div class="line_nodata" :style="'width: '+(840-widthNum(item,840))+'px'"></div>
            </div>
          </div>
        </div>
        <div class="nodata" v-else>
          暂无数据</div>
      </template>
    </title-card>
    <div v-loading="loading">
      <div class="energyCont scrollWarrp" v-if="dataList.length > 0">
        <div class="nav" v-for="item in dataList" :key="item.index">
          <div class="header">
            <div class="header-left">
              <div class="indexs">{{ item.index }}</div>
              <div class="title">{{ item.energySubName }}</div>
            </div>
            <div class="standard">{{ item.totalEnergy }}{{ item.totalEnergyUnit }}</div>
          </div>
          <div class="line">
            <span>{{(Number(item.rate) * 100)==0?"":(Number(item.rate) * 100).toFixed(2)+"%"}}</span>
            <div class="line_num" :style="'width: '+widthNum(item,360)+'px'">
            </div>
            <div class="line_nodata" :style="'width: '+(360-widthNum(item,360))+'px'"></div>
          </div>
        </div>
      </div>
      <div class="nodata" v-else>暂无数据</div>
    </div>
    <div ref="suibiandeqiming">
      <div class="energyCont downloads" v-if="dataList.length > 0">
        <div class="nav" v-for="item in dataList" :key="item.index">
          <div class="header">
            <div class="header-left">
              <div class="indexs">{{ item.index }}</div>
              <div class="title">{{ item.energySubName }}</div>
            </div>
            <div class="standard">{{ item.totalEnergy }}{{ item.totalEnergyUnit }}</div>
          </div>
          <div class="line">
            <span>{{(Number(item.rate) * 100)==0?"":(Number(item.rate) * 100).toFixed(2)+"%"}}</span>
            <div class="line_num" :style="'width: '+widthNum(item,360)+'px'"></div>
            <div class="line_nodata" :style="'width: '+(360-widthNum(item,360))+'px'"></div>
          </div>
        </div>
      </div>
      <div class="nodata" v-else>暂无数据</div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {screenshotDomToPng} from "utils/exports"
import titleCard from "../components/titleCard"

export default {
  props: {
    filterData: {},
    timeData: []
  },
  data() {
    return {
      dataList: [],
      loading: true
    }
  },
  components: {
    titleCard
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"])
  },
  watch: {
    filterData: {
      deep: true,
      handler() {
        console.log("触发了")
        this.dataList = []
        //防抖函数
        if (this.time !== null) {
          clearTimeout(this.time)
        }
        this.time = setTimeout(() => {
          if (this.filterData.snList?.length > 0 && this.filterData.startTimeStr &&
          this.filterData.endTimeStr && this.filterData.energyId && this.filterData.domainCodes.length > 0) {
            if (this.time !== null) {
              clearTimeout(this.time)
            }
            this.search()
          }else if(this.filterData.hasError){
            this.loading = false
          }else{
            this.cancelRequest(api.querySubEnergyRank.url)
            this.dataList = []
          }
        }, 300)
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    widthNum(item, number) {
      let widths = 0
      if (Number(item.rate) * number >= number) {
        widths = number
      } else if (Number(item.rate) * number <= 0) {
        widths = 0
      } else {
        widths = Number(item.rate) * number - 4
      }
      return widths
    },
    search() {
      this.cancelRequest(api.querySubEnergyRank.url)
      let params = {
        ...this.filterData,
        timeInterval: ""
      }
      this.loading = true
      http(api.querySubEnergyRank, params).then((res) => {
        for (let item in res) {
          res[item].index = Number(item) + 1
        }
        this.dataList = res
        this.loading = false
      }).finally(() => {
        this.loading = false
      })
    },
    onDownload() {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      let title = times + this.getStationInfo.projectName + "分项用" + this.filterData?.energyName + "排名"
      screenshotDomToPng(this.$refs.suibiandeqiming, title, {scale: 1.5})
    }
  }
}
</script>
<style lang="less" scoped>
.sysEnergy {
  height: 340px;
  border-radius: 8px;
  position: relative;
  background: var(--background1stLvContainer);
  overflow: hidden;
}

.energyCont {
  height: 260px;
  overflow: auto;
  margin-bottom: 30px;
  padding: 0 16px 16px;
  .nav {
    display: flex;
    align-items: center;
    flex-direction: column;
    height: 40px;
    font-size: 14px;
    margin-bottom: 14px;
    .header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      line-height: 20px;
      margin-bottom: 10px;
      .header-left {
        display: flex;
        align-items: center;
        .indexs {
          width: 20px;
          text-align: center;
          line-height: 16px;
          border-radius: 2px;
          background: var(--themeColorAlpha10Per);
          font-size: 12px;
          color: var(--themeColor);
          border: 1px solid var(--themeColor);
        }

        .title {
          margin-left: 8px;
          line-height: 14px;
          color: var(--fontColorTitle);
          font-weight: bold;
        }
      }
      .standard {
        margin: 0 8px;
        font-weight: bold;
        color: var(--themeColor);
      }
    }
    .line {
      width: 360px;
      display: flex;
      justify-content: space-between;
      position: relative;
      .line_num {
        height: 12px;
        border-radius: 12px;
        background: var(--themeColor);
        position: relative;
      }
      span {
        position: absolute;
        font-size: 12px;
        line-height: 12px;
        text-shadow: var(--backgroundotherTransparent40) 0px 0px 4px;
        color: #fff;
        height: 12px;
        padding-left: 8px;
        z-index: 999;
      }
      .line_nodata {
        height: 12px;
        border-radius: 12px;
        background: var(--backgroundWhole);
      }
    }

    .bigLine {
      width: 840px;
    }
  }
}
.bigEne{
  height: auto !important;
}
.downloads{
  height: auto !important;
  background: var(--background1stLvContainer);
  padding-top: 16px;
}
.nodata {
  text-align: center;
  line-height: 265px;
  color: var(--fontColorDisabled);
  font-size: 12px;
}
</style>

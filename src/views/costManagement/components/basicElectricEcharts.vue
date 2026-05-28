<template>
  <div class="basicElectricEcharts">
    <div class="basicElectricEcharts_title">
      <p class="title">基本电费</p>
      <div class="buttons">
        <el-button @click="downloads">
          <svg-icon icon-class="export2" class-name="operIcon" />
        </el-button>
      </div>
    </div>
    <div class="charts2" ref="charts2">
      <div v-if="isNominateFirst && dValue" class="tips">
        <svg-icon icon-class="basicElectricleafs" class-name="leafIcon" />
        <div class="tips_text">
          <span class="tips_text1">结算方式建议：</span>
          <span class="tips_text2">
            更换为<span v-if="isNominateFirst">{{ !isCapacityFirst ? '变压器容量计费' : '最大需量计费' }}</span>
            ，本月可节省
            <span class="tips_text3">{{ filterNum(dValue) }}</span>
            元
          </span>
        </div>
      </div>
      <div :style="{ height: !isNominateFirst ? 'calc(100% - 65px)' : '100%' }" class="basicElectricEcharts_content">
        <div class="content_left">
          <div class="content_left_top">
            <svg-icon icon-class="electric1" class-name="electricIcon" />
            <p class="electric_text">{{ isCapacityFirst ? '容量电费' : '需量电费' }}</p>
            <div class="electric_btns">当前</div>
            <div class="electric_btns nominateFirst" v-show="!isNominateFirst">推荐</div>
          </div>
          <div class="rightBottom" v-show="!isCapacityFirst">计费方式：
            {{ basicTopData?.basicDemandChargeVo?.demandBillingMode ==1 ? '合同最大需量' : '实际最大需量' }}
          </div>
          <div class="content_left_bot">
            <div class="electric_item" v-for="(item, index) in leftData" :key="index">
              <p>{{ filterNum(item.value) }}</p>
              <p>{{ item.label }}</p>
            </div>
          </div>
        </div>
        <div class="content_right">
          <div class="content_right_top">
            <svg-icon icon-class="electric2" class-name="electricIcon" />
            <p class="electric_text">{{ !isCapacityFirst ? '容量电费' : '需量电费' }}</p>
            <div class="electric_btns nominateFirst" v-show="isNominateFirst">推荐</div>
          </div>
          <div class="rightBottom" v-show="isCapacityFirst">计费方式：
            {{ basicTopData?.basicDemandChargeVo?.demandBillingMode ==1 ? '合同最大需量' : '实际最大需量' }}
          </div>
          <div class="content_right_bot">
            <div class="electric_item" v-for="(item, index) in rightData" :key="index">
              <p>{{ filterNum(item.value) }}</p>
              <p>{{ item.label }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {screenshotDomToPng} from "utils/exports"
export default {
  name: "basicElectricEcharts",
  props: {
    timeData: String,
    basicTopData: Object
  },
  data() {
    return {
      leftData: {},
      rightData: {},
      isCapacityFirst: false, //容量是否在前
      isNominateFirst: false, //推荐是否在前
      dValue: ""
    }
  },
  mounted() {
    this.initData()
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"])
  },
  watch: {
    basicTopData: {
      deep: true,
      handler() {
        this.initData()
      }
    }
  },
  methods: {
    downloads() {
      let title = this.timeData + this.getStationInfo.projectName + "基本电费数据图表"
      screenshotDomToPng(this.$refs.charts2, title, {scale: 1.5})
    },
    initData() {
      //sortFlag 0容量在前，1需量在前
      let capCharge = this.basicTopData?.basicCapacityChargeVo?.totalCharge //容量电费
      let demCharge = this.basicTopData?.basicDemandChargeVo?.totalCharge //需量电费
      this.dValue = Math.abs(capCharge - demCharge)

      if ((this.basicTopData?.sortFlag == 0 && capCharge > demCharge) ||
        (this.basicTopData?.sortFlag == 1 && capCharge < demCharge)
      ) {
        //需量-容量>0&& 当前是容量（sortFlag = 0）时，isNominateFirst为false
        this.isNominateFirst = true
      } else {
        this.isNominateFirst = false
      }
      let basicCapacity = [{
        label: "变压器台数(台)",
        value: this.basicTopData?.basicCapacityChargeVo?.transformerCount
      }, {
        label: "总容量(kVA)",
        value: this.basicTopData?.basicCapacityChargeVo?.totalCapacity
      }, {
        label: "电价(元/kVA·月)",
        value: this.basicTopData?.basicCapacityChargeVo?.price
      }, {
        label: "电费(元)",
        value: this.basicTopData?.basicCapacityChargeVo?.totalCharge
      }]
      let basicDemandCharge = [{
        label: "申报需量(kW)",
        value: this.basicTopData?.basicDemandChargeVo?.demand
      }, {
        label: "实际最大需量(kW)",
        value: this.basicTopData?.basicDemandChargeVo?.actualMaxDemand
      }, {
        label: "电价(元/kW·月)",
        value: this.basicTopData?.basicDemandChargeVo?.price
      }, {
        label: "加收电费(元)",
        value: this.basicTopData?.basicDemandChargeVo?.additionalCharge
      }, {
        label: "电费(元)",
        value: this.basicTopData?.basicDemandChargeVo?.totalCharge
      }]
      let basicDemandChargeNoVal = [{
        label: "实际最大需量(kW)",
        value: this.basicTopData?.basicDemandChargeVo?.actualMaxDemand
      }, {
        label: "电价(元/kW·月)",
        value: this.basicTopData?.basicDemandChargeVo?.price
      }, {
        label: "电费(元)",
        value: this.basicTopData?.basicDemandChargeVo?.totalCharge
      }]
      //0容量在前，1需量在前
      if (this.basicTopData?.sortFlag == 1) {
        this.isCapacityFirst = false
        // this.leftData = basicDemandCharge
        if (this.basicTopData?.basicDemandChargeVo?.demandBillingMode == 2) {
          this.leftData = basicDemandChargeNoVal
        }else{
          this.leftData = basicDemandCharge
        }
        this.rightData = basicCapacity
      } else {
        this.isCapacityFirst = true
        this.leftData = basicCapacity
        // this.rightData = basicDemandCharge
        if (this.basicTopData?.basicDemandChargeVo?.demandBillingMode == 2) {
          this.rightData = basicDemandChargeNoVal
        }else{
          this.rightData = basicDemandCharge
        }
      }
    },
    filterNum(val) {
      if (val || val === 0) {
        return val
      } else {
        return "--"
      }
    },
    priceFeedProjectIdPage() {
      let obj = {
        projectId: this.getStationCode,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        endTime: this.searchObj.time ? this.searchObj.time[1] : "",
        startTime: this.searchObj.time ? this.searchObj.time[0] : "",
        ...this.filters,
        orderByColumn: "updateTime"
      }
      http(api.priceFeedProjectIdPage, obj)
        .then((res) => {
          this.data = res.records || []
          this.total = res?.total
        })
        .catch(() => {
          this.total = 0
          this.data = []
        })
    },
    handleCurrentChange(current) {
      this.pageObj.pageNum = current
    },
    handleSizeChange(pageSize) {
      this.pageObj.pageSize = pageSize
      this.pageObj.pageNum = 1
    },
    objectSpanMethod({row, column, rowIndex, columnIndex}) {
      // 如果是第一列
      if (columnIndex === 0) {
        // 获取当前单元格的值
        const currentValue = row[column.property]
        // 获取上一行相同列的值
        const preRow = this.tableData[rowIndex - 1]
        const preValue = preRow ? preRow[column.property] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.tableData.length; i++) {
            const nextRow = this.tableData[i]
            const nextValue = nextRow[column.property]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      } else if (columnIndex === 1 || columnIndex === 6 || columnIndex === 7 || columnIndex === 8
        || columnIndex === 9 || columnIndex === 10 || columnIndex === 11 || columnIndex === 12) {
        // 获取当前单元格的值
        const currentValue = row["Grade"]
        // 获取上一行相同列的值
        const preRow = this.tableData[rowIndex - 1]
        const preValue = preRow ? preRow["Grade"] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.tableData.length; i++) {
            const nextRow = this.tableData[i]
            const nextValue = nextRow["Grade"]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      }
    }
  }
}
</script>

<style scoped lang="less">
.basicElectricEcharts {
  width: 100%;
  height: 100%;
  padding: 10px 16px;

  .basicElectricEcharts_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 5px;

    .title {
      font-weight: bold;
      font-size: 18px;
      color: var(--fontColorTitle);
    }

    .buttons {
      margin-bottom: 10px;

      .el-button {
        width: 32px;
        height: 32px;
        padding: 0;
      }

      .operIcon {
        width: 16px;
        height: 16px;
      }
    }
  }

  .charts2 {
    width: 100%;
    // height: calc(100% - 50px);
    background: var(--background1stLvContainer);

    .tips {
      width: 100%;
      height: 48px;
      background: rgba(242, 162, 48, 0.1);
      border-radius: 8px;
      border: 1px solid #F2A230;
      padding: 8px 24px;
      line-height: 48px;
      display: flex;
      align-items: center;
      margin-bottom: 15px;

      .leafIcon {
        width: 32px;
        height: 32px;
      }

      .tips_text {
        font-family: PingFangSC, PingFang SC;
        color: #F2A230;

        .tips_text1 {
          font-size: 16px;
          font-weight: 500;
        }

        .tips_text2 {
          font-size: 14px;
          font-weight: 400;

          .tips_text3 {
            font-size: 18px;
            font-weight: 600;
          }
        }
      }
    }

    .basicElectricEcharts_content {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .content_left,
      .content_right {
        position: relative;
        width: 49%;
        // height: 100%;
        height: 150px;
        background: var(--themeColorAlpha10Per);
        border-radius: 4px;
        display: flex;
        flex-direction: column;
        // justify-content: space-around;

        .content_left_top,
        .content_right_top {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 23px 0 10px 0;

          .electricIcon {
            width: 48px;
            height: 48px;
          }

          .electric_text {
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            font-size: 18px;
            color: var(--fontColorTitle);
            margin: 0 10px;
          }

          .electric_btns {
            width: 60px;
            height: 28px;
            background: var(--themeColor);
            border-radius: 4px;
            text-align: center;
            line-height: 28px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            font-size: 14px;
            color: #FFFFFF;
            margin-right: 10px;
          }
        }

        .content_left_bot,
        .content_right_bot {
          display: flex;
          align-items: center;
          justify-content: space-around;

          .electric_item {
            p:nth-child(1) {
              font-family: PingFangSC, PingFang SC;
              font-weight: 500;
              font-size: 24px;
              color: var(--fontColorTitle);
            }

            p:nth-child(2) {
              font-family: PingFangSC, PingFang SC;
              font-weight: 400;
              font-size: 14px;
              color: var(--fontColorRegular);
            }
          }

        }

        .rightBottom {
          position: absolute;
          top: 0;
          right: 0;
          width: 175px;
          height: 30px;
          text-align: center;
          line-height: 30px;
          background: rgba(130, 145, 153, 0.1);
          border-radius: 0px 4px 0px 4px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          font-size: 14px;
          color: var(--fontColorRegular);
        }
      }

      .content_right {
        background: var(--background2ndLvContainer);
      }

      .nominateFirst {
        background: #F2A230 !important;
      }
    }
  }
}
</style>

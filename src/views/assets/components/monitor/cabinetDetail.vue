<template>
  <iw-drawer @close="handleClose" title="" :visible="visible" size="50%">
    <template slot="header">
      <span>设备详细信息(综保)</span>
      <el-button class="open" @click="breakerControl">
        <svg-icon icon-class="cabinet_detail" class-name="operIcon"></svg-icon>
        详情
      </el-button>
      <el-button class="open" @click="goElectriQuality">
        <svg-icon icon-class="cabinet_electQuality" class-name="operIcon"></svg-icon>
        电能质量
      </el-button>
      <el-button class="open" @click="breakerControl">
        <svg-icon icon-class="cabinet_operation" class-name="operIcon"></svg-icon>
        运维
      </el-button>
      <el-button class="open" @click="goReport">
        <svg-icon icon-class="cabinet_forms" class-name="operIcon"></svg-icon>
        报表
      </el-button>
    </template>
    <div class="baseInfo">
      <div class="baseInfo_title">
        <span>基本信息</span>
        <span>查看详情<i class="el-icon-arrow-right"></i></span>
      </div>
      <div class="baseInfo_content">
        <div class="content_left">
          <div class="content_left_img">
            <img :src="$loadImg('/new/smart-no-img.png')" class="content_left_bg" />
            <div class="operation-btn">
              <!-- <img :src="$loadImg('/icon/on-off-grey.svg')" /> -->
              <i class="el-icon-switch-button"></i>
            </div>
          </div>
          <div class="content_left_text">
            <p class="p1">
              <span>NDM5E-11</span>
              <span>在线</span>
              <svg-icon icon-class="cabinet_power" class-name="icon"></svg-icon>
            </p>
            <p class="p2">总称：NDB5E系列小型断路器</p>
            <p class="p2">区域：区域1/区域2/区域3</p>
            <p class="p2">编号：NDB5E</p>
          </div>
        </div>
        <div class="content_right">
          <p class="item_content_right_title">231.31kW·h</p>
          <cabinetPie :titlePadding="[18, 4]" :titleNumSize="16" :titleUnitSize="12"></cabinetPie>
          <!-- <div style="width: 33%;">
            <cabinetPie :startAngle="'-70'" :endAngle="'-290'" :subtext="'负荷率'"></cabinetPie>
          </div>
          <div style="width: 33%">
            <div class="energy_img">
              <div class="img_box">
                <svg-icon icon-class="energy1" class-name="energy_svg"></svg-icon>
              </div>
            </div>
            <div class="energy_text">
              <p>231.31kW·h</p>
              <p>有功电能</p>
            </div>
          </div>
          <div style="width: 33%;">
            <cabinetPie :startAngle="'110'" :endAngle="'-110'" :subtext="'健康度'"></cabinetPie>
          </div> -->
        </div>
      </div>
    </div>
    <div class="table_all">
      <div class="table_title">
        <p class="title_text">设备运行</p>
        <div class="buttons">
          <p :class="{ 'actives': active == 1 }" @click="tabClick(1)">电能</p>
          <p :class="{ 'actives': active == 2 }" @click="tabClick(2)">电流电压</p>
          <p :class="{ 'actives': active == 3 }" @click="tabClick(3)">功率</p>
          <p :class="{ 'actives': active == 4 }" @click="tabClick(4)">故障告警</p>
        </div>
      </div>
      <div class="table_item scrollWarrp" ref="tableScroll">
        <div class="table_item_box" ref="tableScroll1">
          <div class="table_item_title">电能信息(抄表)</div>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="date" label="日期" width="180"></el-table-column>
            <el-table-column prop="name" label="姓名" width="180"></el-table-column>
            <el-table-column prop="address" label="地址"></el-table-column>
          </el-table>
        </div>
        <div class="table_item_box" ref="tableScroll2">
          <div class="table_item_title">电流电压</div>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="date" label="日期" width="180"></el-table-column>
            <el-table-column prop="name" label="姓名" width="180"></el-table-column>
            <el-table-column prop="address" label="地址"></el-table-column>
          </el-table>
        </div>
        <div class="table_item_box" ref="tableScroll3">
          <div class="table_item_title">功率</div>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="date" label="日期" width="180"></el-table-column>
            <el-table-column prop="name" label="姓名" width="180"></el-table-column>
            <el-table-column prop="address" label="地址"></el-table-column>
          </el-table>
        </div>
        <div class="table_item_box" ref="tableScroll4">
          <div class="table_item_title">故障/告警详情</div>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="date" label="日期" width="180"></el-table-column>
            <el-table-column prop="name" label="姓名" width="180"></el-table-column>
            <el-table-column prop="address" label="地址"></el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </iw-drawer>
</template>
<script>
import IwDrawer from "components/iw/iwDrawer"
import cabinetPie from "./cabinetPie.vue"
import {Table, TableColumn} from "element-ui"
export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    IwDrawer,
    cabinetPie
  },
  props: {
    visible: Boolean
  },
  watch: {
  },
  data() {
    return {
      active: 1,
      tableData: [{
        date: "2016-05-02",
        name: "王小虎",
        address: "上海市普陀区金沙江路 1518 弄"
      }, {
        date: "2016-05-04",
        name: "王小虎",
        address: "上海市普陀区金沙江路 1517 弄"
      }, {
        date: "2016-05-01",
        name: "王小虎",
        address: "上海市普陀区金沙江路 1519 弄"
      }, {
        date: "2016-05-03",
        name: "王小虎",
        address: "上海市普陀区金沙江路 1516 弄"
      }]
    }
  },
  mounted() {
  },
  computed: {
  },
  methods: {
    goElectriQuality() {
      this.$router.push("/monitor/ele/quality")
    },
    goReport() {
      this.$router.push("/report/tables")
    },
    tabClick(val) {
      this.active = val
      let scrollElem = this.$refs.tableScroll
      if (val == 1) {
        scrollElem.scrollTo({top: 0, behavior: "smooth"})
      } else if (val == 2) {
        let scrollElem2 = this.$refs.tableScroll2
        scrollElem.scrollTo({top: scrollElem2.scrollHeight, behavior: "smooth"})
      } else if (val == 3) {
        let scrollElem3 = this.$refs.tableScroll3
        scrollElem.scrollTo({top: scrollElem3.scrollHeight * 2, behavior: "smooth"})
      } else if (val == 4) {
        let scrollElem4 = this.$refs.tableScroll4
        scrollElem.scrollTo({top: scrollElem4.scrollHeight * 3, behavior: "smooth"})
      }
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    }
  }

}
</script>
<style lang="less" scoped>
.operIcon {
  width: 16px;
  height: 16px;
  margin-right: 6px;
}

.baseInfo {
  width: 100%;
  height: 184px;
  border-radius: 4px;
  border: 1px solid var(--border);
  padding: 16px;

  .baseInfo_title {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;

    span:nth-child(1) {
      color: var(--fontColorTitle);
    }

    span:nth-child(2) {
      cursor: pointer;
      color: var(--themeColor);

      .el-icon-arrow-right {
        color: var(--themeColor) !important;
        font-size: 13px;
      }
    }
  }

  .baseInfo_content {
    display: flex;
    justify-content: space-between;

    .content_left {
      display: flex;
      width: 50%;

      .content_left_img {
        position: relative;
        margin-right: 16px;

        .content_left_bg {
          width: 120px;
          height: 120px;
          border-radius: 4px;
          border: 1px solid var(--border);
        }

        .operation-btn {
          position: absolute;
          left: 45px;
          bottom: 5px;
          width: 40px;
          height: 40px;
          text-align: center;
          line-height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #00D8C3 0%, #30F291 100%);
          border: 3px solid rgba(0, 22, 26, 0.02);

          i {
            color: #fff;
          }
        }
      }

      .content_left_text {
        .p1 {
          display: flex;
          align-items: center;
          margin: 8px 0 16px 0;

          span:nth-child(1) {
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            font-size: 24px;
            color: var(--fontColorTitle);
          }

          span:nth-child(2) {
            display: inline-block;
            width: 36px;
            height: 20px;
            background: var(--themeColorAlpha10Per);
            border-radius: 4px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            font-size: 12px;
            color: var(--themeColor);
            text-align: center;
            line-height: 20px;
            margin: 0 8px;
          }

          .icon {
            width: 16px;
            height: 16px;
          }
        }

        .p2 {
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          font-size: 16px;
          color: var(--fontColorRegular);
          line-height: 16px;
          margin-bottom: 10px;
        }
      }

    }

    .content_right {
      width: 25%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .item_content_right_title {
        font-family: D-DINExp, D-DINExp;
        font-weight: bold;
        font-size: 16px;
        color: var(--fontColorTitle);
      }

      .energy_img {
        width: 50px;
        height: 50px;
        background: var(--themeColorAlpha10Per);
        border-radius: 50%;
        margin: 15px auto 0 auto;
        text-align: center;
        line-height: 50px;

        .img_box {
          display: inline-block;
          width: 18px;
          height: 18px;
          text-align: center;
          line-height: 15px;
          background: var(--themeColorAlpha50Per);
          border-radius: 2px;

          .energy_svg {
            width: 10px;
            height: 10px;
            color: #fff;
          }
        }

        // .energy_svg{
        //   width: 18px;
        //   height: 18px;
        //   color:aquamarine
        // }
      }

      .energy_text {
        text-align: center;

        p:nth-child(1) {
          font-family: D-DINExp, D-DINExp;
          font-weight: bold;
          font-size: 16px;
          color: var(--fontColorTitle);
          margin: 8px 0 10px 0;
        }

        p:nth-child(2) {
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 14px;
          color: var(--fontColorTitle);
        }
      }
    }
  }
}

.table_all {
  width: 100%;
  height: calc(100% - 200px);
  border-radius: 4px;
  border: 1px solid var(--border);
  margin-top: 16px;
  padding: 16px;

  .table_title {
    display: flex;
    justify-content: space-between;

    .title_text {
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 16px;
      color: var(--fontColorTitle);
    }

    .buttons {
      display: flex;

      p {
        width: 76px;
        height: 32px;
        text-align: center;
        line-height: 32px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 16px;
        color: var(--fontColorTitle);
        border: 1px solid transparent;
        margin-right: 10px;
        cursor: pointer;

        &.actives {
          width: 76px;
          height: 32px;
          text-align: center;
          line-height: 32px;
          background: var(--themeColorAlpha10Per);
          border: 1px solid var(--themeColorAlpha50Per);
          border-radius: 4px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 16px;
          color: var(--themeColor);
          margin-right: 10px;
        }
      }
    }
  }

  .table_item {
    height: calc(100% - 20px);
    overflow-y: scroll;

    // margin-top: 10px;
    .table_item_box {
      .table_item_title {
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 14px;
        color: var(--fontColorTitle);
        margin: 20px 0 10px 0;
      }
    }
  }
}
</style>

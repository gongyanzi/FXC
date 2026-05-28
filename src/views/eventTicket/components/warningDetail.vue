<template>
  <div class="contents">
    <div class="heads">
      <div class="back_btn" @click="goBack">
        <svg-icon icon-class="back" class-name="backs"></svg-icon>返回
      </div>
      <el-divider direction="vertical"></el-divider>
      <el-tooltip v-tipsDisplay placement="top" :content=" workOrderInfo?.recordDetails?.breakerName || '--'"> 
        <p class="heads_tit">
          {{ workOrderInfo?.recordDetails?.breakerName || '--'}}
        </p>
      </el-tooltip>
      <el-button v-if="statusButton == 1 && workOrderInfo?.status == 1" type="primary" @click="dispatching"
        style="margin-left: 0 !important;">
        <svg-icon icon-class="order-wpg" class-name="configTicket"></svg-icon>派工
      </el-button>
      <el-button v-if="statusButton == 4 && workOrderInfo?.status == 4" type="primary" @click="goExamine"
        style="margin-left: 0 !important;">
        <svg-icon icon-class="order-dsh" class-name="configTicket"></svg-icon>审核
      </el-button>
    </div>
    <div class="contentDetail">
      <div class="left scrollWarrp">
        <div class="workProgress">
          <p class="title_line"></p>
          <span>工单进度</span>
        </div>
        <div class="steps">
          <el-steps :active="stepActive" align-center>
            <el-step v-for="item in stepsFlow" :key="item.flowStatus" :title="item.flowStatusName">
              <svg-icon slot="icon" :icon-class="item.iconClass" class-name="stepicon"></svg-icon>
            </el-step>
          </el-steps>
        </div>
        <div class="alarm_details">
          <div class="title">
            <div class="title_left">
              <div class="title_line"></div>报警详情
            </div>
            <div class="title_right" @click="toggleExpand(0)">
              <span>{{ expandedPanel.includes(0) ? '收起' : '展开'}}</span>
              <i :class="[expandedPanel.includes(0) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
            </div>
          </div>
          <transition name="slide">
            <div v-if="expandedPanel.includes(0)" class="info-content">
              <div class="navcont">
                <div class="titNav">
                  <span>设备名称</span>
                  <el-tooltip v-tipsDisplay :content="workOrderInfo?.recordDetails?.breakerName" placement="top"> 
                    <span>{{ workOrderInfo?.recordDetails?.breakerName || '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav">
                  <span>区域</span>
                  <el-tooltip v-tipsDisplay placement="top"> 
                    <div style="max-width:480px" v-html="workOrderInfo?.recordDetails?.breakerPath" slot="content"/>
                    <span>{{ workOrderInfo?.recordDetails?.breakerPath || '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav">
                  <span>报警级别</span>
                  <span v-if="workOrderInfo?.recordDetails?.levelDesc == '高'" style="color: #FF3344;">
                    {{ workOrderInfo?.recordDetails?.levelDesc || '--'}}
                  </span>
                  <span v-if="workOrderInfo?.recordDetails?.levelDesc == '中'" style="color: #FF9933;">
                    {{ workOrderInfo?.recordDetails?.levelDesc || '--'}}
                  </span>
                  <span v-if="workOrderInfo?.recordDetails?.levelDesc == '低'" style="color: #3399FF;">
                    {{ workOrderInfo?.recordDetails?.levelDesc || '--'}}
                  </span>
                </div>
                <div class="titNav">
                  <span>报警类型</span>
                  <span>{{ workOrderInfo?.recordDetails?.eventTypeDesc || '--'}}</span>
                </div>
                <div class="titNav">
                  <span>状态</span>
                  <span>{{ workOrderInfo?.recordDetails?.eventStats || '--'}}</span>
                </div>
                <div class="titNav">
                  <span>发生时间</span>
                  <span>{{ workOrderInfo?.recordDetails?.createTime || '--'}}</span>
                </div>
                <div class="titNav">
                  <span>解除时间</span>
                  <span>{{ workOrderInfo?.recordDetails?.relieveTime || '--'}}</span>
                </div>
                <div class="titNav">
                  <span>持续时间</span>
                  <el-tooltip v-tipsDisplay :content="workOrderInfo?.recordDetails?.duration" placement="top"> 
                    <span>{{ workOrderInfo?.recordDetails?.duration || '--'}}</span>
                  </el-tooltip>
                </div>
              </div>
              <!-- <div class="nodata" v-else>暂无数据</div> -->
            </div>
          </transition>
        </div>
        <div class="over_temperature" v-for="(item, index) in workOrderInfo?.recordDetails?.reasonList" 
          :key="item.alarmReason">
          <div class="title">
            <div class="title_left">
              <div class="title_line"></div>{{item.alarmReason|| '--'}}
            </div>
            <div class="title_right" @click="toggleExpand(index + 1)">
              <span>{{ expandedPanel.includes(index + 1) ? '收起' : '展开'}}</span>
              <i :class="[expandedPanel.includes(index + 1) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
            </div>
          </div>
          <transition name="slide">
            <div v-if="expandedPanel.includes(index + 1)" class="info-content">
              <div class="navcont">
                <div v-if="workOrderInfo?.recordDetails?.eventType == 0" class="titNav">
                  <span>报警阈值</span>
                  <el-tooltip v-tipsDisplay :content="item.warnThreshold.join('；')" placement="top"> 
                    <div style="max-width:480px" v-html="item.warnThreshold.join('；')" slot="content"></div> 
                    <span>{{ item.warnThreshold.join('；') || '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav">
                  <span>报警详情</span>
                  <el-tooltip v-tipsDisplay :content="item.warnDetail.join('；')" placement="top"> 
                    <div style="max-width:480px" v-html="item.warnDetail.join('；')" slot="content"></div> 
                    <span>{{ item.warnDetail.join('；') || '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav">
                  <span>可能原因</span>
                  <el-tooltip v-tipsDisplay :content="item.reason" placement="top"> 
                    <div style="max-width:480px" v-html="item.reason" slot="content"></div> 
                    <span>{{ item.reason || '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav">
                  <span>指导意见</span>
                  <el-tooltip v-tipsDisplay :content="item.opinion" placement="top">
                    <div style="max-width:480px" v-html="item.opinion" slot="content"></div> 
                    <span>{{ item.opinion || '--'|| '--'}}</span>
                  </el-tooltip>
                </div>
                <div class="titNav curve">
                  <span>参数曲线</span>
                  <div ref="downloadCanvasImg" class="chartsConte">
                    <chartLine class="chartLine" :i="index" :chartData="item.curve" />
                  </div>
                </div>
              </div>
              <!-- <div class="nodata" v-else>暂无数据</div> -->
            </div>
          </transition>
        </div>
        <div class="operation_details">
          <div class="title">
            <div class="title_left">
              <div class="title_line"></div>运维详情
            </div>
            <div class="title_right" @click="toggleExpand(workOrderInfo?.recordDetails?.reasonList.length + 1)">
              <span>
                {{ expandedPanel.includes(workOrderInfo?.recordDetails?.reasonList.length + 1) ? '收起' : '展开'}}
              </span>
              <i :class="[expandedPanel.includes(workOrderInfo?.recordDetails?.reasonList.length + 1) 
                ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
            </div>
          </div>
          <transition name="slide">
            <div v-if="expandedPanel.includes(workOrderInfo?.recordDetails?.reasonList.length + 1)" class="info-content">
              <div class="navcont_box" v-for="(item, index) in workOrderInfo?.workDetails" :key="index">
                <div class="navcont_title">{{item.table|| '--'}}</div>
                <div class="navcont">
                  <div class="titNav" v-if="item.table == '创建'">
                    <span>创建时间</span>
                    <span>{{ item.createTime || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>派工时间</span>
                    <span>{{item.dispatchTime|| '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>派工人</span>
                    <el-tooltip v-tipsDisplay :content="item.dispatchName" placement="top"> 
                      <span>{{item.dispatchName|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>截止时间</span>
                    <span>{{item.endTime|| '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>负责人</span>
                    <el-tooltip v-tipsDisplay :content="item.ownerName" placement="top"> 
                      <span>{{item.ownerName|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>执行人</span>
                    <el-tooltip v-tipsDisplay :content="item.executorName" placement="top"> 
                      <span>{{item.executorName|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>是否逾期</span>
                    <!-- <span>{{item.createTime|| '--'}}</span> -->
                    <span v-if="workOrderInfo?.overdue == 0" style="color: #FF3344;">已逾期</span>
                    <span v-if="workOrderInfo?.overdue == 1" style="color: var(--themeColor);">未逾期</span>
                  </div>
                  <div class="titNav" v-if="item.table == '派工'">
                    <span>描述</span>
                    <el-tooltip v-tipsDisplay :content="item.remark" placement="top"> 
                      <div style="max-width:480px" v-html="item.remark" slot="content"></div>
                      <span>{{item.remark|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav" v-if="item.table == '开始执行'">
                    <span>开始执行</span>
                    <span>{{item.startTime|| '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '处理'">
                    <span>处理时间</span>
                    <span>{{ item.dealTime || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '处理'">
                    <span>处理状态</span>
                    <span>{{ item.status || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '处理' && item.status == '发现违规'">
                    <span>电器类型</span>
                    <span>{{ item.deviceType || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '处理'">
                    <span>现场情况</span>
                    <el-tooltip v-tipsDisplay :content="item.siteSituationInfo" placement="top"> 
                      <div style="max-width:480px" v-html="item.siteSituationInfo" slot="content"></div>
                      <span>{{item.siteSituationInfo|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav" v-if="item.table == '处理'">
                    <span>处理方法</span>
                    <el-tooltip v-tipsDisplay :content="item.handlingMethodInfo" placement="top"> 
                      <div style="max-width:480px" v-html="item.handlingMethodInfo" slot="content"></div>
                      <span>{{item.handlingMethodInfo|| '--'}}</span>
                    </el-tooltip>
                  </div>
                  <div class="titNav imgBox" v-if="item.table == '处理'">
                    <span class="img_title">图片</span>
                    <div v-for="(ele, index) in item.imageList" :key="index" class="img-item">
                      <el-image class="el_image" :src="$imageUrls + ele" :preview-src-list="srcList"></el-image>
                      <div class="el_image_zoom"><i class="el-icon-search"></i></div>
                    </div>
                  </div>
                  <div class="titNav" v-if="item.table == '审核'">
                    <span>审核时间</span>
                    <span>{{ item.createTime || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '审核'">
                    <span>审核人</span>
                    <span>{{ item.auditName || '--'}}</span>
                  </div>
                  <div class="titNav" v-if="item.table == '审核'">
                    <span>审核状态</span>
                    <span :style="{color: item.state == 0 ? '#00D8C3' : '#FF3344'}">
                      {{ item.state == 0 ? '通过' : '驳回'}}
                    </span>
                  </div>
                  <div class="titNav" v-if="item.table == '审核'">
                    <span>描述</span>
                    <el-tooltip v-tipsDisplay placement="top"> 
                      <div style="max-width:480px" v-html="item.remark" slot="content"></div>
                      <span>{{item.remark|| '--'}}</span>
                    </el-tooltip>
                  </div>
                </div>
              </div>
              <!-- <div class="nodata" v-else>暂无数据</div> -->
            </div>
          </transition>
        </div>
      </div>
      <div class="right">
        <div class="titleSel">
          <div class="title_line"></div>工单流程
        </div>
        <div class="flowPath scrollWarrp">
          <div class="workFlow" v-for="item in workOrderInfo?.workDetails" :key="item.value">
            <span class="nodes"></span>
            <div class="contentInfo">
              <p class="remarks" v-if="item.table == '审核'">
                <span>{{ item.table || '--'}}</span>
                <span :style="{color: item.state == 0 ? '#00D8C3' : '#FF3344'}">
                  {{ item.state == 0 ? '通过' : '驳回'}}
                </span>
              </p>
              <p class="remarks" v-else-if="item.table == '创建'">
                <span>创建工单</span>
              </p>
              <p class="remarks dispatch" v-else-if="item.table == '派工'">
                <span>派单给</span>
                <el-tooltip v-tipsDisplay :content="item.executorName" class="remarks-tooltip">
                  <span class="executorName"> {{ item.executorName || '--'}}</span>
                </el-tooltip>
              </p>
              <p class="remarks" v-else>{{ item.table || '--'}}</p>
              <p v-if="item.table == '派工'">
                <svg-icon :icon-class="item?.executorName == '系统' ? 'system' : 'workUser'" class-name="avatar"/>
                <el-tooltip v-tipsDisplay :content="item.dispatchName" class="remarks-tooltip">
                  <span class="senderName">{{ item?.dispatchName || '--'}}</span>
                </el-tooltip>
              </p>
              <p v-else-if="item.table == '审核'">
                <svg-icon :icon-class="item?.auditName == '系统' ? 'system' : 'workUser'" class-name="avatar"/>
                <el-tooltip v-tipsDisplay :content="item.auditName" class="remarks-tooltip">
                  <span class="senderName">{{ item?.auditName || '--'}}</span>
                </el-tooltip>
              </p>
              <p v-else>
                <svg-icon :icon-class="item?.ownerName == '系统' ? 'system' : 'workUser'" class-name="avatar"/>
                <el-tooltip v-tipsDisplay :content="item.ownerName" class="remarks-tooltip">
                  <span class="senderName">{{ item?.ownerName || '--'}}</span>
                </el-tooltip>
              </p>
              <span class="contentInfo_time">{{ item?.createTime || '--'}}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <iwDrawer :visible.sync="isShowDispatchWork" :title="'派工'" size="30%" @close="isShowDispatchWork = false">
      <dispatchWork ref="dispatchWork" v-if="isShowDispatchWork" :rowData="rowData"
        @refreshDetail="refreshDispatchDetail"/>
      <template slot="footer">
        <el-button type="info" @click="isShowDispatchWork = false">取消</el-button>
        <el-button type="primary" @click="confirmDispatchWork">确定</el-button>
      </template>
    </iwDrawer>
    <iwDrawer :visible.sync="isShowExamine" :title="'审核'" size="30%" @close="isShowExamine = false">
      <examine ref="examine" v-if="isShowExamine" :rowData="rowData" 
        @refreshDetail="refreshExamineDetail"/>
      <template slot="footer">
        <el-button type="info" @click="isShowExamine = false">取消</el-button>
        <el-button type="primary" @click="confirmExamine">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Step, Steps, Divider, Image} from "element-ui"
import chartLine from "./chartLine"
import iwDrawer from "components/iw/iwDrawer.vue"
import dispatchWork from "./dispatchWork"
import examine from "./examine.vue"

export default {
  name: "warningDetail",
  components: {
    elSteps: Steps,
    elStep: Step,
    elDivider: Divider,
    elImage: Image,
    chartLine,
    iwDrawer,
    dispatchWork,
    examine
  },
  data() {
    return {
      statusButton: 0,
      expandedPanel: [],
      workOrderInfo: {},
      stepActive: 1,
      stepsFlow: [
        {
          flowStatus: "100",
          flowStatusName: "未派工",
          iconClass: "order-wpg"
        },
        {
          flowStatus: "200",
          flowStatusName: "待处理",
          iconClass: "order-dcl"
        },
        {
          flowStatus: "300",
          flowStatusName: "处理中",
          iconClass: "order-clz"
        },
        {
          flowStatus: "400",
          flowStatusName: "待审核",
          iconClass: "order-dsh"
        },
        {
          flowStatus: "500",
          flowStatusName: "已完成",
          iconClass: "order-ycl"
        }
      ],
      isShowDispatchWork: false,
      isShowExamine: false
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    srcList() {
      return this.workOrderInfo?.workDetails.flatMap(item => {
        if (!item.imageList) {
          return []
        }
        return item.imageList.map(ele => {
          return this.$imageUrls + ele
        })
      })
    }
  },
  watch: {
    "$route.query.workId": {
      handler() {
        this.getWrokDetail()    
      },
      immediate: true,
      deep: true
    },
    "$route.query.status": {
      handler(val) {
        this.statusButton = val
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    initExpandedPanel() {
      // 1. 获取 reasonList（默认空数组，避免无数据时报错）
      const reasonList = this.workOrderInfo?.recordDetails?.reasonList || []
      const reasonListLength = reasonList.length

      //   方法一：
      //   let panelIndexes = [0] // 先加入报警详情的索引 0
      //   for (let i = 0; i < reasonLength; i++) {
      //     panelIndexes.push(i + 1)
      //   } // 循环添加原因面板的索引（1, 2, ..., reasonLength）
      //   panelIndexes.push(reasonLength + 1) // 添加运维详情的索引（reasonLength + 1）
      //   this.expandedPanel = panelIndexes

      // 方法二：
      const reasonPanelIndexes = reasonListLength > 0 
        ? Array.from({length: reasonListLength}, (_, i) => i + 1) 
        : []
      const operationPanelIndex = reasonListLength + 1
      this.expandedPanel = [
        0, // 报警详情面板
        ...reasonPanelIndexes, // 所有原因列表面板
        operationPanelIndex // 运维详情面板
      ]
    },
    goBack() {
      const activeName = this.$route.query.activeName || '0'
      const pageNum = this.$route.query.pageNum || 1
      this.$router.push({
        name: "repairMag",
        params: {
          pageNum: pageNum,
          activeName: activeName
        }
        // query: {
          // activeName: activeName,
          // pageNum: pageNum
          // pageSize: pageSize
        // }
      })
    },
    toggleExpand(index) {
      this.expandedPanel = this.expandedPanel.includes(index)   
        ? this.expandedPanel.filter(item => item !== index) 
        : [...this.expandedPanel, index]
    },
    // 获取详情
    getWrokDetail() {
      http(api.eventWorkDetails, {workId: this.$route.query.workId}).then(res => {
        this.stepActive = res.status
        this.workOrderInfo = res
        this.initExpandedPanel()    
      })
    },
    // 派工
    dispatching() {
      this.isShowDispatchWork = true
      this.rowData = {
        id: this.$route.query.workId
      }
    },
    confirmDispatchWork() {
      this.$refs.dispatchWork.confirmDispatch()
    },
    refreshDispatchDetail(){
      this.isShowDispatchWork = false
      this.getWrokDetail()
    },
    // 审核
    goExamine() {
      this.isShowExamine = true
      this.rowData = {
        id: this.$route.query.workId
      }
    },
    confirmExamine() {
      this.$refs.examine.confirmExa()  
    },
    refreshExamineDetail(){
      this.isShowExamine = false
      this.getWrokDetail()
    }
  }
}
</script>
<style lang="less" scoped>
.contents {
  width: 99%;
  height: 100%;
  border-radius: 24px;
  background: var(--background1stLvContainer);

  .heads {
    width: 100%;
    height: 72px;
    display: flex;
    align-items: center;
    padding: 0 16px;
    border-bottom: 1px solid var(--border);
    .back_btn {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      color: var(--fontColorTitle);
      cursor: pointer;

      .backs {
        width: 20px;
        height: 20px;
      }
    }
    .heads_tit {
      cursor: pointer;
      width: calc(100% - 200px);
      padding-left: 4px;
      font-size: 24px;
      line-height: 24px;
      font-weight: bold;
      color: var(--fontColorTitle);
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
  }

  .contentDetail {
    display: flex;
    justify-content: space-between;
    width: 100%;
    height: calc(100% - 90px);
    margin-bottom: 16px;
    overflow: hidden;

    .left {
      width: calc(100% - 320px);
      height: 100%;
      padding: 16px 24px;
      overflow: hidden;
      overflow-y: auto;
      background: var(--background1stLvContainer);

      .workProgress {
        display: flex;
        align-items: center;

        .title_line{
          width: 4px;
          height: 20px;
          background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
          border-radius: 2px;
          margin-right: 8px;
        }
        span {
          font-size: 20px;
          color: var(--fontColorTitle);
          font-family: PingFangSC-Medium, PingFang SC;
        }
      }

      .steps {
        box-sizing: border-box;
        margin-top: 20px;
        padding: 16px 0px;
        width: 100%;
        height: 100px;
        background: var(--backgroundTransparent20);
        border-radius: 8px;
        border: 1px solid var(--border);

        /deep/ .el-step {
          .el-step__icon {
            width: 32px;
            height: 32px;
            font-size: 0;
            border: none;
          }

          .stepicon {
            width: 32px;
            height: 32px;
            background: var(--background2ndLvContainer);
          }
        }

        /deep/ .el-step__line {
          margin: 7px 25px 0 25px !important;
          background: transparent;
          height: 1px;
          border: 1px dashed;
        }

        /deep/ .el-step__line-inner {
          border-color: transparent !important;
        }

        /deep/ .el-step__title.is-success,
        /deep/ .el-step__title.is-finish {
          color: var(--fontColorTitle) !important;
          font-size: 16px;
          font-family: PingFangSC-Medium, PingFang SC;
          font-weight: 600;
          padding-bottom: 20px;
        }
      }

      .alarm_details,.over_temperature,.operation_details{
        margin-top: 16px;
        .title {
          font-size: 20px;
          color: var(--fontColorTitle);
          display: flex;
          align-items: center; 
          justify-content: space-between; 
          margin-bottom: 24px;
          .title_left{
            display: flex;
            align-items: center; 
            .title_line{
              width: 4px;
              height: 20px;
              background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
              border-radius: 2px;
              margin-right: 8px;
            }
          }
          .title_right{
            display: flex;
            align-items: center; 
            cursor: pointer;
            .el-icon-arrow-up{
              font-size: 16px;
              margin-left: 2px;
              &.up {
                transform: rotate(0deg);
                transition: transform .3s ease-in-out;
              }

              &.down {
                margin-top: 5px;
                transform: rotate(180deg);
                transition: transform .3s ease-in-out;
              }
            }
          }
        }
        .navcont{
          width: 100%;
          display: flex;
          flex-wrap: wrap;
          overflow-x: hidden;
          
          .titNav{
            width: 25%;
            margin-bottom: 16px;
            font-size: 16px;
            line-height: 22px;
            display: flex;
            align-items: center;

            span:nth-of-type(1){
              display: inline-block;
              width: 70px;
              color: var(--fontColorRegular);
            }
            span:nth-of-type(2){
              flex: 1;
              cursor: pointer;
              display: inline-block;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
              margin: 0 16px;
              color: var(--fontColorTitle);
            }
          }
        }
        .nodata{
          line-height: 80px;
          text-align: center;
        }
      }
      .over_temperature {
        .navcont{
          .titNav{
            width: 100%;
          }
          .curve{
            align-items: flex-start;
          }
        }
      }
      .operation_details{
        .navcont_box{
          .navcont_title{
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            font-size: 18px;
            color: var(--fontColorTitle);
            margin-bottom: 16px;
          }
          .navcont{
            .imgBox{
              align-items: flex-start;
              width: 100%;
              .img_title{
                margin: 0;
                color: var(--fontColorRegular);
                vertical-align: top;
              }
              ::v-deep .el_image{
                width: 100px; 
                height: 100px;
                border-radius: 8px;
                margin-left: 20px;
              }
              ::v-deep .img-item {
                position: relative; // 父容器相对定位，子元素绝对定位生效
                display: inline-block; // 适配图片宽度，避免 zoom 元素错位
              }
              ::v-deep .img-item .el_image:hover + .el_image_zoom {
                opacity: 1;
                cursor: pointer;
              }
              // 补充：.el_image_zoom 的初始样式（默认隐藏）
              ::v-deep .img-item .el_image_zoom {
                position: absolute; // 绝对定位，覆盖在图片上方
                top: 0;
                left: 20px;
                width: 100px;
                height: 100px;
                text-align: center;
                line-height: 100px;
                background: rgba(0, 0, 0, 0.5); // 半透明背景，增强可读性
                border-radius: 8px;
                color: #fff; // 图标颜色
                opacity: 0; // 默认隐藏
                transition: opacity 0.3s ease; // 过渡动画，更流畅
                pointer-events: none; // 初始隐藏时不遮挡图片点击
              }
            }
          }
        }
      }
    }

    .right {
      width: 320px;
      height: 100%;
      padding: 16px 20px;
      background: var(--background1stLvContainer);
      border-left: 1px solid var(--border);
      .titleSel {
        display: flex;
        align-items: center;
        font-size: 20px;
        margin-bottom: 20px;
        color: var(--fontColorTitle);
        .title_line{
          width: 4px;
          height: 20px;
          background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
          border-radius: 2px;
          margin-right: 8px;
        }
      }

      .flowPath {
        height: calc(100% - 50px);
        overflow: auto;

        .workFlow {
          color: var(--fontColorSecondary);
          font-size: 14px;
          margin-bottom: 16px;
          position: relative;
          display: flex;

          .contentInfo {
            display: flex;
            flex-direction: column;
            margin-left: 8px;
            p{
              display: flex;
              align-items: center;
              margin-bottom: 15px;
              .avatar{
                width: 14px;
                height: 14px;
                margin-right: 5px;
              }
            }
           
            .contentInfo_time {
              margin-bottom: 8px;
              line-height: 14px;
              height: 14px;
            }

            .remarks-tooltip {
              text-overflow: ellipsis;
              display: -webkit-box;
              // 下面这句用来控制行数
              -webkit-line-clamp: 1;
              -webkit-box-orient: vertical;
            }
            .remarks{
              cursor: pointer;
              display: block;
              width: 250px;
              color: var(--fontColorTitle);
              font-weight: 500;
              font-size: 16px;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
              margin-bottom: 5px;
            }
            .dispatch{
              display: flex;
              align-items: center;
              .executorName{
                margin-left: 5px;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                color: #00D8C3;
              }
            }
            .senderName{
              display: inline-block;
              width: 200px;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
            }
          }

          .nodes {
            display: inline-block;
            width: 7px;
            height: 7px;
            border-radius: 10px;
            border: 3px solid var(--themeColor);
            margin-left: 0px;
            margin-top: 5px;
          }

          &::after {
            content: '';
            width: 2px;
            height: 75px;
            background: var(--border);
            position: absolute;
            left: 5px;
            top: 23px;
          }
        }

        .workFlow:last-of-type::after {
          width: 0;
        }
      }
    }
  }
}
// 展开收起动画
.slide-enter-active, .slide-leave-active {
  transition: all 0.4s ease;
  max-height: 500px;
  overflow: hidden;
}
.slide-enter, .slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}
::v-deep .el-icon-arrow-up:before {
  content: "\E6E1";
}

/deep/.iw-tooltip {
  width: 230px;
}
.detail-img {
  width: 100%;
}
/deep/.el-dialog__header {
  border-bottom: none !important;
}
.falut-msg{
  margin-top: 22px;
  margin-right: 24px;
}
.links{
  color: var(--themeColor) !important;
}
.links:hover{
  cursor: pointer;
  text-decoration: underline;
}
::v-deep .el-divider{
  margin: 0 24px;
  font-size: 20px;
  background: var(--border) !important;
}
.chartsConte {
  width: 100%;
  margin-top: 10px;
  height: 220px;
  display: flex;
  .chartLine {
    flex: 1;
  }
}
.configTicket{
  width: 16px;
  height: 16px;
  margin-right: 5px;
}
</style>

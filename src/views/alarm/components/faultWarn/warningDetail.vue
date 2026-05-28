<template>
  <div class="contents">
    <div class="heads">
      <div class="titles">
        <div class="back" @click="back">
          <svg-icon icon-class="back" class-name="backs"></svg-icon>
          返回
        </div>
        <svg-icon icon-class="title" class-name="titleIcon"></svg-icon>
        <p class="tit">{{ workInfo.workName }}</p>
        <p :class="warnFaultType == 1 ? 'faultOrders' : 'alarmOrders'">{{ keyss[warnFaultType] }}工单</p>
      </div>
      <div class="btnOper" v-if="deputy=='1'">
        <!-- <el-button size="small" v-if="workInfo.status=='500'">撤销</el-button> --><!-- 已处理 -->
        <!-- <el-button size="small" v-if="workInfo.status==200||workInfo.status==400">转办</el-button> -->
        <!-- 待处理10  待审核-->
        <el-button type="primary" size="small" v-if="isShowExamine&&workInfo.status==400" @click="examine">审核
        </el-button><!-- 待审核 -->
        <el-button type="primary" size="small" v-if="isShowExecutor&&(workInfo.status==200||workInfo.status==300)"
         @click="checkInfo">{{workInfo.status == 200 ? '开始执行':'提交验收'}}
        </el-button><!-- 待处理-->
      </div>
    </div>
    <div class="contentDetail">
      <div class="left scrollWarrp">
        <div class="rejects" v-if="showReject">
          <div class="reject-left">
            <svg-icon icon-class="reject" class-name="titlesIcon"></svg-icon>
            <iw-tooltip :content="workInfo.reviewTask.advice" placement="top-start">
              <span class="reviewtext">工单驳回：{{workInfo.reviewTask.advice}}</span>
            </iw-tooltip>
          </div>
          <div class="reject-right">
            {{workInfo.backUserInfo?.nickName}}-
            {{workInfo.reviewTask.handleTimeEnd}}
            <div class="titIcon" @click="closeReject">
              <svg-icon icon-class="close" class-name="titleIcon"></svg-icon>
            </div>
          </div>
        </div>
        <p class="workProgress">
          <svg-icon icon-class="workOrder1Active" class-name="titlesIcon"></svg-icon>
          <span>工单进度</span>
        </p>
        <div class="steps">
          <el-steps :active="actives" align-center>
            <el-step v-for="item in detailContenTflow" :key="item.flowStatus" :title="item.flowStatusName">
              <svg-icon slot="icon" :icon-class="item.iconClass" class-name="stepicon"></svg-icon>
            </el-step>
          </el-steps>
        </div>
        <div class="warrp">
          <div class="title">
            <svg-icon icon-class="workDetail" class-name="titlesIcon"></svg-icon>
            <div class="tL">
              工单信息
            </div>
          </div>
          <div class="detailBox spec">
            <div class="spec-content">
              <div class="titles">
                <span class="fL">{{ keyss[warnFaultType] }}类别</span>
                <span class="fR">{{ workInfo.category }}</span>
              </div>
              <div class="titles">
                <span class="fL">{{ keyss[warnFaultType] }}类型</span>
                <span :class="'deviate' + warnFaultType">{{ workInfo.type }}</span>
              </div>
              <div class="titles">
                <span class="fL">{{ keyss[warnFaultType] }}等级</span>
                <span :class="'tag level_' + workInfo.level">
                  {{ formatCategory(criticalityArr, workInfo.level) }}
                </span>
              </div>
              <div class="titles">
                <span class="fL">报警类型</span>
                <span class="fR">
                  {{ workInfo.eventName }}
                </span>
              </div>
              <div class="titles">
                <span class="fL">{{ keyss[warnFaultType] }}信息</span>
                <span class="fR">
                  {{ workInfo.breakerName }}<span :class="'deviate' + warnFaultType">{{ workInfo.oamContent }}</span>
                </span>
              </div>
              <div class="titles">
                <span class="fL">持续时间</span>
                <span class="fR">{{ workInfo.duration }}</span>
              </div>
            </div>
            <faultMsgTable :msgList="workInfo.content" v-if="warnFaultType == 1"  class="falut-msg"></faultMsgTable>
          </div>
          <div class="detailBox box1 detailBox1">
            <div class="title">
              <svg-icon icon-class="tit2" class-name="titlesIcon"></svg-icon>
              <div class="tL">
                原因<span>或可能原因</span>
              </div>
            </div>
            <div class="b_datas-spec">
              <div v-if="workInfo.possibleReason">
                <div class="words" v-for="item in workInfo.possibleReason" :key="item">
                  {{ item }}
                </div>
              </div>
              <div class="words" v-else>设备{{keyss[warnFaultType]}}</div>
            </div>
          </div>
          <div class="detailBox box1 detailBox1">
            <div class="title">
              <svg-icon icon-class="workOpinion" class-name="titlesIcon"></svg-icon>
              <div class="tL">
                指导意见
              </div>
            </div>
            <div class="b_datas-spec">
              <div v-if="workInfo.guidance">
                <div class="words" v-for="item in workInfo.guidance" :key="item">{{ item }}</div>
              </div>
              <div class="words" v-else>无</div>
            </div>
          </div>
          <div class="detailBox box1" v-if="actives>=3">
            <div class="title">
              <svg-icon icon-class="workOperation" class-name="titlesIcon"></svg-icon>
              <div class="tL">
                运维详情
              </div>
            </div>
            <div class="b_datas yan">
              <span class="fL">真实原因</span>
              <span class="fR">{{ workInfo.reason }}</span>
            </div>
            <div class="b_datas">
              <span class="fL">解决方案</span>
              <span class="fR">{{ workInfo.solution }}</span>
            </div>
            <div class="b_datas">
              <span class="fL">审核意见</span>
              <span class="fR opinion">{{ mapResult[workInfo.result] }}</span>
            </div>
            <div class="b_datas">
              <span class="fL">附件</span>
            </div>
            <div class="fileContent">
              <div class="fileNav" v-for="item in fileList" :key="item.uid">
                <img v-if="item.name.indexOf('png')>0||item.name.indexOf('jpg')>0||item.name.indexOf('jpeg')>0||
                    item.name.indexOf('gif')>0" :src="item.url" alt="" class="fileImg" @click="dialogImg(item.url)">
                <svg-icon v-else-if="item.name.indexOf('pdf')>0" icon-class="file1" class-name="fileImg"></svg-icon>
                <!-- pdf -->
                <svg-icon v-else-if="item.name.indexOf('doc')>0||item.name.indexOf('docx')>0||
                item.name.indexOf('docm')>0" icon-class="file2" class-name="fileImg"></svg-icon> <!-- doc -->
                <svg-icon v-else-if="item.name.indexOf('xls')>0||item.name.indexOf('xlsx')>0"
                   icon-class="file3" class-name="fileImg"></svg-icon> <!-- xls -->
                <span class="name">{{ decodeURIComponent(item.name) }}</span>
                <span class="del" @click="downloads(item)"><svg-icon icon-class="export2"
                   class-name="del"></svg-icon></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="right">
        <div class="titleSel">
          <div class="titNav titleNav1" :class="isType=='1'?'show':''" @click="changeDetail('1')">
            <svg-icon v-if="isType=='2'" icon-class="workOrder1" class-name="titleIcon"></svg-icon>
            <svg-icon v-if="isType=='1'" icon-class="workOrder1Active" class-name="titleIcon"></svg-icon>
            工单信息
          </div>
          <div class="titNav" :class="isType=='2'?'show':''" @click="changeDetail('2')">
            <svg-icon v-if="isType=='1'" icon-class="workOrder2" class-name="titleIcon"></svg-icon>
            <svg-icon v-if="isType=='2'" icon-class="workOrder2Active" class-name="titleIcon"></svg-icon>
            处理流程
          </div>
        </div>
        <div class="workOrder scrollWarrp" v-if="isType=='1'">
          <div class="titles">
            <span class="fL">工单编号</span>
            <span class="fR links" @click="goDetailPage">{{ workInfo.workNo }}</span>
          </div>
          <div class="titles">
            <span class="fL">创建人</span>
            <span class="fR">{{ workInfo.createUserInfo?.nickName }} {{ workInfo.createUserInfo?.phone }}</span>
          </div>
          <!-- <div class="titles">
            <span class="fL">执行人</span>
            <span class="fR"><span v-for="item in workInfo.executorInfo"
              :key="item.userId">{{ item?.nickName }} {{ item?.phone }} <span class="punc">、</span> </span></span>
          </div> -->
          <div class="titles">
            <span class="fL">执行人</span>
            <span class="fR" v-if="workInfo.actualExecutorUserInfo?.nickName">
              {{ workInfo.actualExecutorUserInfo?.nickName }}
              {{ workInfo.actualExecutorUserInfo?.phone }}</span>
            <template v-else>
              <span v-for="item in workInfo.executorInfo" :key="item.userId" class="fR">
              {{ item?.nickName }} {{ item?.phone }} </span>
            </template>
          </div>
          <div class="titles">
            <span class="fL">负责人</span>
            <span class="fR" v-if="workInfo.actualOwnerUserInfo?.nickName">
              {{ workInfo.actualOwnerUserInfo?.nickName }} {{ workInfo.actualOwnerUserInfo?.phone }}</span>
            <span class="fR" v-else>
              <div  class="punc" v-for="item in workInfo.ownersInfo" :key="item.userId">{{ item?.nickName }}
                {{ item?.phone }} </div></span>
          </div>
          <div class="titles">
            <span class="fL">执行时间</span>
            <span class="fR">{{ workInfo.actualExecuteTimeStart?workInfo.actualExecuteTimeStart+'~':''}}
              {{ workInfo.actualExecuteTimeEnd }}</span>
          </div>
        </div>
        <div class="flowPath" v-else>
          <div class="titleFlow">工单进程</div>
          <div class="scrollWarrp">
            <div class="workFlow" v-for="item in flowList" :key="item.value">
              <span class="nodes"></span>
              <div class="contentInfo">
                <span>{{ item?.createTime }}</span>
                <iw-tooltip :content="item.remark" placement="top-start" class="remarks-tooltip">
                  <span class="remarks">{{ item.remark }}</span>
                </iw-tooltip>
                <span>{{ item?.nickName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <el-dialog title="验收信息" :visible.sync="isCheckInfo" width="640px" :close-on-click-modal="false">
      <checkInfo ref="checkInfos" v-if="isCheckInfo" :checkDetail="checkDetail" :oamContent="oamContent"
       @checkSucc="checkSuccCheckInfo" :taskId="taskId" />
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="confirmCheck">提交验收</el-button>
      </span>
    </el-dialog>
    <el-dialog title="审核" :visible.sync="isExamine" width="640px" :close-on-click-modal="false">
      <examine :taskId="taskId" :workId="workId" @checkSucc="checkSucc" />
    </el-dialog>
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img :src="diaImg" alt="" class="detail-img">
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {Dialog, Step, Steps} from "element-ui"
import http from "http"
import {includes, map} from "lodash"
import {mapGetters} from "vuex"
import checkInfo from "./checkInfo"
import examine from "./examine"
import IwTooltip from "components/iw/iwTooltip"
import faultMsgTable from "../../faultDetail/faultMsgTable.vue"

export default {
  components: {
    elSteps: Steps,
    elStep: Step,
    elDialog: Dialog,
    checkInfo,
    examine,
    IwTooltip,
    faultMsgTable
  },
  data() {
    return {
      dialogVisible: false,
      diaImg: "",
      showReject: false,
      keyss: {
        1: "故障",
        2: "告警"
      },
      fileList: [],
      mapResult: {
        0: "通过",
        1: "驳回",
        2: "转派",
        9: "处理中",
        10: "待处理"
      },
      workId: "",
      taskId: 0,
      oamContent: "",
      workInfo: {},
      isShowExecutor: false,
      isShowExamine: false, //审核
      isExamine: false,
      isCheckInfo: false,
      isType: "1",
      actives: 1,
      detailContent: {},
      detailContenTflow: [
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
          flowStatusName: "已处理",
          iconClass: "order-ycl"
        }
      ],
      flowList: [],
      warnFaultType: "1",
      criticalityArr: [],
      checkDetail: {},
      deputy: "1",
      confirmInfo: false
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"])
  },
  beforeCreate() {
    if (!this.$route.query.workNo) {
      this.$router.push("/repairMag/repairList?activeName=0")
    }
  },
  mounted() {
    if (!this.$route.query.workNo) {
      return
    }
    // 等级
    const criticality = {
      dictCode: "criticality"
    }
    http(api.subList, criticality).then(criticalitys => {
      this.criticalityArr = map(criticalitys.records, (type) => ({
        value: type.dictKey,
        label: type.dictValue
      }))
    })
    this.getWrokDetail()
    this.warnFaultType = this.$route.query.type
    this.deputy = this.$route.query.deputy
  },
  methods: {
    dialogImg(imgUrl) {
      this.dialogVisible = true
      this.diaImg = imgUrl
    },
    closeReject() {
      this.showReject = false
    },
    // 点击审核，抢单
    examine() {
      this.isExamine = true
      http(api.grabTask, {taskId: this.taskId}).then(() => {
        this.getWrokDetail()
      })
    },
    checkInfo() {
      if (this.workInfo.status == 300) {
        this.getWrokDetail()
        setTimeout(() => {
          this.isCheckInfo = true
        }, 500)
        return
      }
      if(this.workInfo.status == 200){
        this.$confirm("确定开始执行？", {
          title: "提示",
          customClass: "message - logout",
          type: "warnig",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        }).then(() => {
          http(api.grabTask, {taskId: this.taskId}).then(() => {
            this.getWrokDetail()
          })
        })
      }
    },
    // 获取详情
    getWrokDetail() {
      this.fileList = []
      let params = {
        workNo: this.$route.query.workNo,
        taskId: this.confirmInfo ? "" : this.$route.query.taskId
      }
      http(api.workFindDetails, params).then(res => {
        this.workInfo = res
        if (this.workInfo.status == 200 || this.workInfo.status == 300) {

          this.confirmInfo = true
          const executor = this.workInfo.executor?.split(",")
          this.isShowExecutor = includes(executor, this.getAccountNameCn.userId.toString())
        }
        if (this.workInfo.status == 400) {
          const examine = this.workInfo.owner?.split(",")
          this.isShowExamine = includes(examine, this.getAccountNameCn.userId.toString())
        }
        let arr = res.fileResourceUrls ? res.fileResourceUrls?.split(",") : []
        this.result = res.result
        if (res.result == 1) {
          this.showReject = true
        }

        if (arr.length > 0) {
          for (let i in arr) {
            let pathType = arr[i].slice(arr[i].lastIndexOf("/") + 1)
            this.fileList.push({url: this.$imageUrls + arr[i], name: pathType, fileUrl: arr[i]})
          }
        }
        this.actives = Number(res.status) / 100
        this.taskId = res.taskId
        this.workId = res.workId
        this.oamContent = res.oamContent
        this.$set(this.checkDetail, "reason", res.reason)
        this.$set(this.checkDetail, "solution", res.solution)
        this.$set(this.checkDetail, "fileList", this.fileList)
        res.result == 1 ? this.detailContenTflow.filter(e => e["flowStatusName"] == "处理中")[0]["flowStatusName"] =
          "驳回" : this.detailContenTflow.filter(e => e["flowStatusName"] == "处理中")[0]
      })
      let obj = {
        workNo: this.$route.query.workNo
      }
      http(api.findTimeline, obj).then(res => {
        this.flowList = res
      })
    },
    // 下载文件
    downloads(item) {
      window.location.href = item.url
    },
    checkSuccCheckInfo() {
      this.isCheckInfo = false
      this.isExamine = false
      this.getWrokDetail()
    },
    // 验收成功
    checkSucc(type) {
      if (!type) {
        this.$router.push({
          path: "/repairMag/repairList?activeName=1"
        })
      } else {
        this.getWrokDetail()
      }
      this.isCheckInfo = false
      this.isExamine = false
    },
    // 提交验收
    confirmCheck() {
      this.$refs.checkInfos.confirmAdd()
    },

    cancel() {
      this.isCheckInfo = false
    },
    // 工单信息  处理流程切换
    changeDetail(type) {
      this.isType = type
    },
    // 数组过滤label
    formatCategory(arr, cellValue) {
      for (let item in arr) {
        if (arr[item].value === cellValue) {
          return arr[item].label
        }
      }
    },
    // 返回
    back() {
      this.$router.go(-1)
    },
    goDetailPage(){
      this.$router.push({
        name: "repairMag",
        params: {  
          workNo: this.workInfo.workNo
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.contents {
  width: 1200px;
  margin: auto;
  display: flex;
  flex-direction: column;

  .heads {
    display: flex;
    justify-content: space-between;
    margin: 16px 0;

    .titles {
      display: flex;
      align-items: center;

      .back {
        background: var(--background1stLvContainer);
        width: 80px;
        height: 32px;
        line-height: 32px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: var(--fontColorTitle);
        cursor: pointer;

        .backs {
          width: 16px;
          height: 16px;
        }
      }

      .titleIcon {
        width: 24px;
        height: 24px;
        margin-left: 16px;
      }

      .tit {
        padding-left: 4px;
        font-size: 24px;
        line-height: 24px;
        font-weight: bold;
        color: var(--fontColorTitle);
      }

      // 告警
      .alarmOrders {
        width: 72px;
        height: 24px;
        line-height: 24px;
        border-radius: 4px;
        border: 1px solid var(--warn);
        color: var(--warn);
        font-size: 14px;
        font-weight: 100;
        padding: 0 5px;
        border-radius: 4px;
        margin-left: 8px;
        text-align: center;
      }

      //故障
      .faultOrders {
        width: 72px;
        height: 24px;
        line-height: 24px;
        border-radius: 4px;
        color: var(--error);
        border: 1px solid var(--error);
        font-size: 14px;
        font-weight: 100;
        padding: 0 5px;
        border-radius: 4px;
        margin-left: 8px;
        text-align: center;
      }
    }
  }
  /deep/.iw-tooltip {
    width: 230px;
  }
  .contentDetail {
    display: flex;
    justify-content: space-between;
    height: 100%;
    margin-bottom: 16px;
    overflow: hidden;

    .left {
      width: 864px;
      padding: 16px 24px;
      overflow: hidden;
      overflow-y: auto;
      background: var(--background1stLvContainer);
      .rejects {
        border: 1px solid var(--errorAlpha10Per);
        background: var(--errorAlpha06Per);
        border-radius: 4px;
        margin-bottom: 16px;
        display: flex;
        padding: 19px 16px;
        justify-content: space-between;
        .reject-left {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: var(--fontColorRegular);
          .titlesIcon {
            width: 20px;
            height: 20px;
            margin-right: 5px;
          }
          .reviewtext {
            overflow: hidden;
            text-overflow: ellipsis; //文本溢出显示省略号
            white-space: nowrap; //文本不会换行
          }
        }
        .reject-right {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: var(--fontColorRegular);
          .titIcon {
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .titleIcon {
            width: 20px;
            height: 20px;
            margin-left: 8px;
          }
        }
      }

      .workProgress {
        font-size: 16px;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: bold;
        color: var(--fontColorTitle);

        .titlesIcon {
          width: 16px;
          height: 16px;
          margin-right: 8px;
          vertical-align: middle;
        }

        span {
          vertical-align: middle;
        }
      }

      .steps {
        box-sizing: border-box;
        margin-top: 20px;
        padding: 16px 0px;
        width: 816px;
        height: 100px;
        background: var(--background2ndLvContainer);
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

      .warrp {
        margin-top: 16px;

        .title {
          color: var(--fontColorTitle);
          font-size: 16px;
          line-height: 16px;
          margin-top: 16px;
          display: flex;
          align-content: center;
          font-weight: bold;

          .titlesIcon {
            width: 16px;
            height: 16px;
            margin-right: 8px;
            vertical-align: middle;
          }

          .tL {
            display: flex;
          }

          .tR {
            display: flex;
            color: var(--fontColorRegular);
            font-size: 16px;
            cursor: pointer;

            .dropdownIcon {
              width: 16px;
              height: 16px;
            }
          }

          .go {
            transform: rotate(-180deg);
            transition: 0.3s;
          }

          .gos {
            transform: rotate(0);
            transition: 0.3s;
          }

          .workIcon {
            display: block;
            width: 16px;
            height: 16px;
            margin: 0 3px;
          }
        }

        .detailBox {
          font-size: 14px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border);
          display: flex;
          flex-wrap: wrap;

          &.spec{
            flex-wrap: nowrap;
            justify-content: space-between;
            .spec-content{
              flex: 1;
              .titles {
                width: 100%;
                flex-direction: row;
                align-items: center;
                .fL{
                  margin-bottom: 0;
                }
                .fR,.deviate1,.deviate2,.tag{
                  margin-left: 16px;
                }
              }
            }
          }

          .b_datas {
            margin-bottom: 24px;
            margin-top: -10px;
            display: flex;

            &-spec {
              display: flex;
              flex-direction: column;
              margin-bottom: 24px;
            }

            .words {
              color: var(--fontColorRegular);
              font-size: 14px;
              line-height: 14px;
              margin-top: 10px;
            }

            .fL {
              width: 60px;
              color: var(--fontColorRegular);
            }

            .fR {
              width: calc(100% - 80px);
              color: var(--fontColorTitle);
              margin-left: 16px;
              word-wrap: break-word;
              word-break: break-all;
              display: flex;
              flex: 1;
              flex-wrap: wrap;
            }
          }

          .fileContent {
            width: 100%;
            padding: 0 16px;
            margin-top: -10px;
            background: var(--background2ndLvContainer);

            .fileNav {
              width: 100%;
              display: flex;
              align-items: center;
              line-height: 52px;
              border-bottom: 1px solid var(--border);
              color: var(--fontColorRegular);
              position: relative;
              font-size: 14px;

              .fileImg {
                width: 20px;
                height: 20px;
                margin-right: 16px;
              }

              .name {
                width: 80%;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
              }

              .del {
                width: 16px;
                height: 16px;
                position: absolute;
                right: 0;
                top: 10px;
                cursor: pointer;
              }
            }
          }

          .yan {
            margin-top: 10px;
          }

          .titles {
            width: 33%;
            line-height: 14px;
            margin-top: 24px;
            display: flex;
            flex-direction: column;

            .fL {
              display: inline-block;
              color: var(--fontColorRegular);
              margin-bottom: 12px;
            }

            .fR {
              color: var(--fontColorTitle);

              span {
                margin-left: 8px;
              }
            }

            .deviate1 {
              color: var(--error);
            }

            .deviate2 {
              color: var(--warn);
            }

            .tag {
              display: inline-block;
              width: 64px;
              height: 28px;
              line-height: 28px;
              text-align: center;
              border-radius: 4px;
              font-size: 14px;

              &.level_1 {
                color: #d92b38;
                background: rgba(217, 43, 56, 0.1);
              }

              &.level_2 {
                color: #f2a230;
                background: rgba(242, 162, 48, 0.1);
              }

              &.level_3 {
                color: #3377ff;
                background: rgba(51, 119, 255, 0.1);
              }
            }
          }

          .title {
            font-size: 16px;
            margin-bottom: 16px;
            color: var(--fontColorTitle);

            span {
              color: var(--fontColorSecondary);
              margin-left: 8px;
            }
          }
        }

        .detailBox1 {
          padding: 0 !important;
        }

        .box1 {
          flex-direction: column;

          &:last-of-type {
            border-bottom: none;
          }
        }
      }
    }

    .right {
      width: 320px;
      display: flex;
      flex-direction: column;
      padding: 16px 20px;
      background: var(--background1stLvContainer);
      .titleSel {
        display: flex;
        justify-content: space-between;

        .titNav {
          width: 92px;
          height: 48px;
          //   line-height: 48px;
          display: flex;
          justify-content: center;
          align-items: center;
          margin: 0 8px;
          box-sizing: border-box;
          cursor: pointer;
          position: relative;
        }

        .show {
          font-weight: 500;
          font-size: 14px;
          color: var(--fontColorTitle);
          border-bottom: 3px solid var(--themeColor);
        }

        .titleIcon {
          width: 16px;
          height: 16px;
          margin-right: 4px;
        }
      }

      .titleNav1::after {
        content: '';
        width: 2px;
        height: 16px;
        background: var(--border);
        position: absolute;
        right: -38px;
      }

      .workOrder {
        overflow: auto;
        padding-bottom: 24px;
        .titles {
          line-height: 14px;
          margin-top: 32px;
          display: flex;
          flex-direction: column;

          .fL {
            display: inline-block;
            color: var(--fontColorRegular);
            margin-bottom: 12px;
          }

          .fR {
            display: flex;
            flex-wrap: wrap;
            line-height: 20px;
            color: var(--fontColorTitle);

            .punc{
              width: 100%;
              line-height: 24px;
            }
          }
        }
      }

      .flowPath {
        height: 100%;
        .scrollWarrp {
          height: 90%;
          overflow: auto;
        }
        .titleFlow {
          font-size: 16px;
          font-weight: bold;
          color: var(--fontColorTitle);
          margin: 20px 0;
        }

        .workFlow {
          color: var(--fontColorRegular);
          font-size: 14px;
          margin-bottom: 16px;
          position: relative;
          display: flex;

          .contentInfo {
            display: flex;
            flex-direction: column;
            margin-left: 8px;

            span {
              margin-bottom: 8px;
              line-height: 14px;
              height: 14px;
            }

            .remarks-tooltip {
              color: var(--fontColorTitle);
              font-weight: bold;
              text-overflow: ellipsis;
              display: -webkit-box;
              // 下面这句用来控制行数
              -webkit-line-clamp: 1;
              -webkit-box-orient: vertical;
              margin-bottom: 8px;
            }
          }

          .nodes {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 10px;
            border: 1px solid var(--themeColor);
            margin-left: 0px;
          }

          &::after {
            content: '';
            width: 2px;
            height: 75px;
            background: var(--border);
            position: absolute;
            left: 5px;
            top: 12px;
          }
        }

        .workFlow:last-of-type::after {
          width: 0;
        }
      }
    }
  }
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
</style>

<template>
  <div class="timing-content">
    <div class="topTitle">
      <span class="left-title">
        <svg-icon icon-class="timing" class-name="left-title-icon"></svg-icon>
        定时任务列表
      </span>
      <el-button size="small" type="primary" @click="dialogVisibleTotal=true"><img :src="$loadImg('/icon/adds.svg')"
                                                                                   alt="新增"/> 添加定时
      </el-button>
    </div>
    <div class="tabs-bar">
      <div class="tabs-bar-item" :class="{'active':activeTab==index}" @click="handleClick(index)"
           v-for="(item,index) in types" :key="item.label">
        {{ item.timingSpanName }}
        <span style="margin-left: 4px;" v-if="item.num>0">({{ item.num }})</span>
        <div class="bot-line"></div>
      </div>
    </div>
    <div class="tab-bot-content scrollWarrp">
      <div class="tabs-title">
        <div class="normal-div">任务名称</div>
        <div class="normal-div">执行时间</div>
        <div class="normal-div">执行周期</div>
        <div class="name-div">设备</div>
        <div class="state-div">状态</div>
        <div class="operation-div">操作</div>
      </div>
      <el-collapse v-if="dataList.length > 0">
        <el-collapse-item class="tabs-item" v-for="(item, ind) in dataList" :key="item.name">
          <template slot="title">
            <div class="tabs-item-title">
              <div class="tabs-item-title-left">
                <div class="normal-div" @click="item.showList=!item.showList">
                  <span v-if="item.showList">
                    <svg-icon icon-class="time-list-open" class-name="expland-icon"></svg-icon>
                  </span>
                  <span v-else>
                    <svg-icon icon-class="time-list-close" class-name="expland-icon"></svg-icon>
                  </span>
                  <el-tooltip v-if="String(item.timingName).length > 15" class="item" effect="dark"
                    :content="item.timingName" placement="top-start">
                    <div>{{ item.timingName }}</div>
                  </el-tooltip>
                  <div v-else>{{ item.timingName }}</div>
                </div>
                <div class="normal-div">
                  <template v-if="item.switchType==0">
                    分闸：{{ item.timingOpen }}
                  </template>
                  <template v-if="item.switchType==1">
                    合闸：{{ item.timingClose }}
                  </template>
                  <template v-if="item.switchType==2">
                    分闸：{{ item.timingOpen }}<br/>
                    合闸：{{ item.timingClose }}
                  </template>
                </div>
                <div class="normal-div">
                  <pre class="tabs-item-title-des-first">{{getWeekText(item.timingWeeks)}}</pre>
                </div>
                <div class="name-div ">
                  <el-tooltip v-if="String(getBreakerText(item.timingBreakers)).length > 30" class="item" effect="dark"
                    :content="getBreakerText(item.timingBreakers)" placement="top-start">
                    <div class="des-names">{{ getBreakerText(item.timingBreakers) }}</div>
                  </el-tooltip>
                  <div v-else class="des-names">{{ getBreakerText(item.timingBreakers) }}</div>
                </div>
                <div class="state-div"  @click.stop>
                  <el-switch class="" :active-value="0" :value="item.state" :inactive-value="1"
                            @change="timeAble($event,item,ind)"></el-switch>
                </div>
                <div class="operation-div"  @click.stop>
                  <span @click="editTiming(item)">
                    编辑
                  </span>
                  <span @click="deleteTiming(item)">
                    <svg-icon icon-class="delete" class-name="group-btns-icon"></svg-icon>
                  </span>
                </div>
              </div>
            </div>
          </template>
          <div class="device-list">
            <div class="device-list-item" v-for="(item,index) in item.timingBreakers" :key="index">
              <span class="device-name">
                <img class="device-name-icon" :src="$loadImg('/icon/control-breaker.svg')" alt="">
                {{ item.breakerName }}
              </span>
              <span class="device-type">{{ item.loadType || "--" }}</span>
              <span class="device-address">{{ item.domainCascadeCodeName }}</span>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      <div v-if="dataList.length==0" class="noData">暂无数据</div>
    </div>
    <iwDrawer
        :visible.sync="dialogVisibleTotal"
        direction="rtl"
        size="25%"
        :title="(modalType==2?'编辑':'添加')+'定时'"
        custom-class="demo-drawer"
        @close="cancelSubmit('modelData')"
        ref="drawer">
      <el-form label-position="top" :rules="rules" inline :model="modelData" class="saveForm" ref="modelData">
        <el-form-item label="任务名称" prop="timingName">
          <el-input v-model.trim="modelData.timingName" clearable placeholder="请输入任务名称"
                    maxlength="30"></el-input>
        </el-form-item>
        <el-form-item label="选择设备" prop="breakerCodes">
          <iw-select-tree-with-tags v-if="dialogVisibleTotal" :tree-props="treeProps" checkStrictly
                                    :defaultSelected="modelData.defaultBreakerCode" class="select-tree"
                                    :treeData="treeData" multiple @checkChange="getChecked" lazy
                                    :loading="selectTreeLoading" @loadNode="loadTreeNode"
                                    ref="treeSelect" :remote-method="searchTree"
                                    :locate-tree-api="locateTreeApi"/>
        </el-form-item>
        <el-form-item label="选择操作" prop="type">
          <el-checkbox-group v-model="modelData.type">
            <el-checkbox :label="0">分闸</el-checkbox>
            <el-checkbox :label="1">合闸</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="执行周期" prop="cycle">
          <div class="cycle-list">
            <div class="cycle-list-item" :class="{'active':item.isChecked}" @click="changeCycle(item)"
                 v-for="item in cycleList" :key="item.name">{{ item.name }}
            </div>
          </div>
          <!-- <el-checkbox-group class="spec-cycle" v-model="modelData.cycle">
            <el-checkbox-button v-for="item in cycleList" :label="item.value" :key="item.value">{{item.name}}</el-checkbox-button>
          </el-checkbox-group> -->
        </el-form-item>
        <el-form-item label="合闸时间" v-show="showCloseTime">
          <el-time-picker v-model="modelData.timingClose"
                          format="HH:mm:ss"
                          value-format="HH:mm:ss"
                          placeholder="合闸时间"></el-time-picker>
        </el-form-item>
        <el-form-item label="分闸时间" v-show="showOpeningTime">
          <el-time-picker v-model="modelData.timingOpen"
                          format="HH:mm:ss"
                          value-format="HH:mm:ss"
                          placeholder="分闸时间"></el-time-picker>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button type="info" @click="cancelSubmit('modelData')">取消</el-button>
        <el-button type="primary" @click="submitTiming('modelData')">提交</el-button>
      </template>
    </iwDrawer>
  </div>
</template>

<script>
import api from "api"
import {Collapse, CollapseItem, Switch, TimePicker, Tooltip} from "element-ui"
import http from "http"
import {clone, filter, includes, map, uniq} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import bus from "components/common/bus"
import IwDrawer from "components/iw/iwDrawer.vue"
import IwSelectTreeWithTags from "components/iw/iwSelectTreeWithTags.vue"
import SvgIcon from "components/svg/svgIcon.vue"
import {SUPPORT_TIME_OPEN_CLOSE_DOMAINS} from "utils/constants"

export default {
  name: "timingControlContent",
  components: {
    elSwitch: Switch,
    elTimePicker: TimePicker,
    elTooltip: Tooltip,
    SvgIcon,
    IwDrawer,
    IwSelectTreeWithTags,
    elCollapse: Collapse,
    elCollapseItem: CollapseItem
  },
  props: {
    filter: {
      value: Object
    },
    treeData: {
      type: Array
    }
  },
  data() {
    return {
      weekMap: {"1": "周一", "2": "周二", "3": "周三", "4": "周四", "5": "周五", "6": "周六", "7": "周天"},
      rules: {
        timingName: [
          {required: true, message: "请输入任务名称", trigger: "blur"},
          {min: 1, max: 30, message: "长度在 5 到 30 个字符", trigger: "blur"}
        ],
        breakerCodes: [
          {required: true, message: "请选择设备", trigger: "blur"}
        ],
        type: [
          {required: true, message: "请选择操作", trigger: "blur"}
        ],
        cycle: [
          {required: true, message: "请选择执行周期", trigger: "blur"}
        ]
      },
      modalType: 1,
      modelData: {
        timingName: "",
        breakerCodes: [],
        defaultBreakerCode: [],
        type: [],
        timingClose: "",
        timingOpen: "",
        cycle: []
      },
      cycleList: [{
        name: "日",
        value: 7,
        isChecked: false
      },
      {
        name: "一",
        value: 1,
        isChecked: false
      },
      {
        name: "二",
        value: 2,
        isChecked: false
      },
      {
        name: "三",
        value: 3,
        isChecked: false
      },
      {
        name: "四",
        value: 4,
        isChecked: false
      },
      {
        name: "五",
        value: 5,
        isChecked: false
      },
      {
        name: "六",
        value: 6,
        isChecked: false
      }],
      dialogVisibleTotal: false,
      activeTab: "0",
      types: [],
      value: "1",
      dataList: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainName",
        disabled: (data) => !SUPPORT_TIME_OPEN_CLOSE_DOMAINS.includes(data.domainType)
      },
      enableDomainTypes: SUPPORT_TIME_OPEN_CLOSE_DOMAINS,
      selectTreeLoading: false,
      locateTreeApi: api.timingControlLocateTree
    }
  },
  watch: {
    filter: {
      immediate: true,
      deep: true,
      handler() {
        this.getData()
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    showCloseTime() {
      return includes(this.modelData.type, 1)
    },
    showOpeningTime() {
      return includes(this.modelData.type, 0)
    },
    getWeekText() {
      return (list) => {
        let str = ""
        if(list == ""){
          return str
        }else{
          list = list.split(",").sort()
          if (list.length) {
            for (let index = 0; index < list.length; index++) {
              str += this.weekMap[list[index]]
              if (index >= 0 && index < list.length - 1) {
                str += index == 2 || index == 5 ? "、" + "\n" : "、"
              }
            }
          }
        }
        return str
      }
    },
    getBreakerText() {
      return (list) => {
        let str = ""
        if (list.length) {
          for (let index = 0; index < list.length; index++) {
            str += list[index].breakerName
            if (index >= 0 && index < list.length - 1) {
              str += ","
            }
          }
        }
        return str
      }
    }
  },
  mounted() {
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadTreeNode(node, resolve) {
      if (node?.data?.cateDomainTreeVoList?.length) {
        resolve(node.data.cateDomainTreeVoList)
      } else {
        let isRootDomain = node?.level === 0
        const domainCode = isRootDomain ? -1 : node?.data?.domainCode
        http(api.loadTimingControlTreeLazy, {projectId: this.getStationCode, domainCode})
          .then(res => {
            resolve(res || [])
            if (isRootDomain) {
              this.$nextTick(() => {
                this.$refs.treeSelect?.expandTreeNode(res?.[0]?.domainCode)
              })
            }
          })
          .catch(() => resolve([]))
      }
    },
    searchTree(query, resolve) {
      if (query?.length <= 1) {
        resolve?.([])
      } else {
        this.selectTreeLoading = true
        this.cancelRequest(api.timingControlLazySearch.url)
        http(api.timingControlLazySearch, {auth: true, projectId: this.getStationCode, keyword: query})
          .then(res => resolve?.(res || []))
          .catch(() => resolve?.([]))
          .finally(() => this.selectTreeLoading = false)
      }
    },
    cancelSubmit(formName) {
      this.dialogVisibleTotal = false
      this.$refs[formName].resetFields()
      this.resetData()
    },
    handleClick(val) {
      this.activeTab = val
      this.getTimingList()
    },
    getChecked(data) {
      console.log(data)
      this.modelData.breakerCodes = uniq(map(data, "breakerCode"))
    },
    getData() {
      let obj = {
        projectId: this.getStationCode,
        ...this.filter,
        timingWeeks: this.filter?.timingWeeks?.length > 0 ? this.filter.timingWeeks.join(",") : ""
      }
      this.cancelRequest(api.controlTimingSpan.url)
      http(api.controlTimingSpan, obj).then(res => {
        this.types = res
        this.getTimingList()
      })
    },
    getTimingList() {
      let obj = {
        projectId: this.getStationCode,
        time: this.types[this.activeTab].timingSpanName,
        ...this.filter,
        timingWeeks: this.filter?.timingWeeks?.length > 0 ? this.filter.timingWeeks.join(",") : ""
      }
      this.cancelRequest(api.controlTimingSearch.url)
      http(api.controlTimingSearch, obj).then(res => {
        res.forEach(item => {
          item.showList = false
        })
        this.dataList = res || []
      })
    },
    //设备递归循环
    traverseTree(data) {
      data.forEach(item => {
        if (includes(this.enableDomainTypes, item.domainType)) {
          this.$set(item, "disabled", false)
          // this.traverseTree2(item)
        } else {
          this.$set(item, "disabled", true)
          if (item.cateDomainTreeVoList) {
            this.traverseTree(item.cateDomainTreeVoList)
            // item.cateDomainTreeVoList.forEach(element => {
            //   this.traverseTree(element)
            // })
          }
        }
      })
    },
    submitTiming(name) {
      this.$refs[name].validate((valid) => {
        if (valid) {
          if (this.showCloseTime && !this.modelData.timingClose) {
            this.$message({
              type: "error",
              message: "请设置合闸时间"
            })
            return
          }
          if (this.showOpeningTime && !this.modelData.timingOpen) {
            this.$message({
              type: "error",
              message: "请设置分闸时间"
            })
            return
          }
          if (this.modelData.timingClose == this.modelData.timingOpen) {
            this.$message({
              type: "error",
              message: "分合闸时间不能一致"
            })
            this.loading = false
            return
          }
          let obj = {
            ...this.modelData,
            defaultBreakerCode: [],
            projectId: this.getStationCode,
            timingWeeks: this.modelData.cycle.join(","),
            switchTypes: this.modelData.type,
            timingId: this.modalType == 2 ? this.modelData.timingId : ""
          }
          http(this.modalType == 2 ? api.controlTimingModify : api.controlTimingAdd, obj).then(() => {
            this.cancelSubmit(name)
            this.getData()
            bus.$emit("timingRefresh")
          })
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    resetData() {
      this.modelData = {
        timingName: "",
        breakerCodes: [],
        defaultBreakerCode: [],
        type: [],
        timingClose: "",
        timingOpen: "",
        cycle: []
      }
      this.modalType = 1
      this.cycleList.map(item => item.isChecked = false)
    },
    changeCycle(item) {
      this.$set(item, "isChecked", !item.isChecked)
      this.modelData.cycle = map(filter(this.cycleList, {"isChecked": true}), "value")
    },
    editTiming(item) {
      this.modalType = 2
      this.modelData.defaultBreakerCode = []
      this.modelData = {
        timingId: item.timingId,
        timingName: item.timingName,
        breakerCodes: [],
        defaultBreakerCode: clone(item.timingBreakers),
        timingClose: item.timingClose,
        timingOpen: item.timingOpen,
        type: item.switchType == 0 ? [0] : item.switchType == 1 ? [1] : [0, 1],
        cycle: item.timingWeeks.split(",")
      }
      const timingWeeks = item.timingWeeks.split(",")
      this.cycleList.forEach(item => {
        if (includes(timingWeeks, item.value.toString())) {
          item.isChecked = true
        }
      })
      this.dialogVisibleTotal = true
    },
    timeAble(value, item) {
      http(api.controlTimingAble, {timingId: parseInt(item.timingId)}).then(() => {
        this.getTimingList()
      })
    },
    deleteTiming(item) {
      this.$confirm("确定删除此定时？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info",
        confirmButtonClass: "del-button"
      }).then(() => {
        http(api.controlTimingRemove, {timingId: parseInt(item.timingId)}).then(() => {
          this.getData()
          bus.$emit("timingRefresh")
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import url('taskList.less');

.timing-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  height: 100%;

  .topTitle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    padding: 20px 16px;
    width: 100%;

    .left-title {
      display: flex;
      align-items: center;
      font-size: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      line-height: 18px;

      &-icon {
        width: 18px;
        height: 18px;
        margin-right: 5px;
      }
    }

    .right-btn {
    }
  }

  .tabs-bar {
    padding: 16px 0px 0 0px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid var(--border);
    margin: 0 16px 16px;

    /deep/ .el-tabs {
      .el-tabs__nav-wrap::after {
        height: 1px !important;
      }
    }

    &-item {
      cursor: pointer;
      padding: 20px 0;
      font-size: 16px;
      font-weight: 500;
      color: var(--fontColorRegular);
      line-height: 16px;
      position: relative;

      &.active {
        color: var(--fontColorTitle);

        .bot-line {
          width: 100%;
          height: 3px;
          background: var(--themeColor);
          position: absolute;
          bottom: 0px;
          border-radius: 2px;
        }
      }

      .value {
        margin-left: 8px;
        background: var(--backgroundWhole);
        padding: 4px;
        color: var(--fontColorSecondary);
        border-radius: 4px;
      }

      & + .tabs-bar-item {
        margin-left: 36px;
      }
    }
  }
}

.saveForm {
  display: flex;
  flex-wrap: wrap;
  // border: 1px solid red;
  .el-form-item {
    width: 100%;
    margin-bottom: 10px;
    margin-right: 0%;

    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }

    .el-date-editor.el-input, .el-date-editor.el-input__inner {
      width: 100%;
    }
  }
}

.cycle-list {
  display: flex;
  align-items: center;

  &-item {
    cursor: pointer;
    padding: 13px;
    font-size: 14px;
    font-weight: 400;
    line-height: 14px;
    background: var(--backgroundWhole);
    border-radius: 4px;
    color: var(--fontColorTitle);
    box-sizing: border-box;
    width: 42px;
    height: 42px;

    & + .cycle-list-item {
      margin-left: 10px;
    }

    &.active {
      border: 1px solid var(--themeColor);
      background: var(--themeColorAlpha10Per);
      color: var(--themeColor);
    }
  }
}

.el-button--primary {
  // color: var(--fontColorTitle);
  background-color: var(--themeColor);
  border-color: var(--themeColorHover)
}

.noData {
  font-size: 20px;
}

.group-btns-icon {
  vertical-align: top;
  margin-top: 1px;
  color: var(--error) !important;
}
/deep/ .el-collapse{
  border-top: none;
  border-bottom: none;
  padding: 0 16px;
  .el-collapse-item{
    padding-left: 0;
    padding-right: 0;
    .el-collapse-item__header{
      width: 100%;
      border-bottom: none;
      .tabs-item-title{
        width: 100%;
        .tabs-item-title-left{
          width: 100%;
          display: flex;
          justify-content: flex-start;
          padding: 0 19px;
          .normal-div {
            flex: 1;
            display: flex;
            padding: 0 5px;
            position: relative;
          }
          .operation-div{
            flex: .4;
            display: flex;
            align-items: center;
            span{
              height: 20px;
              line-height: 20px;
            }
            span:nth-last-child(1){
              height: 20px;

              .group-btns-icon{
                width: 16px;
                height: 20px;
              }
            }
          }
          .name-div {
            flex: 2;
            overflow: hidden;
            position: relative;
            .des-names{
              width: calc(100% - 22px);
              
            }
          }

          .state-div {
            flex: .8;
          }
        }
      }

      .el-collapse-item__arrow{
        display: none;
      }
    }
    .el-collapse-item__wrap{
      border-bottom: none;
      .el-collapse-item__content{
        padding-bottom: 0;
        .device-list {
          background: var(--background2ndLvContainer);
          border: 1px solid var(--border);
          padding: 16px 16px 7px 16px;
          margin-left: 20px;
          margin-top: 10px;
          border-radius: 4px;

          &-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 9px;
            font-size: 14px;
            font-weight: 400;
            color: var(--fontColorTitle);
            line-height: 14px;

            & + .device-list-item {
              border-top: 1px solid var(--border);
              padding-top: 18px;
              // padding-bottom: 9px;
            }

            .device-name-icon {
              width: 20px;
              height: 20px;
              margin-right: 8px;
            }

            .device-name {
              flex: .5;
              display: flex;
              align-items: center;
            }

            .device-type {
              flex: .5;

            }

            .device-address {
              flex: 2.06;
            }
          }
        }
      }
    }
  }
  /deep/ .el-collapse-item:nth-child(1){
    border-top: none;
  }
}
</style>
<style lang="less">
.del-button{
  color:#fff;
  background-color: var(--themeColor);
  border-color: var(--themeColorHover);
  &:hover,&:focus{
    color:#fff;
    background-color: var(--themeColorHover);
    border-color: var(--themeColorHover);
  }
}
</style>

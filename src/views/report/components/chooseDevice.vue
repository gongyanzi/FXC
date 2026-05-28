<template>
  <div class="drawer">
    <div class="pointContainer">
      <div class="pointContent">
        <div class="content_label">
          选择设备
        </div>
        <div class="content_list ">
          <el-input placeholder="请输入搜索内容" v-model.trim="filterText" 
            class="input-with-select" :maxlength="30" suffix-icon="el-icon-search">
              <el-select v-model="breakerGroupList" slot="prepend" clearable placeholder="设备类型" 
                @change="getTreeData" class="sels deviceSearch " multiple collapse-tags>
                <el-option v-for="item in deviceTypeList" :key="item.breakerGroup" 
                :label="item.breakerGroupName" :value="item.breakerGroup">
                </el-option>
              </el-select>
            </el-input>
          <el-tree ref="selectTree" :data="treeData" check-on-click-node :props="treeProps"
             node-key="domainCode" :show-checkbox="true" class="selectTree scrollWarrp"
             @check="handleCheckChange" v-loading="treeLoading"  default-expand-all 
            :filter-node-method="filterNode" >
            <span slot-scope="{ data }" class="custom-tree-node" :class="{
            'is-active-tree-node': data.domainCode === currentNodeKey,
            'has-child': hasChildNode(data)}">
            <span class="tree-label">
              <iw-tooltip :content="data.domainName" placement="top-start">
                {{ data.domainName }}
              </iw-tooltip>
              </span>
            </span>
          </el-tree>
        </div>
        <!-- :default-expanded-keys="defaultDomainCodeList" -->
      </div>
      <div class="pointContent">
        <div class="content_label">
          已选设备
        </div>
        <div class="content_list">
          <div class="total top_tip">按住可实现拖拽排序</div>
          <ul class="list scrollWarrp" v-loading="pointLoading">
            <li v-for="(items,index) in finalCheckedArr" class="list-item" draggable="true" 
              @dragstart="handleDragStart($event, items)"  @dragover.prevent="handleDragOver($event, items)"
              @dragenter="handleDragEnter($event, items)"  @dragend="handleDragEnd($event, items)" :key="index"
              > 
              <span class="domainName">{{ items?.domainName }}</span>
              <span @click="deletSelected(items)">
                <svg-icon icon-class="close" class-name="close"></svg-icon>
              </span>
            </li>
          </ul>
          <div class="deviceNodata" v-if="finalCheckedArr.length === 0">暂无数据</div> 
          <div class="total">已选 {{finalCheckedArr.length}} 项</div>
        </div>
      </div>
    </div>
    <div class="footer">
      <el-button :loading="loading" type="info" @click="closeDraw('modelData')">取消</el-button>
      <el-button :loading="loading" type="primary" @click="confirm">确定</el-button>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {Tree} from "element-ui"
import IwTooltip from "components/iw/iwTooltip.vue"
import {getDomainIcon} from "utils/domain"

export default {
  components: {
    elTree: Tree,
    IwTooltip
  },
  props: {
    defaultDomainCodeList: {}
  },
  data() {
    return {
      treeLoading: false,
      checkedPoints: [],
      assetStations: [],
      currentNode: "",
      loading: false,
      pointLoading: false,
      filterText: "",
      checkNodeStr: "",
      currentNodeKey: "",
      searchObj: {},
      deviceTypeList: [],
      treeData: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainName",
        disabled: this.isDisabledNode
      },
      selectPointList: [],
      finalCheckedArr: [],
      deviceList: [],
      breakerGroupList: [],
      currentNodeArr: [],
      currentData: {},
      D06List: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.getDeviceTypeList()
    this.getTreeData()
  },
  beforeDestroy() {
    this.cancelRequest(api.historyParameterTree.url)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getDeviceTypeList(){
      let params = {
        projectId: this.getStationCode
      }
      http(api.historyParameterGroupBreak, params).then(res=>{
        this.deviceTypeList = res
      })
    },
    getTreeData(){
      this.treeLoading = true
      this.pointLoading = true
      this.treeData = []
      let params = {
        projectId: this.getStationCode
      }
      this.breakerGroupList?.length ? params.breakerGroupList = this.breakerGroupList : ""
      http(api.historyParameterTree, params).then((res) => {
        this.treeData = res || []
        this.treeLoading = false
        this.pointLoading = false
        if( this.defaultDomainCodeList.length ){
          this.$nextTick( () => {
            this.$refs.selectTree.setCheckedKeys(this.defaultDomainCodeList)
          } )
          this.initTreeStatus(this.treeData )
          this.getSelectItem(this.treeData)
          let finalCheckedArr = []
          this.defaultDomainCodeList.map(item => {
            let data = this.finalCheckedArr.filter(t => {
              return item === t.domainCode
            })
            finalCheckedArr.push(data[0])
          })
          this.finalCheckedArr = JSON.parse(JSON.stringify(finalCheckedArr))
        }
      })
    },
    handleTree(data){
      data.map( val => {
        if( val.cateDomainTreeVoList?.length ){
          this.handleTree(val.cateDomainTreeVoList)
        }
        this.isDisabledNode(val)
      } )
    },
    isDisabledNode(nodeData) {
      if ( nodeData.domainType == "HL" || nodeData.loadLine == "1" || this.pointLoading) {
        return true
      }else{
        return false
      }
    },
    //默认选择树节点
    initTreeStatus(data){
      data.map( item => {
        if( item?.cateDomainTreeVoList?.length ){
          this.initTreeStatus(item.cateDomainTreeVoList)
        }else{
          if( this.defaultDomainCodeList.includes(item.domainCode) && !this.isDisabledNode(item)){
            item.isSelect = true
          }else{
            item.isSelect = false
          }
        }
      } )
    },
    handleCheckChange(checked, data){
      this.finalCheckedArr = []
      this.currentNodeArr = []
      this.deviceList = []
      this.pointLoading = true
      let deviceList = data.checkedNodes.filter(item => {
        return item.domainCategory === "D06" && item.communicationFlag != 0 
        && item.domainType !== "HL" && item.loadLine != "1"
      })
      let codeList = [] 
      deviceList.map(item => {
        codeList.push(item.breakerCode) 
      })
      this.getBreakerList(codeList)
    },
    getBreakerList(data){
      
      this.getDevicePoint(data)
    },
    getDevicePoint(data){
      this.currentNode  = []
      if(this.$refs.selectTree.getCheckedNodes().length === 0){
        this.currentNode = []
        this.finalCheckedArr = []
        this.pointLoading = false
      }else{
        this.cancelRequest(api.queryPointByCodeList.url)
        http( api.queryPointByCodeList, data ).then( res => {
          let unpointsList = res.unpointsList.map( item => {
            return item.breakerCode
          } )
          let pointsList = res.pointsList.map( item => {
            return item.breakerCode
          } )
          if( unpointsList.length > 0 ){
            this.$message({
              type: "warning",
              message: "已过滤无测点设备"
            })
          
          }
          this.$refs.selectTree.setChecked(data, false, false)
          this.handleChangeTreeStatus(data)
          this.handleSelectTree(this.treeData[0], pointsList)
          this.currentNode = pointsList || []
          this.$nextTick(() => {
            this.getSelectItem(this.treeData)
          })
          this.pointLoading = false
        } ) 
      }
     
    },
    handleSelectTree(data, pointsList){
      if( data?.cateDomainTreeVoList?.length ){
        data?.cateDomainTreeVoList.map(item => {
          this.handleSelectTree(item, pointsList)
        })
      }else{
        if( pointsList.includes(data.breakerCode) ){
          data.isSelect = true
        }else{
          data.isSelect = false
        }
      }
    },
    handleChangeTreeStatus(data, val){
      if( data?.cateDomainTreeVoList?.length ){
        data?.cateDomainTreeVoList.map(item => {
          this.handleChangeTreeStatus(item, val)
        })
      }else{
        data.isSelect = !data.isSelect
      }
    },
    getSelectItem(data){
      data.map( item => {
        if( item?.cateDomainTreeVoList?.length ){
          this.getSelectItem(item.cateDomainTreeVoList)
        }else{
          if( item.isSelect && this.finalCheckedArr){
            this.finalCheckedArr.push(item)
          }
        }
      } )
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    showBadge(nodeData) {
      return nodeData.level === 2
    },
    showStatusIcon(nodeData) {
      return nodeData.level >= 3 && nodeData.showFlag > 0
    },
    getNodeIcon(data) {
      return getDomainIcon(data.breakerLargeType)
    },
    filterNode(filterValue, data) {
      if (!filterValue) {
        return true
      }
      return data?.domainName?.indexOf(filterValue.trim()) !== -1
    },
    handleDragStart(e, items) {
      this.dragging = items //开始拖动时，暂时保存当前拖动的数据。
    },
    handleDragEnd() {
      this.dragging = null //拖动结束后，清除数据
    },
    handleDragOver(e) {
      e.dataTransfer.dropEffect = "move" //在dragenter中针对放置目标来设置!
    },
    handleDragEnter(e, items) {
      e.dataTransfer.effectAllowed = "move" //为需要移动的元素设置dragstart事件
      if (items == this.dragging) {
        return 
      }
      let newItems = [...this.finalCheckedArr] //拷贝一份数据进行交换操作。
      let src = newItems.indexOf(this.dragging) //获取数组下标
      let dst = newItems.indexOf(items)
      newItems.splice(dst, 0, ...newItems.splice(src, 1)) //交换位置
      this.finalCheckedArr = newItems
    },

    deletSelected(item) {
      let finalCheckedArr = this.finalCheckedArr.filter( t => {
        return item.domainCode != t.domainCode
      } )
      this.finalCheckedArr = finalCheckedArr
      this.handleChangeTreeStatus(item)
      this.$refs.selectTree.setCheckedNodes(this.finalCheckedArr)
    },
    closeDraw() {
      this.$emit("closeDeviceDialog")
    },
    confirm() {
      //根据设备大类，将设备分组
      if( this.finalCheckedArr.length ){
        let domainCodeList = this.finalCheckedArr.map(  item => {
          return item.domainCode
        })
        this.handlerDatas()
        this.$emit( "handleDeviceList", {val: this.handlerDatas(),
          deviceNum: this.finalCheckedArr.length, domainCodeList: domainCodeList} )
      }else{
        this.$message({
          type: "error",
          message: "请至少选择一个设备"})
      }
    },
    //合并大类相同的数据
    handlerDatas(){
      const sameObj = {}
      this.finalCheckedArr.forEach((item) => {
        const {breakerLargeType} = item //解构赋值
        if (!sameObj[breakerLargeType]) {
          sameObj[breakerLargeType] = {
            breakerLargeType,
            children: []
          }
        } 
        sameObj[breakerLargeType].children.push(item)
      })
      let deviceList = []
      for( let item in sameObj ){
        deviceList.push(sameObj[item])
      }
      return deviceList
    }
  },
  watch: {
    filterText(val) {
      this.$refs.selectTree.filter(val)
    }
  }
}
</script>
<style lang="less" scoped>
/deep/.el-dialog__header {
  padding: 0;
}
/deep/.el-dialog .el-dialog__body {
  padding: 0;
}
/deep/.el-dialog__headerbtn .el-dialog__close {
  font-size: 18px;
  color: var(--dropdown-color);
  line-height: 30px;
  font-weight: bold;
}
.drawer{
  .pointContainer{
    display: flex;
    justify-content: space-between;
    .pointContent{
      width: 516px;
      .content_label{
        font-size: 14px;
        font-weight: 500;
        color: var(--fontColorTitle);
      }
      .content_list{
        border: 1px solid var(--border);
        border-radius: 8px;
        height: 480px;
        margin-top: 14px;
        padding: 16px;
        position: relative;
        .selectTree{
          width: 100%;
          margin-top: 10px;
          overflow: auto;
          height: 398px;

        }
        /deep/ .input-with-select .sels {
          width: 115px !important;
        }
        .input-with-select{
          width: calc(100% - 16px);
            margin: 0 8px;
          /deep/.el-input-group__prepend{
            border-color: var(--border);
          }
        }
       /deep/.el-select{
        background: var(--background1stLvContainer) !important;

       }
        /deep/.deviceSearch {
          .el-input__inner{
            border-right: none!important;
            border-left: none!important;
            border-radius: 4px 0 0 4px;
          }
        }
        /deep/.el-tree{
          color: var(--fontColorTitle);
        }
        /deep/.el-tree__empty-text{
          font-size: 16px;
          color: var(--fontColorSecondary);
        }
        /deep/.el-tree-node{
          padding: 6px 0;
        }
        /deep/.el-tree-node__expand-icon{
          color:var(--fontColorTitle);
        }
        /deep/.el-tree-node__expand-icon.is-leaf{
          color: transparent;
        }
        /deep/.el-tree-node__content:hover{
          // background: none!important;
        }
        .tree_name{
          padding: 10px 12px;
          border-radius: 4px;
        }
        .custom-tree-node:not(.has-child) {
          .node-marks {
            margin-right: 24px;
          }
        }
        .tree_name:hover{
          background: var(--backgroundWhole);
        }
        
        .isActive{
          color: var(--themeColor);
        }
        .searchInput{
          margin: 8px;
          width: calc(100% - 16px);
        }
        .checkBox{
          height: 380px;
          overflow: auto;
        }
        /deep/.el-checkbox{
          display: block;
          padding: 6px 13px;
          margin: 6px 0;
          border-radius: 4px;
        }
        /deep/.deviceSearch .el-input__inner{
          border-left: 1px solid var(--border)!important;
        }
        /deep/.deviceSearch .el-input__inner:hover{
          border-left: 1px solid var(--themeColor)!important;
          border-right: 1px solid var(--themeColor)!important;

        }
        /deep/.el-checkbox:hover{
          background: var(--backgroundWhole);
        }
        /deep/.el-input-group__prepend{
          border-left: 0;
        }
        /deep/.el-select__tags{
          max-width: 100%!important;
        }
        .list{
          margin-top: 24px;
          overflow: auto;
          height: 400px;
          .list-item{
            margin: 10px 0;
            list-style: none;
            padding: 5px 8px;
            border-radius: 4px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            .domainName{
              color: var(--fontColorTitle);
            }
            .close{
              width: 14px;
              height: 14px;
              cursor: pointer;
            }
          }
          .list-item:hover{
            background: var(--backgroundWhole);
          }
        }
        .deviceNodata{
          position: absolute;
          left: calc(50% - 24px);
          top: calc(50% - 24px);
          font-size: 16px;
        }
      }
      .content_list{
        padding-left: 8px;
        padding-right: 8px;
      }
      .total{
        position: absolute;
        bottom: 0;
        left: 0;
        border-top: 1px solid var(--border);
        height: 40px;
        color: var(--fontColorSecondary);
        font-size: 14px;
        width: 514px;
        padding: 13px 16px;
        line-height: 12px;
      }
      .top_tip{
        top: 0;
        border-top: none;
        border-bottom: 1px solid var(--border);
      }
    }
      
  }
  
  
}
.footer {
  height: 40px;
  display: flex;
  justify-content: flex-end;
  margin: 16px 0;
  
}
</style>

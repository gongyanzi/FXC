<template>
  <div class="drawer">
    <div class="pointContainer">
      <div class="pointContent">
        <div class="content_label">
          监测设备类型
        </div>
        <div class="content_list scrollWarrp">
          <el-tree v-loading="loading1" :data="treeData" :props="defaultProps" @node-click="handleNodeClick" 
          default-expand-all class="tree scrollWarrp">
            <span slot-scope="{data}" :class="{'isActive':data.breakerCode === currentBreakCode
            &&!data.children ,'tree_name': !data.children }" >
              {{ data.domainName }}
            </span>
          </el-tree>
        </div>
      </div>
      <div class="pointContent">
        <div class="content_label">
          选择测点
        </div>
        <div class="content_list">
          <el-input prefix-icon="el-icon-search" placeholder="请输入搜索内容" 
          class="searchInput" v-model="filterText" clearable></el-input>
          <div class="checkBox scrollWarrp" v-loading="loading1">
            <div v-for="(item,index) in pointList" :key="index">
              <div class="groupTagName">{{ item.groupTagName }}</div>
              <el-checkbox-group v-model="checkedPoints" 
              @change="(val) => handleCheckedPointChange(val,item.confVoList)">
                <el-checkbox v-for="(t,i) in item.confVoList" :label="t.groupCode" 
                :key="i">{{t.groupName}}</el-checkbox>
              </el-checkbox-group>
            </div> 
            
          </div>
          <div class="deviceNodata" v-if="pointList.length === 0">暂无数据</div> 
          <div class="total">共{{totalNum}}项</div>
        </div>
      </div>
      <div class="pointContent">
        <div class="content_label">
          已选测点
        </div>
        <div class="content_list">
          <div class="total top_tip">按住可实现拖拽排序</div>
          <ul class="list scrollWarrp" v-loading="loading1">
            <li v-for="(items,index) in finalCheckedArr" class="list-item" draggable="true" 
              @dragstart="handleDragStart($event, items)"  @dragover.prevent="handleDragOver($event, items)"
              @dragenter="handleDragEnter($event, items)"  @dragend="handleDragEnd($event, items)" :key="index"
              > 
              <iw-tooltip :content="items.breakerLargeTypeName+ '/' + items.domainName +'/'+ items.groupName" 
              placement="top-start">
                {{ items.breakerLargeTypeName+ '/' + items.domainName +'/'+ items.groupName }}
              </iw-tooltip>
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

export default {
  components: {
    elTree: Tree,
    IwTooltip
  },
  props: { 
    deviceGroup: {},
    defaultPointList: {}
  },  
  data() {
    return {
      loading1: false,
      checkedPoints: [],
      assetStations: [],
      isIndeterminate: true,
      checkAll: false,
      currentdomainName: "",
      loading: false,
      filterText: "",
      checkNodeStr: "",
      treeData: [],
      defaultProps: {
        children: "children",
        label: "breakerLargeType"
      },
      currentLabel: "",
      selectPointList: [],
      finalCheckedArr: [],
      pointList: [],
      defaultPointArr: [],
      currentBreakCode: "",
      totalNum: 0
    }
  },

  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.initTreeData()
    console.log(this.deviceGroup)
  },
  beforeDestroy() {
    this.cancelRequest(api.getBeakerLargeTypeList.url)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    initTreeData(){
      this.loading1 = true
      http(api.getBeakerLargeTypeList).then(res=>{
        this.loading1 = false
        let treeData = JSON.parse(JSON.stringify(this.deviceGroup))
        this.$nextTick( () => {
          treeData.map( item => {
            let filterItem = res.filter(t => {
              if(t.breakerLargeType === item.breakerLargeType){
                console.log(t.breakerLargeTypeName)
                return t.breakerLargeTypeName
              }
            })
            console.log(filterItem[0]?.breakerLargeTypeName)
            item.domainName = filterItem[0]?.breakerLargeTypeName
            let children = JSON.parse(JSON.stringify(item.children)).slice(0, 1)
            item.children = children
            item.children[0].groupItemArr = []
          } )
          this.treeData = JSON.parse(JSON.stringify(treeData))
          //回显时，默认选择第一个设备，展示对应的测点并且选中，最右侧展示所有已选择的测点
          if( this.defaultPointList.length ){
            let defaultPoint = []
            this.finalCheckedArr = defaultPoint
            this.currentBreakCode = this.treeData[0].children[0].breakerCode
            let defaultPointList = this.handlerPoints(this.defaultPointList)
            defaultPointList.map( item => {
              let breakerLargeTypeName = ""
              res.map(t => {
                if(t.breakerLargeType === item.breakerLargeType){
                  breakerLargeTypeName = t.breakerLargeTypeName
                }
              })
              this.filterGroupName(item.children[0], item.children[0].groupCodesArray, breakerLargeTypeName)
            } )
            this.getPonitList(this.currentBreakCode)
          }
        } )
      })
    },
    //将设备大类相同的数据合并
    handlerPoints(data){
      const sameObj = {}
      data.forEach((item) => {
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
    },
    filterGroupName(val, groupCodesArray, breakerLargeTypeName){
      http(api.historyParameterPointList, {breakCode: val.breakerCode}).then(res => {
        let groupName = ""
        groupCodesArray.map( groupCode => {
          res.map( item => {
            item.confVoList.map( t => {
              if( t.groupCode === groupCode ){
                groupName =  t.groupName
              }
            } )
          } )
          let defaultPoint = {}
          defaultPoint = {
            breakerCode: val.breakerCode,
            groupCode: groupCode,
            groupName: groupName,
            domainCode: val.domainCode,
            domainName: val.domainName,
            breakerLargeType: val.breakerLargeType,
            breakerLargeTypeName: breakerLargeTypeName
          }
          this.treeData.map( t => {
            if( t.children[0].breakerLargeType === val.breakerLargeType ){
              t.children[0].groupArray = val.groupCodesArray
              t.children[0].groupItemArr.push(defaultPoint)
              t.children[0].pointList = JSON.parse(JSON.stringify(this.defaultPointArr))
              this.$nextTick(() => {
                this.checkedPoints = t.children[0].groupArray ? t.children[0].groupArray : [] 
              })
            }
          } )
        } )
        this.getSelectPoint()
      })
    },
    handleNodeClick(val){
      if( !val.breakerCode ){
        return
      }
      if( this.currentdomainName === val.domainName ){
        this.currentBreakCode = ""
        this.pointList = []
        this.defaultPointArr = []
        this.currentdomainName = ""
      }else{
        this.currentdomainName = val.domainName
        this.currentBreakCode = val.breakerCode
        this.getPonitList(val.breakerCode)
      }
    },
    getPonitList(val){
      http(api.historyParameterPointList, {breakCode: val}).then(res => {
        this.pointList = JSON.parse(JSON.stringify(res))
        this.defaultPointArr = res
        this.treeData.map( item => {
          if( item.children[0].breakerCode === val ){
            item.children[0].pointList = JSON.parse(JSON.stringify(this.defaultPointArr))
            this.$nextTick(() => {
              this.checkedPoints = item.children[0].groupArray ? item.children[0].groupArray : [] 
            })
          }
        } )

      })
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
      let finalCheckedArr = this.finalCheckedArr.filter(t => {
        return item.groupCode !== t.groupCode
      })
      this.finalCheckedArr = finalCheckedArr
      this.checkedPoints = this.checkedPoints.filter(t => {
        return item.groupCode !== t
      })
      this.treeData.map( t => {
        // if( t.children[0].breakerCode === item.breakerCode ){
        let groupItemArr = t.children[0]?.groupItemArr.filter( groupItem => {
          return groupItem.groupCode !== item.groupCode
        } )
        t.children[0].groupItemArr = JSON.parse(JSON.stringify(groupItemArr))
        t.children[0].groupArray = groupItemArr.map(group => {
          return group.groupCode
        })
        // }
      } )
      if(this.checkedPoints.length  === 0 ){
        this.currentBreakCode = ""
        this.pointList = []
        this.defaultPointArr = []

      }
    },
    handleCheckedPointChange(val) {
      this.treeData.map( item => {
        item.children.map( t => {
          if( t.breakerCode === this.currentBreakCode ){
            t.groupArray = val
            t.groupItemArr = this.filterGroup(val, t.pointList)
          }
        } )
      } )
      console.log(this.treeData)
      this.getSelectPoint()
    },
    filterGroup(val, pointList){
      let totalConfVoList = []
      if(pointList){
        pointList.forEach( item => {
          totalConfVoList.push(...item.confVoList)
        } )
        let confVoList = totalConfVoList.filter( item => {
          return val.includes(item.groupCode)
        } )
        return confVoList
      }
    },
    getSelectPoint(){
      let finalCheckedArr = []
      this.treeData.map( item => {
        if( item.children[0]?.groupItemArr?.length > 0 ){
          item.children[0].groupItemArr.map( t => {
            finalCheckedArr.push( {
              breakerCode: item.children[0].breakerCode,
              breakerLargeTypeName: item.domainName,
              breakerLargeType: item.breakerLargeType,
              domainName: item.children[0].domainName,
              groupCode: t.groupCode,
              groupName: t.groupName
            } )
          } )
        }
      } )
      this.finalCheckedArr = finalCheckedArr
    },
    closeDraw() {
      this.$emit("closePointDialog")
    },
    confirm(){
      if( this.deviceGroup.length !== this.handlerDatas().length){
        this.$message({
          type: "error",
          message: "每种设备至少选择一个测点"})
      }else{
        this.$emit("handlePointList", {defaultPointList: this.handlerDatas(), finalCheckedArr: this.finalCheckedArr})

      }
    },
    handlerDatas(){
      const sameObj = {}
      this.finalCheckedArr.forEach((item) => {
        const {breakerCode} = item //解构赋值
        if (!sameObj[breakerCode]) {
          sameObj[breakerCode] = {
            breakerCode,
            breakerLargeType: item.breakerLargeType,
            groupCodesArray: []
          }
        } 
        sameObj[breakerCode].groupCodesArray.push(item.groupCode)
      })
      let deviceList = []
      for( let item in sameObj ){
        deviceList.push(sameObj[item])
      }
      return deviceList
    },
    searchPoint(str){
      this.pointList = JSON.parse(JSON.stringify(this.defaultPointArr))
      let pointList = []
      this.pointList.map( item => {
        let confVoList = item.confVoList.filter( t => {
          if( t.groupName.includes(str) ){
            return t
          }
        } )
        item.confVoList = confVoList
        if( item.confVoList.length > 0 ){
          pointList.push(item)
        }
      } )
      this.pointList = JSON.parse(JSON.stringify(pointList))
    }
  },
  watch: {
    checkNodeStr(){
      this.checkedPoints = []
    },
    filterText(val){
      this.searchPoint(val)
    },
    pointList: {
      deep: true,
      handler(val){
        let totalConfVoList = []
        val.map( item => {
          totalConfVoList.push(...item.confVoList)
        } )
        this.totalNum = totalConfVoList.length
      }
    }
    
  }
}
</script>
<style lang="less" scoped>
/deep/.assets-tree-wrapper{
  padding:0 24px;
}
/deep/.assets-tree-list{
  padding: 0;
}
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
      width: 338px;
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
        padding: 10px 16px;
        position: relative;
        .tree{
          overflow: auto;
          height: 460px;
        }
        /deep/.el-tree{
          color: var(--fontColorTitle);
        }
        /deep/.el-tree-node{
          padding: 6px 0;
        }
        /deep/.el-tree-node__expand-icon{
          color:var(--fontColorRegular);
        }
        /deep/.el-tree-node__expand-icon.is-leaf{
          color: transparent;
        }
        /deep/.el-tree-node__content:hover{
          background: none!important;
        }
        .tree_name{
          padding: 10px 12px;
          border-radius: 4px;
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
          height: 370px;
          overflow: auto;
        }
        /deep/.el-checkbox{
          display: block;
          padding: 6px 13px;
          margin-top: 6px;
          border-radius: 4px;
          color: var(--fontColorTitle);
        }
        /deep/.el-checkbox:hover{
          background: var(--backgroundWhole);
        }
        /deep/.el-checkbox-group{
          display: flex;
          flex-wrap: wrap;
        }
       
        .groupTagName{
          font-size: 14px;
          line-height: 14px;
          margin: 8px 0;
          margin-bottom: 0;
          color: var(--fontColorSecondary);
        }
        .list{
          margin-top: 40px;
          height: 378px;
          overflow: auto;
          .list-item{
            margin: 10px 0;
            list-style: none;
            padding: 5px 8px;
            border-radius: 4px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color:var(--fontColorTitle);
            cursor: pointer;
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
        width: 336px;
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

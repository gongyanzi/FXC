<template>
  <div class="container scrollWarrp" v-show="showTree" >
    <vue2-org-tree
      :data="data"
      :horizontal="true"     
      collapsable
      @on-expand="onExpand"
      @on-node-click="NodeClick"
      :renderContent="renderContent"
  />
  </div>
</template>
<script>
import {getDomainIcon} from "utils/domain"
import {mapGetters} from "vuex"
import {LOAD_TYPE, SUPPORT_MONITOR_DOMAINS} from "utils/constants"
import {isEmpty} from "lodash"
export default{
  data(){
    return{
      showTree: false,
      data: {},
      currentData: {}
    }
  },
  props: {
    HLTreeData: {}
  },
  computed: {
    ...mapGetters("theme", ["getTheme"])
  },
  created(){
  },
  mounted(){
    this.getData()
  },
  watch: {
    HLTreeData: {
      deep: true,
      handler(){
        this.getData()
      }
    }
  },
  methods: {
    getData(){
      this.data = JSON.parse(JSON.stringify(this.HLTreeData)) 
      if( this.data.cateDomainTreeVoList && this.data.cateDomainTreeVoList.length > 0 ){
        let loadDeviceArr = []
        let notLoadDeviceArr = []
        let data = {}
        this.data.cateDomainTreeVoList.map( item => {
          if( LOAD_TYPE.includes(item.domainType) ){
            loadDeviceArr.push(item)
          }else{
            notLoadDeviceArr.push(item)
          }
          if( loadDeviceArr.length > 0 ){
            data = {
              loadType: true,
              loadDeviceArr: loadDeviceArr
            }
          }
        } )
        if( !isEmpty(data) ) {
          this.data.children = [...notLoadDeviceArr, data] 
        }else{
          this.data.children = notLoadDeviceArr
        }
      }else{
        this.data.children = []
      }
      this.data.id =  this.data.domainCode
      if( this.data.children && this.data.children.length > 0 ){
        this.data.expand = true
        this.traverseTree(this.data?.cateDomainTreeVoList)
      }
      if(!isEmpty(this.data) && this.data.id){
        this.showTree = true
      }else{
        this.showTree = false
      }
    },
    traverseTree(data) {
      data.forEach(item => {
        if (item.cateDomainTreeVoList && item.cateDomainTreeVoList.length > 0) {
          item.id = item.domainCode
          let loadDeviceArr = []
          let notLoadDeviceArr = []
          item.cateDomainTreeVoList.map( t => {
            if( LOAD_TYPE.includes(t.domainType) ){
              loadDeviceArr.push(t)
            }else{
              notLoadDeviceArr.push(t)
            }
          } )
          if( loadDeviceArr.length > 0 ){
            let data = {
              loadType: true,
              loadDeviceArr: loadDeviceArr
            }
            item.children = [...notLoadDeviceArr, data]
          }else{
            item.children = JSON.parse(JSON.stringify(item.cateDomainTreeVoList))
          }
          this.traverseTree(item.children)
        }else{
          item.children = []
          item.id = item.domainCode
        }
      })
    },
    //渲染节点
    renderContent(h, data) {
      let that = this
      if(data.domainType === "D01"){
        // eslint-disable-next-line no-undef
        return (
          <div class="level1">
            <svg-icon icon-class="loopBuilding"  class-name="imgIcon" ></svg-icon>
            <div class="firstName">
              <span>{data.domainName}</span>
            </div>
          </div>
        )
      }else{
        let iconStr = that.getNodeIcon(data)
        let switchClass = data?.switchGateSign === 0 ? "switchOpen" : 
          (data?.switchGateSign === 1) ? "switchClose" : "noswitch"
        let isDark = this.getTheme === "dark" ? "level2 level2_dark" : "level2"
        let onlineStr = (data.onlineSign == 1 ? "online" : "outline" ) 
        if( data.loadType ){
          let eles = []
          let loadisDark = isDark + " loadContent"
          data?.loadDeviceArr.forEach( t => {
            let loadIcon = that.getNodeIcon(t)
            let loadIsonline = t.onlineSign == 1 ? "online" : "outline"
            eles.push( 
              <div class={loadisDark}  >
                <div class="breakerName">
                  <svg-icon  class-name="node-icon"
                    icon-class={loadIcon} />
                  <span class={"status-pot" + " " + this.getSpotClass(t)}/>
                  <div class={loadIsonline} > 
                    {  t.domainName }
                  </div>
                </div>
                <svg-icon class-name="node-icon largeSize" 
                  icon-class={this.getLoadIcon(t)} />
              </div>)
          })
          return (
            <div class="loadBox">
              {eles}
            </div>
          )
        }else{
          
          return (
            <div class={isDark} >
              <div class="breakerName">
                <svg-icon class-name="node-icon" icon-class={iconStr} />
                <span class={"status-pot" + " " + this.getSpotClass(data)} ></span>
                <span />
                <div class={onlineStr} >{ data.domainName }</div>
              </div>
              <div class="breakerSwitch" >
                <svg-icon icon-class={switchClass} class-name={this.handleSvgClass(data)} />
              </div>
            </div>
          )
        }
        
      }
      
    },
    getNodeIcon(data) {
      return getDomainIcon(data?.domainType)
    },
    handleSvgClass(val){
      let className = val?.switchGateSign === 0 ? "switchOpen" : 
        (val?.switchGateSign === 1) ? "switchClose" : "noswitch"
      let className2 = this.getTheme === "dark" ? " dark" : ""
      return className + className2
    },
    getSpotClass(data) {
      let str = data?.showFlag == 1 ? "warn" : ( data?.showFlag == 2 ? "error" : "" )
      return str
    },
    getLoadIcon(data){
      if( data.onlineSign === 1 && ( data.domainType === "ZM" || data.domainType === "KT")){
        if( data?.lightStatus ){
          return "load_online"
        }else{
          return "load_outline"
        }
      }else{
        return ""
      }
    },
    isSupportRealtimeMonitor(domain) {
      return SUPPORT_MONITOR_DOMAINS.includes(domain.domainType)
    },
    //点击节点
    NodeClick(e, data) {

      this.currentData = data
      let classStr = e.srcElement.className
      if( classStr === "outline" || classStr === "online" ){
        if (this.isSupportRealtimeMonitor(this.currentData)) {
          this.$router.push({
            path: "/monitor/ele/monitoring",
            query: {domainCode: this.currentData.domainCode}
          })
        }
      }
    },
    //默认展开
    toggleExpand(data, val) {
      if (Array.isArray(data)) {
        data.forEach(item => {
          this.$set(item, "expand", val)
          if (item.children) {
            this.toggleExpand(item.children, val)
          }
        })
      } else {
        this.$set(data, "expand", val)
        if (data.children) {
          this.toggleExpand(data.children, val)
        }
      }
    },
    collapse(list) {
      list.forEach(child => {
        if (child.expand) {
          child.expand = false
        }
        child.children && this.collapse(child.children)
      })
    },
    //展开
    onExpand(e, data) {
      if ("expand" in data) {
        data.expand = !data.expand
        this.data = JSON.parse(JSON.stringify(this.data))
        if (!data.expand && data.children) {
          this.collapse(data.children)
        }
      } else {
        this.$nextTick( () => {
          this.$set(data, "expand", true)
          this.data = JSON.parse(JSON.stringify(this.data))
        } )
      }
    }
  }
}


</script>
<style scoped lang="less">
.container{
  width: 100%;
  height: 100%;
  overflow: auto;
  margin-top: 100px;
  
}
/deep/.org-tree-container{
  background: var(--background1stLvContainer);
}
/deep/.org-tree-node-label .org-tree-node-label-inner{
  padding: 10px 20px;
}
/deep/.horizontal .org-tree-node-children{
  vertical-align: middle;
}
/deep/.horizontal .org-tree-node-children:before{
  top: calc(50% - 2px);
  left: -20px;
  width: 39px;
  height: 0;
  border-left: 0;
  border-top: 4px solid var(--topologyBorder);
}
/deep/.horizontal .org-tree-node:not(:only-child):after{
  width: 39px;
  border-top: 4px solid var(--topologyBorder);
}
/deep/.horizontal .org-tree-node:after{
  height: calc(50% - 4px);
}
/deep/.horizontal .org-tree-node-children  .org-tree-node:only-child:before{
  top: -2px;
  border-bottom: 4px solid var(--topologyBorder);
  width: 40px;
}

/deep/.horizontal .org-tree-node:not(:last-child):after{
  border-left: 4px solid var(--topologyBorder);
}
/deep/.horizontal .org-tree-node:not(:first-child):before{
  border-left: 4px solid var(--topologyBorder);
}

/deep/ .org-tree-node-label-inner{
  box-shadow: none;
}
/deep/.org-tree-node-btn{
  border: 3px solid var(--topologyBorder);
  top: calc(50% - 1.5px);
  background: var(--background1stLvContainer);
}
/deep/.org-tree-node-btn:before{
  border-top: 3px solid var(--border);
  top: calc(50% - 1.5px);
}
/deep/.org-tree-node-btn:after{
  border-left: 3px solid var(--border);
  left: calc(50% - 1.5px);
}
/deep/.org-tree-node-btn.expanded:after{
  display: none;
}
/deep/.horizontal.collapsable .org-tree-node.collapsed .org-tree-node-label:after{
  top: -2px;
  left: calc(100% - 20px);
  width: 40px;
  border-bottom: 4px solid var(--topologyBorder);
}
/deep/.level1{
    background: linear-gradient(270deg,
    var(--themeColorAlpha10Per) 0%,
    rgba(0, 0, 0, 0) 100%);
    border-radius: 4px;
    padding-bottom: 15px;
    padding: 10px 15px;
    opacity: 0.9;
    border: 3px solid var(--themeColor);
    width: 72px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    span{
      display: inline-block;
      width: 24px;
      text-align: center;
    }
    .imgIcon {
      width: 56px;
      height: 56px;
      margin: 5px;
      color: var(--themeColor);
    }
  .firstName{
    font-size: 24px;
    width: 24px;
    text-align: center;
    color: var(--themeColor);
    font-weight: bolder;
  }
}
/deep/.level2{
  width: 250px;
  background: #FFFFFF;
  border-radius: 4px;
  opacity: 0.9;
  border: 3px solid var(--topologyBorder);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5px 0 5px 10px;
  .breakerName{
    font-size: 16px;
    text-align: left;
    max-width: 134px;
    overflow: hidden;
    display: flex;
    align-items: center;
    position: relative;
    cursor: pointer;
    div{
      max-width: 300px;
      padding: 10px 0;
    }
    .online{
      color: #00CC00;
    }
    .outline{
      color: var(--fontColorDisabled);
    }
    
  }
  .node-icon{
    width: 20px;
    height: 16px;
    color:var(--fontColorRegular);
    flex-shrink:0
  }
  .status-pot {
    position: absolute;
    left: 13px;
    top: calc(50% + 2px);
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;

    &.warn {
      background: #F2A230;
    }

    &.error {
      background: #D92B38;
    }
  }
}
/deep/.breakerSwitch{
    flex: 1;
    margin-left: 4px;
    position: relative;
    .switchClose{
      width: 50px;
      height: 10px;
      position: absolute;
      right: 20px;
      z-index: 10;
      top: calc(50% - 5px);
      background:#fff
    }
    .switchOpen{
      height: 30px;
      top: calc(50% - 24px);
      width: 50px;
      position: absolute;
      right: 20px;
      z-index: 10;
      background:#fff
    }
    .noswitch{
      display: none;
    }
    .dark{
      background: #282c38;
    }
  }
  /deep/.breakerSwitch::after{
    content: '';
    width: 100%;
    border-bottom: 4px solid var(--topologyBorder);
    transform: translate3d(-1px, 0, 0);
    position: absolute;
    top: calc(50% - 2px);
    left: 0;
  }
  /deep/.level2_dark{
    background: #282c38;
  }
  /deep/.loadBox{
    border: 4px solid var(--topologyBorder);
  }
  /deep/ .loadContent{
    align-items: center;
    justify-content: space-between;
    padding:14px 24px;
    border: none!important;
    
      .breakerName{
        max-width: 100%;
        .online{
          color: #00CC00!important;
        }
        .outline{
          color: var(--fontColorDisabled)!important;
        }
      }
     
      .largeSize{
        width: 24px!important;
        height: 24px!important;
      }
      .singleRow{
        width: 180px;
        white-space:nowrap;
        overflow:hidden;
        text-overflow:ellipsis;
        padding: 0;
        .domain-name-tooltip{
          width: 130px;
        }
        .large{
          width: 180px;
        }
    }
  }
</style>

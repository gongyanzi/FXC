<template>
  <div class="topoContent">
    <div class="topoTool">
      <el-button type="primary" @click="addFromBtn" :disabled="selectedNode.length >1 || selectAll">
        <svg-icon class-name="button-icon" icon-class="addNode"/>
        插入子节点
      </el-button>
      <el-button class="delete" @click="deleteAllFromBtn">
        <svg-icon class-name="button-icon" icon-class="delete"/>
        删除所有节点
      </el-button>
      <el-button class="delete" @click="deleteFromBtn">
        <svg-icon class-name="button-icon" icon-class="delete"/>
        删除当前节点
      </el-button>
      <el-button type="primary" @click="handleSubmit" :loading="saveLoading">
        <svg-icon class-name="button-icon" icon-class="saveNode"/>
        保存
      </el-button>
    </div>
    <span id="level1Name" ref="level1Name">{{ data.domainName }}</span>
    <div class="topoEnery scrollWarrp" v-dragscroll id="topoEnery" tabIndex="2"
         @keyup.delete="handleKeyDelete" @keyup.shift.a="handleKeySelect" @keydown="(e) => {return handleCtrl(e,true)}"
         @keyup.exact="(e) => {return handleCtrl(e,false)}" @click="handleClick">
      <vue2-org-tree
          :data="data"
          :horizontal="true"
          @on-node-click="NodeClick"
          :renderContent="renderContent"
          :key="treeKey"
          :props="treeProps"
      />
    </div>
  </div>

</template>
<script>
import {mapGetters} from "vuex"
import api from "api"
import http from "http"
import {find} from "lodash"
import {dragscroll} from "vue-dragscroll"
import {DOMAIN_CATEGORY} from "utils/constants"
import {isDistributionRoom, isProject} from "utils/breakers"

export default {
  directives: {
    dragscroll: dragscroll
  },
  data() {
    return {
      showTree: false,
      data: {},
      currentData: {},
      domain: "",
      treeKey: 0,
      roomMap: [],
      totalAreaMap: [],
      treeProps: {label: "domainName", children: "linkChildren", expand: "expand"},
      allDomainArr: [],
      selectedNode: [],
      currentSign: "",
      iskeyDown: false,
      saveLoading: false,
      selectAll: false,
      emptyCodeArr: [],
      selectArr: [],
      isRoom: false,
      isCtrl: false,
      isA: false,
      pathDomainCode: [],
      curPath: [],
      isRecursion: false,
      showTooltip: false
    }
  },
  components: {},
  props: {
    treeData: {}
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  created() {
  },
  mounted() {
    this.getData()
    this.getSelectList()
  },
  watch: {
    treeData: {
      deep: true,
      handler() {
        this.getData()
        this.getSelectList()
      }
    }
  },
  methods: {
    handleKeyDelete() {
      if (this.selectAll) {
        this.deleteAllFromBtn()
      } else {
        if (this.currentNode.sign) {
          this.deleteFromBtn()
        }
      }
    },
    handleCtrl(e, type) {
      e.preventDefault()
      if (e.keyCode === 17 || e.keyCode === 91) {
        this.isCtrl = type
      }
      if (e.keyCode === 65) {
        if (this.isCtrl) {
          this.iskeyDown = true
          this.selectAll = true
        }
      }

    },
    handleKeySelect(e) {
      e.preventDefault()
      this.iskeyDown = true
      this.selectAll = true
    },
    handleClick() {
      this.selectAll = false
      this.iskeyDown = false
    },
    getSelectList() {
      //房间+区域
      http(api.energyLink, {projectId: this.getStationCode, type: ""}).then(res => {
        this.totalAreaMap = JSON.parse(JSON.stringify(res))
        this.totalAreaMap.map(item => {
          if (this.allDomainArr.includes(item.domainCode)) {
            item.disabled = true
          } else {
            item.disabled = false
          }
        })
      })
      //第二层房间
      http(api.energyLink, {projectId: this.getStationCode, type: DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type})
        .then(res => {
          this.roomMap = JSON.parse(JSON.stringify(res))
          this.roomMap.map(item => {
            if (this.allDomainArr.includes(item.domainCode)) {
              item.disabled = true
            } else {
              item.disabled = false
            }
          })
        })
    },
    getData() {
      this.data = JSON.parse(JSON.stringify(this.treeData))
      this.allDomainArr = []
      this.getDomainList(this.data)
      this.data.projectId = this.getStationCode
      this.currentNode = this.data
      this.showTooltip = false
      this.$nextTick(() => {
        if (document.getElementById("level1Name")) {
          let totalWidth = document.getElementById("level1Name").offsetWidth
          this.showTooltip = totalWidth > 220 ? true : false
          console.log(totalWidth)
        }
      })

    },
    //获取所有已选择的domainCode
    getDomainList(val) {
      if (val.linkChildren) {
        val.linkChildren.map(item => {
          if (item.linkChildren && item.linkChildren.length > 0) {
            this.allDomainArr.push(item.domainCode)
            this.getDomainList(item)
          } else {
            this.allDomainArr.push(item.domainCode)
          }
        })
      } else {
        this.allDomainArr.push(val.domainCode)
      }
    },
    refreshTree() {
      this.treeKey = new Date().getTime()
    },
    //渲染节点
    renderContent(h, data) {
      if (isProject(data.domainType)) {
        let className = "level1" + (isProject(this.currentNode?.domainType) || this.selectAll ? " active" : "")
        return (
          <el-tooltip content={data.domainName} effect="dark"
            placement="bottom-end" disabled={!this.showTooltip}>
            <div class={className}>
              <div class="Level1Name">
                {data.domainName}
              </div>
              {/* <span id="Level1Name">{data.domainName}</span> */}
              <div class="el-icon-plus expendBtn" onclick={(key) => this.handleAddDel(key, data)}></div>
            </div>
          </el-tooltip>
        )
      } else {
        let eles = []
        //判断父级cascadeCode只有一个，就是第二层
        let codeArr = []
        let level = ""
        codeArr = data.cascadeCode ? data.cascadeCode.split(",") : []
        if (data.domainCode) {
          level = codeArr.length
        } else {
          level = codeArr.length + 1
        }
        let onlyRoom = false
        if (data.linkChildren && data.linkChildren.length > 0 && !data.domainCode && data.sign === this.currentSign) {
          onlyRoom = true
        }
        let selectArr = []
        if (level == 1 || onlyRoom || (this.isRoom && data.sign === this.currentSign)) {
          selectArr = this.roomMap
        } else {
          selectArr = this.totalAreaMap
        }
        selectArr.map(item => {
          eles.push(
            <el-option
              key={item.domainCode}
              label={item.domainName}
              value={item.domainCode}
              v-show={!item.disabled}
            >
            </el-option>)
        })
        let selectedArr = selectArr.filter(item => {
          return item.disabled
        })
        if (selectedArr.length === selectArr.length) {
          eles.push(
            <el-option
              key={"-1"}
              label={"暂无数据"}
              value={"暂无数据"}
              disabled={true}
            >
            </el-option>)
        }
        let className = "level2" + ((this.currentNode?.sign === data?.sign) || this.selectAll ? " active" : "")
        const showPlusBtn = isDistributionRoom(data.domainType)
        return (
          <div class={className}>
            <el-tooltip content={data.domainName} effect="dark"
              placement="bottom-end"
              disabled={data.domainName && data.domainName.length >= 6 ? false : true}>
              <el-select filterable clearable placeholder="请选择" v-model={data.domainCode}
                onChange={(key) => this.handleSelect(key, data, level)}
                onFocus={(key) => this.handleClickSelect(key, data, level)}>{eles}</el-select>
            </el-tooltip>
            <div class="el-icon-plus expendBtn" v-show={showPlusBtn}
              onclick={(key) => this.handleAddDel(key, data)}></div>
          </div>
        )
      }
    },
    handleClickSelect(e, data, level) {
      this.currentSign = data.sign
      if (level === 1) {
        this.isRoom = true
      } else {
        if (data.linkChildren && data.linkChildren.length > 0) {
          this.isRoom = true
        } else {
          this.isRoom = false
        }
      }
    },
    handleSelect(e, data) {
      this.selectSign = data.sign
      let codeArr = data.cascadeCode ? data.cascadeCode.split(",") : []

      if (data.domainCode) {
        data.domainName = find(this.totalAreaMap, {"domainCode": data.domainCode}).domainName
        data.domainType = find(this.totalAreaMap, {"domainCode": data.domainCode}).domainType

        let domainCodePath = this.findParentNodes(this.data, data.sign).reverse().splice(1)
        data.cascadeCode = domainCodePath.join(",")
        if (data.linkChildren && data.linkChildren.length > 0) {
          this.changeChildCascadeCode(data.linkChildren, data.cascadeCode, data.domainCode)
        }
      } else {
        //清空当前选值，如果有子节点，则只能选择D04
        this.currentSign = data.sign
        data.domainName = ""
        data.domainType = ""
        data.cascadeCode = codeArr.splice(0, codeArr.length - 1).join(",")
      }
      this.allDomainArr = []
      this.getDomainList(this.data)
      this.resetSelect()
      this.refreshTree()
    },
    changeChildCascadeCode(arr, prevCascadeCode, parentCode) {
      arr.map(item => {
        item.cascadeCode = prevCascadeCode + "," + item.domainCode
        item.parentCode = parentCode
        if (item.linkChildren && item.linkChildren.length > 0) {
          this.changeChildCascadeCode(item.linkChildren, item.cascadeCode, item.domainCode)
        }
      })
    },
    findParentNodes(tree, sign) {
      let nodes = []
      const find = (node) => {
        if (node.sign === sign) {
          nodes.push(node.domainCode)
          return true
        }
        if (node.linkChildren) {
          for (let i = 0; i < node.linkChildren.length; i++) {
            const found = find(node.linkChildren[i])
            if (found) {
              nodes.push(node.domainCode)
              return true
            }
          }
        }
        return false
      }
      find(tree)
      return nodes
    },
    resetSelect() {
      this.totalAreaMap.map(item => {
        if (this.allDomainArr.includes(item.domainCode)) {
          item.disabled = true
        } else {
          item.disabled = false
        }
      })
      this.roomMap.map(item => {
        if (this.allDomainArr.includes(item.domainCode)) {
          item.disabled = true
        } else {
          item.disabled = false
        }
      })
      this.refreshTree()
    },
    handleAddDel(e, val) {
      if (!isProject(val.domainType)) {
        if (!isDistributionRoom(val.domainType) && val?.domainCode) {
          this.$message({
            type: "error",
            message: "区域下不可添加子节点"
          })
          return
        }
        if (!val?.sign) {
          this.$message({
            type: "error",
            message: "请选择要插入子节点的节点"
          })
          return
        } else {
          if (!val.domainCode) {
            this.$message({
              type: "error",
              message: "请先选择选中节点内容"
            })
            return
          }
        }
      }

      //在当前树结构中向下拼接一个节点,并且刷新树结构
      if (!val.linkChildren) {
        val.linkChildren = []
      }
      this.$nextTick(() => {
        let count = val.linkChildren.length
        let data = {
          parentCode: val.domainCode,
          domainCode: "",
          domainName: "",
          domainType: "",
          sort: Number(count) + 1,
          projectId: this.getStationCode,
          sign: new Date().getTime(),
          cascadeCode: val.cascadeCode ? val.cascadeCode : ""
        }
        val.linkChildren.push(data)
        this.refreshTree()
      })
    },
    addFromBtn() {
      this.handleAddDel("", this.currentNode)
    },
    //删除所有节点，默认只保留项目根节点
    deleteAllFromBtn() {
      this.selectAll = true
      this.$confirm("确认删除所有节点？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          delete this.data.linkChildren
          this.allDomainArr = []
          this.getSelectList()
          this.refreshTree()
        })
        .catch(() => {
          this.selectAll = false
        })

    },
    deleteFromBtn() {
      if (this.currentNode.sign || this.selectAll) {
        this.$confirm("确认删除当前节点？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            if (this.selectAll) {
              delete this.data.linkChildren
              this.allDomainArr = []
              this.refreshTree()
            } else {
              this.data.linkChildren = this.deleteSelectedNode(this.data.linkChildren)
              this.allDomainArr = []
              this.getDomainList(this.data)
            }
            this.getSelectList()
            this.refreshTree()
          })
          .catch(() => {
          })
      } else {
        this.$message({
          type: "error",
          message: "请选择要删除的节点"
        })
      }
    },
    deleteSelectedNode(val) {
      let newTopo = val.filter(item => item?.sign !== this.currentNode?.sign)
      newTopo.map(item => {
        item.linkChildren && (item.linkChildren = this.deleteSelectedNode(item.linkChildren))
      })
      return newTopo
    },
    handleSubmit() {
      this.emptyCodeArr = []
      this.handleExcludeEmpty(this.data)
      if (this.emptyCodeArr.length === 0) {
        this.saveLoading = true
        let data = JSON.parse(JSON.stringify(this.data))
        if (data?.linkChildren?.length == 0 || !data.linkChildren) {
          data = {
            projectId: this.getStationCode
          }
        }
        http(api.addEnergyLink, {...data}).then(() => {
          this.$message({
            type: "success",
            message: "添加成功"
          })
          this.saveLoading = false
          this.selectAll = false
          this.$emit("getTreeData")
        })
          .catch(() => {
            this.saveLoading = false
          })
      } else {
        this.$message({
          type: "error",
          message: "节点内容不能为空"
        })
      }
    },
    //判断树中是否有domainCode为空的项
    handleExcludeEmpty(val) {
      if (val?.linkChildren?.length) {
        val.linkChildren.map(item => {
          if (!item.domainCode) {
            this.emptyCodeArr.push(item)
          }
          if (item?.linkChildren?.length) {
            this.handleExcludeEmpty(item)
          }
        })
      } else {
        if (!val.domainCode) {
          this.emptyCodeArr.push(val)
        }
      }
    },

    //点击节点
    NodeClick(e, data) {
      //点击选中当前节点
      if (data?.sign === this.currentNode?.sign && isProject(this.currentNode.domainType)) {
        this.currentNode = {}
      } else {
        this.currentNode = data

      }
      // let index = this.selectedNode.indexOf(this.currentNode.sign)
      // if (index !== -1) {
      //   this.selectedNode.splice(index, 1)
      // }else{
      //   this.selectedNode.push(this.currentNode.sign)
      // }
      this.refreshTree()
    }
  }


}


</script>
<style scoped lang="less">
.topoContent {
  height: 100%;
}

#level1Name {
  opacity: 0;
  font-size: 24px;
}

.topoTool {
  float: right;
}

.button-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

.delete {
  border-color: #D92B38 !important;
  color: #D92B38 !important
}

.topoEnery {
  width: 100%;
  height: 100%;
  padding: 95px 185px;
  overflow: auto;
  position: relative;

}

.topoEnery:focus {
  outline: none;
  border: none; /* 可以根据需要移除或更改边框样式 */
  -webkit-appearance: none; /* 针对Safari和Chrome，移除默认的外观 */
}

/deep/ .org-tree-container {
  background: var(--background1stLvContainer);
}

/deep/ .org-tree-node-label .org-tree-node-label-inner {
  padding: 10px 20px;
}

/deep/ .horizontal .org-tree-node-children {
  vertical-align: middle;
}

/deep/ .horizontal .org-tree-node-children:before {
  top: calc(50% - 2px);
  left: -9px;
  width: 29px;
  height: 0;
  border-left: 0;
  border-top: 4px solid var(--topologyBorder);
}

/deep/ .horizontal .org-tree-node:not(:only-child):after {
  width: 40px;
  box-sizing: border-box;
  border-top: 4px solid var(--topologyBorder);
}

/deep/ .horizontal .org-tree-node:after {
  height: 50%;
}

/deep/ .horizontal .org-tree-node-children .org-tree-node:only-child:before {
  top: -2px;
  border-bottom: 4px solid var(--topologyBorder);
  width: 40px;
}

/deep/ .horizontal .org-tree-node:not(:last-child):after {
  border-left: 4px solid var(--topologyBorder);
}

/deep/ .horizontal .org-tree-node:not(:first-child):before {
  border-left: 4px solid var(--topologyBorder);
}

/deep/ .el-button--primary.is-disabled {
  background-color: var(--themeColor);
  border-color: var(--themeColor);
}

/deep/ .org-tree-node-label-inner {
  box-shadow: none;
}

/deep/ .org-tree-node-btn {
  border: 3px solid var(--topologyBorder);
  top: calc(50% - 1.5px);
  background: var(--background1stLvContainer);
}

/deep/ .org-tree-node-btn:before {
  border-top: 3px solid var(--border);
  top: calc(50% - 1.5px);
}

/deep/ .org-tree-node-btn:after {
  border-left: 3px solid var(--border);
  left: calc(50% - 1.5px);
}

/deep/ .org-tree-node-btn.expanded:after {
  display: none;
}

/deep/ .horizontal.collapsable .org-tree-node.collapsed .org-tree-node-label:after {
  top: -2px;
  left: calc(100% - 20px);
  width: 40px;
  border-bottom: 4px solid var(--topologyBorder);
}

/deep/ .level1 {
  background: linear-gradient(270deg,
  var(--themeColorAlpha10Per) 0%,
  rgba(0, 0, 0, 0) 100%);
  border-radius: 4px;
  padding-bottom: 15px;
  opacity: 0.9;
  border: 3px solid var(--border);
  width: 240px;
  height: 72px;
  line-height: 66px;
  font-size: 24px;
  text-align: center;
  color: var(--themeColor);
  font-weight: bolder;
  position: relative;

  .Level1Name {
    width: 220px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 16px;
  }

}

/deep/ .expendBtn {
  width: 26px;
  height: 26px;
  border: 3px solid var(--border);
  border-radius: 2px;
  color: var(--border);
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  font-weight: bolder;
  position: absolute;
  background-color: var(--background1stLvContainer);
  right: -14px;
  cursor: pointer;
  top: calc(50% - 13px);
}

/deep/ .level2 {
  width: 240px;
  height: 64px;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  opacity: 0.9;
  border: 3px solid var(--topologyBorder);
  color: var(--themeColor);
  font-weight: 500;
  font-size: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding: 5px 0 5px 10px;

  .dropdown {
    padding: 5px 10px;
    cursor: pointer;
  }

  .dropdownList {
    position: absolute;
    width: 190px;
  }

  .dropdownItem {
    width: 100%;

  }

  .downSelect {
    margin-left: 8px;
  }
}

/deep/ .active {
  border-color: var(--themeColor);
}

/deep/ .el-input__inner {
  border: none !important;
  width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  font-size: 20px;
  color: var(--themeColor) !important;

}

/deep/ .el-icon-arrow-up:before {
  content: "\e6e1";
  font-size: 20px;
  color: var(--themeColor) !important;
}

/deep/ .el-icon-circle-close {
  font-size: 20px !important;
  color: var(--themeColor) !important;
}

</style>

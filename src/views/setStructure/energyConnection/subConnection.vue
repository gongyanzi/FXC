<template>
  <div class="container">
    <div>
      <h4 v-if="isDistributionRoom">配电房供电区域</h4>
      <h4 v-else>子连接设置</h4>
      <div class="container_content">
        <div class="content_left" >
          <p>选择测点</p>
          <div class="content_left_box" v-loading="loading">
            <div class="header scrollWarrp" >
              <assets-tree class="tree" ref="assetstree" :searchinp="true"
                :showCheckbox="true" :tree-props="treeProps" :data="treeData" @getCheckeds="getChecked"
                :default-check-keys="checkedchildNodes"/>
            </div>
            <!-- <div class="footer">
              <p class="checked">已选节点 <span>{{ subList.length }}</span> 项</p>
              <p class="deleteAll" @click="deleteAllDrag">
                <i class="el-icon-remove-outline"></i>
                移除全部
              </p>
            </div> -->
          </div>
        </div>
        <div class="content_right">
          <p>已选测点</p>
          <div class="content_right_box" v-loading="loading">
            <div class="title">按住可实现拖拽排序</div>
            <ul class="scrollWarrp">
              <vue-draggable v-model="subList">
                <li v-for="(item, index) in subList" :key="item.domainCode" class="drag-item">
                  {{ item.namePath }}
                  <i @click="deleteDragItem(index)" class="el-icon-close"></i>
                </li>
              </vue-draggable>
            </ul>
            <div class="footer">
              <p class="checked">已选节点 <span>{{ subList.length }}</span> 项</p>
              <p class="deleteAll" @click="deleteAllDrag">
                <i class="el-icon-remove-outline"></i>
                移除全部
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {isDistributionRoom} from "utils/breakers"
import AssetsTree from "view/common/tree/commonEquipmet/assetsTree.vue"
import {mapGetters, mapMutations} from "vuex"
import {ENERGY_CONNECTE_CIRCUIT_BREAKER, ENERGY_CONNECTE_TYPE} from "utils/constants"
import api from "api"
import http from "http"

export default {
  components: {
    AssetsTree
  },
  props: {
    domain: {
      type: Object,
      default: () => ({})
    },
    tabValue: String,
    currentSystem: {}
  },
  data() {
    return {
      loading: false,
      subList: [],
      treeData: [],
      disabledchildNodes: [],
      checkedchildNodes: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: this.isDisabledNode
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    // 配电室
    isDistributionRoom() {
      return isDistributionRoom(this.domain.domainType)
    },
    // 末端负载
    isEndLoad() {
      // (是否末端负荷)：0否，1是
      if (this.domain.loadLine == 0) {
        return false
      }
      return true
    },
    // 能源类型为电、水、天然气、蒸汽设备
    isEnergyType() {
      return this.domain.energyType == null ? false : ENERGY_CONNECTE_TYPE.includes(this.domain?.energyType)
    }
  },
  mounted() {
    this.loadParentCombineTree()
    this.getDisabledchildNodes()
  },
  beforeDestroy() {
    this.cancelAllRequest()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    cancelAllRequest() {
      this.cancelRequest(api.queryParentCombineTree.url)
      this.cancelRequest(api.childNodes.url)
    },
    // 其他禁用条件
    // 1、如果是末端负荷（不能既是空调又是照明）
    // 2、如果是断路器，断路器相互之间可以被选
    // 3、如果选择末端负荷，末端负荷被选择之后断路器就不能选
    // 4、如果选择断路器，断路器被选择之后末端负荷就不能选
    isDisabledNode(data){
      let ischecked = this.disabledchildNodes.some(item=>item == data.domainCode)
      if (this.subList && this.subList.length > 0) {
        if (this.subList[0].loadLine == 1) { //loadLine == 1是末端负载，末端负载只能选择一类
          if (this.subList[0].loadLine == 1 || ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(data.domainType)) {
            if(!(this.subList[0].domainType == data.domainType)){
              data.isDisabled = true
            }else{
              data.isDisabled = false
            }
          }
        }else if(ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(this.subList[0].domainType)){
          if (data.loadLine == 1) {
            data.isDisabled = true
          }else{
            data.isDisabled = false
          }
        }
        return !(ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(data.domainType)) 
        && !(data.loadLine == 1) && !(data.domainType == "XSX")// 断路器可选,末端负荷可选,三箱类别可选
        || data.domainCode === this.domain.domainCode //自身节点不可选
        || ischecked //已经被选过的不能选
        || data.isDisabled //其他禁用条件
      }else{
        return !(ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(data.domainType)) 
        && !(data.loadLine == 1) && !(data.domainType == "XSX") // 断路器可选，末端负荷可选，三箱类别可选
        || data.domainCode === this.domain.domainCode //自身节点不可选
        || ischecked //已经被选过的不能选
      }
    },
    loadParentCombineTree() {
      // 配电结构树-查询到指定区域类型的结构树
      this.loading = true
      http(api.queryParentCombineTree, {
        projectId: this.getStationCode,
        systemId: this.currentSystem.systemId,
        parent: 1
      }).then(res => {
        this.loading = false
        this.treeData = res || []
      })
    },
    getDisabledchildNodes(){
      this.disabledchildNodes = []
      this.checkedchildNodes = []
      http(api.childNodes, {
        projectId: this.getStationCode,
        domainCode: this.domain.domainCode
      }).then(res => {
        this.subList = res.check
        this.$emit("customEvent", this.subList)
        res.disable.forEach(item=>{
          this.disabledchildNodes.push(item.domainCode)
        })
        res.check.forEach(item=>{
          this.checkedchildNodes.push(item.domainCode)
        })
      })
    },
    traverse(array) {
      array.forEach((element) => {
        element.disabled = false
        if (Array.isArray(element.cateDomainTreeVoList)) {
          this.traverse(element.cateDomainTreeVoList)
        }
      })
      return array
    },
    getChecked(data) {
      this.subList = data
      this.$emit("customEvent", this.subList)
    },
    changeAsset(data){
      this.subList.splice(0, 1, data)
    },
    deleteDragItem(index) {
      this.$refs.assetstree.$refs.tree.setChecked(this.subList[index], false)
      this.subList.splice(index, 1)
      this.$emit("customEvent", this.subList)
    },
    deleteAllDrag() {
      // this.$refs.assetstree.$refs.tree.radio = ""
      this.subList = []
      this.$refs.assetstree.$refs.tree.setCheckedNodes(this.subList)
      this.$emit("customEvent", this.subList)
    }     
  }
}
</script>

<style scoped lang="less">
.container {
  margin-top: 24px;
  width: 100%;

  h4 {
    font-size: 16px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    color: var(--fontColorTitle);
  }

  .container_content {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-top: 20px;

    .content_left {
      width: 49%;

      p {
        font-size: 14px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: var(--fontColorTitle);
      }

      .content_left_box {
        margin-top: 10px;
        height: 480px;
        border-radius: 8px;
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .tree {
          border-radius: 8px;
        }

        .header {
          overflow: auto;
        }

        .footer {
          display: flex;
          justify-content: space-between;
          height: 48px;
          line-height: 48px;
          border-top: 1px solid var(--border);
          font-size: 14px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          color: var(--fontColorSecondary);
          padding: 0 16px;

          .checked {
            font-size: 14px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            color: var(--fontColorSecondary);

            span {
              color: var(--fontColorRegular);
            }
          }

          .deleteAll {
            cursor: pointer;
            font-size: 14px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            color: var(--fontColorRegular);
          }
        }
      }
    }

    .content_right {
      width: 49%;

      p {
        font-size: 14px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: var(--fontColorTitle);
      }

      .content_right_box {
        margin-top: 10px;
        height: 480px;
        border-radius: 8px;
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .title {
          height: 48px;
          line-height: 48px;
          border-bottom: 1px solid var(--border);
          font-size: 14px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          color: var(--fontColorSecondary);
          padding-left: 16px;
        }

        ul {
          height: 100%;
          overflow: auto;

          li {
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: space-between;
            // padding:16px 16px 0 16px;
            padding: 10px 16px;
            list-style: none;
            color: var(--fontColorTitle);
          }

          li:hover {
            background-color: var(--themeColorAlpha10Per);
          }
        }

        .footer {
          display: flex;
          justify-content: space-between;
          height: 48px;
          line-height: 48px;
          border-top: 1px solid var(--border);
          font-size: 14px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          color: var(--fontColorSecondary);
          padding: 0 16px;

          .checked {
            font-size: 14px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            color: var(--fontColorSecondary);

            span {
              color: var(--fontColorRegular);
            }
          }

          .deleteAll {
            cursor: pointer;
            font-size: 14px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            color: var(--fontColorRegular);
          }
        }
      }
    }
  }
}
</style>

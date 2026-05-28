<template>
  <div class="filter-box">
    <div class="des">
      <el-input v-model="filter.timingName" clearable maxlength="30" placeholder="请输入任务名称"
                suffix-icon="el-icon-search">
      </el-input>
    </div>
    <div class="title">执行周期</div>
    <div class="des">
      <div class="check-group">
        <div class="check-item" :class="{'active':city.isChecked}" @click="changeCycle(city)" v-for="city in cities"
             :key="city.label">
          <span class="check-text">
            {{ city.label }}
            <template v-if="city.number>0">
              [{{ city.number }}]
            </template>
          </span>
        </div>
      </div>
    </div>
    <div class="title">选择操作</div>
    <div class="des">
      <!-- <el-checkbox v-model="filter.checkOpen" label="分闸"></el-checkbox>
      <el-checkbox v-model="checkClose" label="合闸"></el-checkbox> -->
      <el-checkbox-group v-model="checkedOperation" class="operation-content" @change="handleCheckedOpenClose">
        <el-checkbox v-for="item in operationCheckOptions" :label="item.label" :key="item.label">{{ item.label }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <div class="title">选择设备</div>

    <lazy-tree-search-input auth api-url="timingControlLazySearch" @select="handleSearchResultSelect"
                            class="lazy-search"/>

    <virtual-assets-tree
        ref="assetTree"
        class="scrollWarrp assets-tree"
        :defaultExpandAll="false"
        :tree-props="treeProps"
        :lazys="treeLazy"
        @loadNode="handleLoadNode"
        @locateToDomainSuccess="treeLazy = true"
        v-loading="treeLoading"
        show-checkbox
        @getCheckeds="getChecked"
    />
  </div>
</template>

<script>
import {filter, includes, map} from "lodash"
import {SUPPORT_TIME_OPEN_CLOSE_DOMAINS} from "utils/constants"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import bus from "components/common/bus"
import VirtualAssetsTree from "view/common/tree/commonEquipmet/virtualAssetsTree.vue"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"

const cityOptions = [{label: "周一", val: 1}, {label: "周二", val: 2}, {label: "周三", val: 3}, {
  label: "周四",
  val: 4
}, {label: "周五", val: 5},
{label: "周六", val: 6}, {label: "周日", val: 7}]

export default {
  name: "timingControlLeft",
  components: {
    VirtualAssetsTree,
    LazyTreeSearchInput
  },
  data() {
    return {
      filter: {
        switchType: "",
        timingName: "",
        timingWeeks: [],
        checkedOperation: [],
        defaultBreakerCode: [],
        breakerCodes: []
      },
      numList: [],
      checkAll: false,
      checkedCities: [],
      cities: [
        {label: "周一", val: 1, isChecked: false}, {label: "周二", val: 2, isChecked: false}, {
          label: "周三",
          val: 3,
          isChecked: false
        }, {label: "周四", val: 4, isChecked: false}, {label: "周五", val: 5, isChecked: false},
        {label: "周六", val: 6, isChecked: false}, {label: "周日", val: 7, isChecked: false}],
      operationCheckOptions: [
        {label: "分闸", value: 0},
        {label: "合闸", value: 1}
      ],
      checkedOperation: [],
      isIndeterminate: false,
      enableDomainTypes: SUPPORT_TIME_OPEN_CLOSE_DOMAINS,
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: (data) => !SUPPORT_TIME_OPEN_CLOSE_DOMAINS.includes(data?.domainType)
      },
      treeLazy: true,
      treeLoading: false
    }
  },
  watch: {
    "filter.timingName"() {
      this.$emit("filterData", this.filter)
    }
  },
  mounted() {
    this.getWeekNumber()
    bus.$on("timingRefresh", () => {
      this.getWeekNumber()
    })
  },
  beforeDestroy() {
    bus.$off("timingRefresh")
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    allNum() {
      return this.numList[7] || 0
    }
  },
  methods: {
    handleSearchResultSelect(domain) {
      this.treeLazy = false
      this.treeLoading = true
      this.$nextTick(() => {
        http(api.timingControlLocateTree, {domainCode: domain?.domainCode, projectId: this.getStationCode, auth: true})
          .then(res => {
            this.$refs.assetTree?.locateToDomain(res, domain?.domainCode)
          }).catch(() => {
            this.treeLazy = true
          }).finally(() => this.treeLoading = false)
      })
    },
    handleLoadNode(node, resolve) {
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
                this.$refs.assetTree?.expandNode(res?.[0]?.domainCode)
              })
            }
          })
          .catch(() => resolve([]))
      }
    },
    getWeekNumber() {
      http(api.controlTimingStatics, {projectId: this.getStationCode}).then(res => {
        this.numList = res
        this.cities.forEach((item, index) => {
          if (index == 7) {
            this.$set(this.cities[index], "number", res[7])
          } else {
            this.$set(this.cities[index], "number", res[index])
          }
        })
      })
    },
    changeCycle(item) {
      this.$set(item, "isChecked", !item.isChecked)
      this.filter.timingWeeks = map(filter(this.cities, {"isChecked": true}), "val")
      console.log(this.filter.timingWeeks)
      this.$emit("filterData", this.filter)
    },
    handleCheckAllChange(val) {
      console.log(val)
      this.filter.timingWeeks = val ? map(cityOptions, "val") : []
      this.isIndeterminate = false
      this.$emit("filterData", this.filter)
    },
    handleCheckedCitiesChange(value) {
      this.filter.timingWeeks = value
      this.$emit("filterData", this.filter)
      let checkedCount = value.length
      this.checkAll = checkedCount === this.cities.length
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.cities.length
    },
    handleCheckedOpenClose(value) {
      if (value.length > 0 && value.length < 2) {
        includes(value, "合闸") ? this.filter.switchType = 1 : this.filter.switchType = 0
        this.$emit("filterData", this.filter)
      } else {
        this.filter.switchType = ""
      }
    },
    getChecked(data) {
      this.filter.breakerCodes = map(data, "breakerCode")
      this.$emit("filterData", this.filter)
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
          }
        }
      })
    },
    traverseTree2(data) {
      this.$set(data, "disabled", false)
      // data.domainName = data.breakerName + '(分闸)'
      if (data.breakerOCStatus == 0) {
        data.domainName = data.domainName + "(分闸)"
      } else if (data.breakerOCStatus == 1) {
        data.domainName = data.domainName + "(合闸)"
      }
    }
  }
}
</script>

<style lang="less" scoped>
.filter-box {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px 0;
  overflow: hidden;

  .title {
    color: var(--fontColorRegular);
    font-size: 14px;
    line-height: 14px;
    margin-bottom: 16px;
    padding: 0 16px;
  }

  .des {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 32px;
    position: relative;
    padding: 0 16px;

    &-bot {
      padding: 0 16px;
      flex: 1;
      overflow: auto;
    }

    .check-item-top {
      position: absolute;
      top: 10px;
    }

    .check-group {
      display: flex;
      flex-wrap: wrap;
    }

    .check-item {
      cursor: pointer;
      text-align: center;
      border-radius: 8px;
      width: calc(33% - 5px);
      padding: 10px 5px;
      margin-bottom: 8px;
      margin-right: 9px;
      border: 1px solid var(--border);

      &.active {
        border: 1px solid var(--themeColor);
        background: var(--themeColorAlpha10Per);
        color: var(--themeColor);
      }

      &:hover {
        border: 1px solid var(--themeColor);
        background: var(--themeColorAlpha10Per);
        color: var(--themeColor);
      }

      &:nth-child(3n) {
        margin-right: 0;
      }

      // &:first-child{
      //   margin-left: 50%;
      // }
    }

    .check-text {
      color: var(--fontColorTitle);
      font-size: 16px;
    }
  }
}

.operation-content {
  /deep/ .el-checkbox {
    &.is-checked {
      .el-checkbox__label {
        color: var(--themeColor) !important;
      }
    }
  }
}

.assets-tree {
  overflow-y: scroll;
  padding: 0;
  margin-right: -16px;
}

.lazy-search {
  display: block;
  margin: 0 16px 8px;
}
</style>

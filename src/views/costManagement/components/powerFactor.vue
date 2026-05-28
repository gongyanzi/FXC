<template>
  <iw-modal :visible="visible" @close="handleCancel" :width="'50%'">
    <template slot="title">
      <div style="color: var(--fontColorTitle);">
        以<span style="color: var(--themeColor);">{{ standardFactor }}</span>为标准值的功率因数调整电费表
      </div>
    </template>
    <div v-if="forceElectricObj && forceElectricObj?.powerFactorVO != null" class="forceElectricTable">
      <el-table v-if="reduceTableData?.length > 0" class="reduceTable" :data="reduceTableData" 
      :style="{ width: plusTableData1?.length > 0 ? '33%':'50%' }">
        <el-table-column prop="factor" label="功率因数"></el-table-column>
        <el-table-column prop="priceReduce" label="电费减少(%)"></el-table-column>
      </el-table>
      <el-table v-if="plusTableData1?.length > 0" class="plusTable1" :data="plusTableData1" 
      :style="{ width: plusTableData1?.length > 0 ? '33%' : '50%' }">
        <el-table-column prop="factor" label="功率因数"></el-table-column>
        <el-table-column prop="pricePlus" label="电费增加(%)"></el-table-column>
      </el-table>
      <el-table v-if="plusTableData2?.length > 0" class="plusTable2" :data="plusTableData2"
        :style="{ width: plusTableData1?.length > 0 ? '33%' : '50%' }">
        <el-table-column prop="factor" label="功率因数"></el-table-column>
        <el-table-column prop="pricePlus" label="电费增加(%)"></el-table-column>
      </el-table>
    </div>
    <el-table v-else :data="reduceTableData">
      <el-table-column prop="factor" label="功率因数"></el-table-column>
      <el-table-column prop="priceReduce" label="电费减少(%)"></el-table-column>
      <el-table-column prop="priceReduce" label="功率因数"></el-table-column>
      <el-table-column prop="priceReduce" label="电费增加(%)"></el-table-column>
    </el-table>
  </iw-modal>

</template>

<script>
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"
import iwModal from "components/iw/iwModal"
export default {
  name: "forceElectricTable",
  props: {
    visible: Boolean,
    forceElectricObj: Object
  },
  components: {
    iwModal,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      standardFactor: "",
      reduceTableData: [],
      plusTableData: [],
      plusTableData1: [],
      plusTableData2: []
    }
  },
  watch: {
    forceElectricObj: {
      deep: true,
      immediate: true,
      handler(val){
        this.standardFactor = val?.powerFactorVO?.factory
        if (val?.powerFactorVO?.reduceList?.length >= val?.powerFactorVO?.plusList?.length) {
          this.reduceTableData = val?.powerFactorVO?.reduceList
          this.plusTableData2 = val?.powerFactorVO?.plusList
          // 如果电费增加比电费减少少
          if (this.reduceTableData?.length > this.plusTableData2?.length) {
            let pushCount = this.reduceTableData?.length - this.plusTableData2?.length // 生成推入条数
            for (let i = 0; i < pushCount; i++) {
              this.plusTableData2.push({
                factor: "",
                pricePlus: ""
              })
            }
          }
        } else {
          this.reduceTableData = val?.powerFactorVO?.reduceList
          this.plusTableData = val?.powerFactorVO?.plusList
          if (this.plusTableData?.length % 2 !== 0) {
            this.plusTableData.push({
              factor: "",
              pricePlus: ""
            })
          }
          this.plusTableData1 = this.plusTableData.slice(0, this.halfLength)
          this.plusTableData2 = this.plusTableData.slice(this.halfLength)
          // 如果电费增加比电费减少少
          if (this.reduceTableData?.length > Math.ceil(this.plusTableData?.length / 2)) {
            let pushCount = this.reduceTableData?.length - Math.ceil(this.plusTableData?.length / 2) // 生成推入条数
            for (let i = 0; i < pushCount; i++) {
              this.plusTableData1.push({
                factor: "",
                pricePlus: ""
              })
            }
            for (let i = 0; i < pushCount; i++) {
              this.plusTableData2.push({
                factor: "",
                pricePlus: ""
              })
            }
          }
          // 如果电费增加比电费减少多
          if (this.reduceTableData?.length < Math.ceil(this.plusTableData?.length / 2)) {
            let pushCount = Math.ceil(this.plusTableData?.length / 2) - this.reduceTableData?.length // 生成推入条数
            for (let i = 0; i < pushCount; i++) {
              this.reduceTableData.push({
                factor: "",
                priceReduce: ""
              })
            }
          }
        }
      }
    }
  },
  mounted() {
    // this.processData()
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    halfLength() {
      return Math.ceil(this.plusTableData?.length / 2)
    }
  },
  methods: {
    handleCancel() {
      this.$emit("update:visible", false)
    }
  }
}
</script>

<style scoped lang="less">
.forceElectricTable {
  width: 100%;
  padding: 10px 16px;
}

::v-deep .reduceTable.el-table {
  border: 1px solid var(--border);
  border-right: none;
  border-bottom: none;
  float: left;
  margin-bottom: 20px;
}

::v-deep.plusTable1.el-table {
  border: 1px solid var(--border);
  border-left: none;
  border-right: none;
  border-bottom: none;
  float: left;
  margin-bottom: 20px;
}

::v-deep.plusTable2.el-table {
  border: 1px solid var(--border);
  border-left: none;
  border-bottom: none;
  float: left;
  margin-bottom: 20px;
}
</style>

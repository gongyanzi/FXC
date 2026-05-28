<template>
  <div class="analysis-content">
    <analysis-table-tem
      :tableKey="tableKey"
      :fullList="tableList"
      :filterData="filterData"
      :pageNo="pageNo"
      :pageSize="pageSize"
      @pageChange="getPageChange"
      :showTableSummary="showSum" :summary-method="getSummaries"
      :showLoading="showLoading"
    >
      <template slot="title">
        数据报表<span class="title-unit">单位：{{ filterData.energyUnit }}</span>
      </template>
      <template slot="tableItems">
        <el-table-column
          v-if="apis !== 'yearOnYear'"
          label-class-name="spec-title"
          width="240px"
          align-title="left"
          label="节点名称"
          prop="domainName"
          show-overflow-tooltip
          fixed="left"
        >
          <template slot-scope="scope">
            <div class="title-content">{{ scope.row.domainName }}</div>
          </template>
        </el-table-column>
        <template v-if="apis == 'timeSharing' &&!showLoading">
          <el-table-column
            min-width="120"
            v-for="item in tableTitle"
            :key="item.key + 'timeSharing'"
            :label="item.label"
            :prop="item.label"
          >
            <template slot-scope="scope">{{
              $formatUiValue(scope.row.values[item.key])
            }}</template>
          </el-table-column>
        </template>
        <template v-if="apis == 'ringRatio' &&!showLoading">
          <el-table-column
            fixed="left"
            v-for="item in tableTitle"
            :key="item.key + 'ringRatio'"
            :label="item.label"
            :prop="item.label"
          >
            <template slot-scope="scope">{{
              $formatUiValue(scope.row.values[item.key])
            }}</template>
          </el-table-column>
          <el-table-column label="增减量" prop="diff">
            <template slot-scope="scope">
              {{ $formatUiValue(scope.row.values.diff) }}
            </template>
          </el-table-column>
          <el-table-column label="环比" prop="rate">
            <template slot-scope="scope">
              <template v-if="scope.row.values.rate">
                <span
                  class="increase"
                  :class="{ decrease: parseInt(scope.row.values.rate) < 0 }"
                >
                  <!-- <img  :src="$loadImg('/icon/arrow-desrease.svg')" alt=""> -->
                  <svg-icon
                    v-if="parseInt(scope.row.values.rate) < 0"
                    icon-class="arrow-desrease"
                    class-name="icon"
                  />
                  <svg-icon
                    v-if="parseInt(scope.row.values.rate) > 0"
                    icon-class="arrow-increase"
                    class-name="icon"
                  />
                  <!-- <img  :src="$loadImg('/icon/arrow-increase.svg')" alt=""> -->
                  {{ scope.row.values.rate || "--" }}
                </span>
              </template>
              <template v-else>{{ scope.row.values.rate || "--" }}</template>
            </template>
          </el-table-column>
        </template>
        <template v-if="apis == 'yearOnYear' &&!showLoading">
          <el-table-column
            fixed="left"
            label-class-name="year-title"
            width="240px"
            align="center"
            label="节点名称"
            show-overflow-tooltip
            prop="domainName"
          >
            <template slot-scope="scope">
              <div class="title-content">{{ scope.row.domainName }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label-class-name="year-title"
            header-align="center"
            v-for="item in tableTitle"
            :key="item.key"
            :label="item.label"
          >
            <el-table-column
              label-class-name="year-title"
              align="center"
              min-width="120"
              :label="filterData.dateMethodDetail - 1 + ''"
              prop="item.detailData.curEnergy"
            >
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row.values[item.keyPre])}}
              </template>
            </el-table-column>
            <el-table-column
              label-class-name="year-title"
              align="center"
              min-width="120"
              :label="filterData.dateMethodDetail + ''"
              prop="item.detailData.preEnergy"
            >
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row.values[item.key])}}
              </template>
            </el-table-column>
            <el-table-column
              label-class-name="year-title"
              align="center"
              label="增减量"
              min-width="120"
              prop="item.detailData.changeEnergy"
            >
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row.values[item.key + "_diff"]) }}
              </template>
            </el-table-column>
            <el-table-column
              label-class-name="year-title"
              align="center"
              min-width="120"
              label="同比"
              prop="item.detailData.yearOnYear"
            >
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row.values[item.key + "_rate"]) }}
              </template>
            </el-table-column>
          </el-table-column>
        </template>
      </template>
      <template slot="itemBtn">
        <el-table-column
          width="120"
          label-class-name="year-title"
          header-align="center"
          align="center"
          label="操作"
          fixed="right"
        >
          <template slot-scope="scope">
            <div class="operation-col">
              <el-button
                class="operation"
                size="medium"
                type="text"
                @click="getCharts(scope.row)"
              >
                <svg-icon icon-class="chart" class-name="operationIcon" />
                图表
              </el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </analysis-table-tem>
    <!-- 图表 -->
    <el-dialog
      width="47%"
      :title="chartName"
      :visible.sync="dialogVisible"
      append-to-body
    >
      <popCharts
        v-if="dialogVisible"
        :name="chartName"
        :chartData="chartData"
        :showTab="isTimeSharing"
        :unit="filterData.energyUnit"
        :apis="apis"
      />
    </el-dialog>
  </div>
</template>

<script>
import {Dialog, TableColumn} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import AnalysisTableTem from "./analysisTabelTem.vue"
import popCharts from "./popCharts.vue"
import {slice, findIndex, random} from "lodash"

export default {
  name: "analysisTable",
  components: {
    elTableColumn: TableColumn,
    elDialog: Dialog,
    AnalysisTableTem,
    popCharts
  },
  props: {
    filterData: {
      type: Object
      // default: ()=>({})
    },
    resultData: {
      type: Object
    },
    showLoading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      chartData: {
        ymap: {}
      },
      chartName: "",
      dialogVisible: false,
      tableTitle: [],
      tableList: [],
      defaultProps: {children: "children", label: "domainName"},
      searchObj: {},
      assets: {},
      ylist: [],
      sumTotle: [],
      dateModesSpare: {
        electric: "用电",
        water: "用水",
        gas: "用燃气",
        steam: "用蒸汽"
      },
      total: 0,
      option: {},
      chartRes: {},
      pageNo: 1,
      pageSize: 10,
      showSum: false,
      tableKey: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isTimeSharing() {
      return this.filterData?.apis == "timeSharing" ? true : false
    },
    apis() {
      return this.filterData.apis
    },
    topName() {
      const enerTypeText = !this.filterData.energyType
        ? ""
        : this.dateModesSpare[this.filterData.energyType] + this.filterData.name
      return enerTypeText 
    },
    apiType() {
      return this.filterData.apis == "timeSharing"
        ? 1
        : this.filterData.apis == "ringRatio"
          ? 2
          : 3
    }
  },
  watch: {
    filterData: {
      immediate: true,
      handler() {
        this.sumTotle = []
        this.randomTableKey()
      }
    },
    resultData: {
      immediate: true,
      handler(){
        this.handleData(this.resultData)
      }
    }
  },
  mounted() {
    // this.getData(1)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    randomTableKey(){
      this.tableKey =  this.filterData?.dateMethod ? this.filterData?.dateMethod : "" + random(1, 100000)
    },
    handleData(res){
      this.sumTotle = []
      if(res?.list?.length){
        const disLength = res.displayHeaders?.length
        const isYearOnYear = this.filterData.apis == "yearOnYear"
        this.tableTitle = res?.displayHeaders
          ? Object.keys(res?.displayHeaders).map((key) => ({
            key: isYearOnYear ? res.headers[Number(key) + disLength] : res?.headers[key],
            keyPre: res?.headers[key],
            label: res?.displayHeaders[key]
          }))
          : []
        this.tableList = slice(res?.list, 0, res?.list.length - 1) || []
        this.chartRes = res
        this.sumTotle.push(res?.list[res.list.length - 1])
        this.showSum = false
        this.$nextTick()
          .then( ()=> {
            this.showSum = true
          })
      }else{
        this.tableTitle = []
        this.tableList = []
        this.chartRes = {}
        this.showSum = false
        this.$nextTick()
          .then( ()=> {
            this.showSum = true
          })
      }
    },
    getSummaries(param) {
      const {columns} = param
      let sums = []
      columns.forEach((column) => {
        if (this.sumTotle.length > 0 && this.apis == "timeSharing") {
          let obj = this.sumTotle[0]["values"] || []
          const titleIndex = findIndex(this.chartRes.displayHeaders, (item)=>item == column.property)
          column.property != "domainName" ? this.apis == "ringRatio" ?
            column.property == "rate" ? 
              sums.push(this.$formatUiValue(obj[column.property]) + (obj[column.property] ? "%" : "")) :
              !column.property ? sums.push(obj[column.property]) :
                column.property == "diff" ?  sums.push(this.$formatUiValue(obj[column.property])) :
                  sums.push(this.$formatUiValue(obj[this.chartRes.headers[titleIndex]])) :
            !column.property ? sums.push(obj[this.chartRes.headers[titleIndex]]) :
              sums.push(this.$formatUiValue(obj[this.chartRes.headers[titleIndex]])) : sums.push("合计")
        }
        if(this.apis == "ringRatio"){
          let obj = this.sumTotle[0]["values"] || []
          const titleIndex = findIndex(this.chartRes.displayHeaders, (item)=>item == column.property)
          if(column.property != "domainName"){
            if(column.property == "rate"){
              const hasIcon = obj[column.property] ? true : false
              const isIncrease = parseInt(obj[column.property]) > 0
              let result = ""
              if(hasIcon){
                result = isIncrease ? <span class="increase">
                  <svg-icon
                    icon-class="arrow-increase"
                    class-name="icon"
                  />
                  {obj[column.property]}%</span> 
                  : <span class="increase decrease">
                    <svg-icon
                      icon-class="arrow-desrease"
                      class-name="icon"
                    />
                    {obj[column.property]}%
                  </span>
                sums.push(result)
              }else{
                sums.push(this.$formatUiValue(obj[column.property]))
              }
            }else if(!column.property){
              sums.push(obj[column.property])
            }else if(column.property == "diff"){
              sums.push(this.$formatUiValue(obj[column.property]))
            }else{
              sums.push(this.$formatUiValue(obj[this.chartRes.headers[titleIndex]]))
            }
          }else{
            sums.push("合计")
          }
        }
        if(this.apis == "yearOnYear"){
          const dataList = []
          dataList.push("合计")
          this.chartRes.yoyList.forEach((item)=>{
            dataList.push(this.$formatUiValue(item.lastYearTotal))
            dataList.push(this.$formatUiValue(item.thisYearTotal))
            dataList.push(this.$formatUiValue(item.diff))
            dataList.push(this.$formatUiValue(item.rate))
          })
          dataList.push(dataList.sdf)
          sums = dataList
          // sums.concat(dataList)
        }
      })
      return sums
    },
    getPageChange(data) {
      this.pageNo = data.pageNo
      this.pageSize = data.pageSize
      this.randomTableKey()
    },
    // 图表
    getCharts(row) {
      this.chartName = this.topName + "（" + row.domainName + "）"
      const rowIndex =
        this.pageNo == 1
          ? row.rowIndex
          : (this.pageNo - 1) * this.pageSize + row.rowIndex
      this.getChartData(this.apiType, this.chartRes, rowIndex, row.domainName)
      this.dialogVisible = true
      // this.$nextTick(() => {
      //   this.drawLine()
      // })
    },
    getData(type) {
      let obj = {
        dataLabels: this.filterData.dataLabels,
        domainCodes: this.filterData.domainCodes,
        energyType: this.filterData.energyType,
        projectId: this.getStationCode,
        labelType: this.filterData.labelType,
        time: this.filterData.dateMethodDetail,
        timeUnit: this.filterData.dateMethod,
        pageNum: 1,
        pageSize: 10000
      }
      type == 1
        ? this.getTimesharing(obj)
        : type == 2
          ? this.getRingRatio(obj)
          : this.getYearOnYear(obj)
    },
    getChartData(type, res, index, domainName) {
      if (type == 1) {
        const ymap = []
        res.headers.forEach((item) => {
          return ymap.push(res.list[index]?.values[item] || null)
        })
        this.chartData.ymap = {}
        this.chartData.ymap[this.filterData.dateMethodDetail] = ymap
        this.chartData.xlist = res.displayHeaders
      } else if (type == 2) {
        const ymap = []
        const ymapPre = []
        ymap.push(res.list[index]?.values[res.headers[0]] || null)
        ymapPre.push(res.list[index]?.values[res.headers[1]] || null)
        this.chartData.ymap = {}
        this.chartData.ymap[res.headers[0]] = ymap
        this.chartData.ymap[res.headers[1]] = ymapPre
        this.chartData.ymap["环比"] = [
          res.list[index]?.values[res.headers[0]],
          res.list[index]?.values[res.headers[1]]
        ]
        this.chartData.xlist = [domainName]
      } else {
        const ymap = []
        const ymapNow = []
        const ymapYearOnYear = []
        const disLength = res.displayHeaders.length
        res.headers.forEach((item, ind) => {
          if (ind < disLength) {
            ymap.push(res.list[index]?.values[item] || null)
          } else {
            ymapNow.push(res.list[index]?.values[item] || null)
            ymapYearOnYear.push(
              parseInt(res.list[index]?.values[item + "_rate"]) || null
            )
          }
        })
        this.chartData.ymap = {}
        this.chartData.ymap[this.filterData.dateMethodDetail - 1] = ymap
        this.chartData.ymap[this.filterData.dateMethodDetail] = ymapNow
        this.chartData.ymap["同比"] = ymapYearOnYear
        this.chartData.xlist = res.displayHeaders
      }
    }
  }
}
</script>

<style lang="less" scoped>
.analysis-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--background1stLvContainer);
  border-radius: 8px;
}

.operationIcon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.title-unit {
  font-size: 14px;
  color: var(--fontColorSecondary);
  margin-left: 16px;
}

.increase {
  display: flex;
  align-items: center;
  color: #d92b38;

  .icon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
  }

  &.decrease {
    color: #00d8c3;
  }
}

.title-content {
  width: 240px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;
}
::v-deep .el-table__footer-wrapper {
    // position: absolute;
    // left: 0;
    // bottom: 0;
    // z-index: 3;
    border-top: 1px solid var(--border);
}
</style>

<template>
  <div class="assets-table-wrapper">
    <el-table :data="tableList" ref="docTable" style="width: 100%" height="100%"  class="assets-doc-table fixed-height">
      <el-table-column label="序号" type="index" :index="indexAdd" width="80px"/>
      <el-table-column label="文件名称" min-width="180px">
        <template slot-scope="scope">
          <div class="doc-name" @click="clickDoc(scope.row)">
            <img :src="getDocIcon(scope.row.fileType)" class="doc-icon">
            <span>{{ scope.row.fileName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="fileType" label="类型"/>
      <el-table-column prop="size" label="大小">
      </el-table-column>
      <el-table-column prop="createdTime" label="上传时间"/>
      <el-table-column prop="createdByName" label="上传人"/>
    </el-table>
    <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
      @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
      layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import qs from "qs"
import {Table, TableColumn} from "element-ui"
import {find, get, includes, toLower} from "lodash"
import {mapMutations} from "vuex"
import {AREA_TYPE_LIST} from "../../../../utils/constants"

const DOC_ICONS = [{doc: "img", icon: "/new/jpg-1.png", types: ["jpg", "jpeg", "gif", "png", "bmp"]},
  {doc: "word", icon: "/new/word-4.png", types: ["doc", "docx", "docm"]},
  {doc: "pdf", icon: "/new/pdf.png", types: ["pdf"]},
  {doc: "ppt", icon: "/new/ppt.png", types: ["pptx"]},
  {doc: "dwg", icon: "/new/DWG.png", types: ["dwg"]},
  {doc: "excel", icon: "/new/excel.png", types: ["xls", "xlsx"]}
]

export default {
  name: "assetsDocTable",
  inject: ["domain"],
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    docs: {
      type: Array
    }
  },
  data() {
    return {
      tableList: [],
      htt: window.IPConfig,
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0
    }
  },
  computed: {
    isArea(){
      return AREA_TYPE_LIST.includes(this.domain.type)
    }
  },
  mounted () {
    this.loadData()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadData(){
      const apiUrl = api.findBreakerAnnex
      this.cancelRequest(api.findBreakerAnnex.url)
      let params = {
        breakerCode: this.domain.breakerCode, //"1705440328093851648",  
        ...this.filters,
        ...this.paginationData
      }
      const filUrl = {
        ...apiUrl,
        url: apiUrl.url + "?" + qs.stringify(params, {arrayFormat: "repeat"})
      }
      console.log(params)
      http(filUrl).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    },
    indexAdd(index) {
      return index + 1
    },
    getDocIcon(docType) {
      const iconPath = get(find(DOC_ICONS, icon => includes(icon.types, toLower(docType))), "icon", "")
      return iconPath ? this.$loadImg(iconPath) : ""
    },
    clickDoc(obj) {
      // let showWay = ""
      // if (item.format == "pdf") {
      //   showWay = "inline"
      // } else {
      //   showWay = "attachment"
      // }
      // // debugger
      // console.log(api.downloadFile.url)
      // // let formData = new FormData();
      // // formData.append('filePath', item.path);
      window.location.href = this.$imageUrls + obj.fileUrl
      // http(api.downloadFile, { filePath: item.path, showWay: showWay }).then(res => {
      // })
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
    }

  },
  watch: {
    "domain.code"() {
      this.loadData()
    }
  }
}
</script>

<style scoped lang="less">
.assets-table-wrapper{
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  width: 100%;
}
.assets-doc-table {
  margin-bottom: 20px;
}
// .fixed-height {
//   flex: unset;
// }

.doc-name {
  display: flex;
  align-content: center;
  cursor: pointer;

  .doc-icon {
    width: 24px;
    height: 32px;
    object-fit: cover;
  }

  span {
    line-height: 32px;
    margin-left: 14px;
    font-weight: bold;
  }
}

/deep/ .el-table {
  display: flex;
  flex-direction: column;
}

/deep/ .el-table__body-wrapper {
  height: max-content !important;
}

.operation-btn {
  color: var(--themeColor) !important;

  & + .operation-btn {
    margin-left: 20px;
  }
}
</style>

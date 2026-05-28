<template>
  <div>
    <el-dropdown :disabled="btnLoading" @command="handleExport">
      <el-button class="more-filter" v-loading="btnLoading"
                 :style="{width: size[0] ? size[0] + 'px' : '40px', height: size[1] ? size[1] + 'px' : '40px'}">
        <svg-icon icon-class="export1" class-name="operIcon"/>
      </el-button>
      <el-dropdown-menu slot="dropdown">
        <div class="dropdownItemTitle">Excel</div>
        <el-dropdown-item command="excel_curr">当前页</el-dropdown-item>
        <el-dropdown-item command="excel_all">全部</el-dropdown-item>
        <div class="dropdownItemTitle">PDF</div>
        <el-dropdown-item command="pdf_curr">当前页</el-dropdown-item>
        <el-dropdown-item command="pdf_all">全部</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
    <el-button class="more-filter"
               :style="{height: size[1] ? size[1] + 'px' : '40px', padding: '7px 6px'}"
               @click="printJson" :loading="printLoading">
      <svg-icon icon-class="print" class-name="operIcon"/>
    </el-button>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {Dropdown, DropdownItem, DropdownMenu} from "element-ui"
import print from "print-js"

export default {
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem
  },
  props: {
    size: Array,
    api: String,
    filterData: Object,
    filename: String
  },
  data() {
    return {
      btnLoading: false,
      printLoading: false
    }
  },
  methods: {
    // 导出
    handleExport(type) {
      this.btnLoading = true
      let form = JSON.parse(JSON.stringify(this.filterData))
      form.exportType = type
      if (type != "excel_curr" && type != "pdf_curr") {
        delete form.pageNum
        delete form.pageSize
      }
      if(form?.groupCodeList.length == 0){
        this.$message({
          type: "error",
          message: "请至少选择一个点位"
        })
        this.btnLoading = false
        return
      }
      http(api[this.api], form).then((res) => {
        let d = res.type.split("/")[0]
        if (d && d == "application") {
          const url = window.URL.createObjectURL(new Blob([res]))
          const link = document.createElement("a")
          link.href = url
          let unit = type == "excel_curr" || type == "excel_all" ? ".xlsx" : ".pdf"
          link.setAttribute("download", this.filename + unit)
          document.body.appendChild(link)
          link.click()
        } else {
          this.$message.warning("导出失败，请联系相关人员")
        }
        this.btnLoading = false
      })
    },
    printJson() {
      let form = JSON.parse(JSON.stringify(this.filterData))
      if(form?.groupCodeList.length == 0){
        this.$message({
          type: "error",
          message: "请至少选择一个点位"
        })
        return
      }
      form.exportType = "pdf_all"
      this.printLoading = true
      http(api[this.api], form).then((res) => {
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        print({
          printable: link,
          type: "pdf",
          onLoadingStart: () => {
            console.log("printJs=====onLoadingStart")
            this.printLoading = false
          },
          onError: (error) => {
            console.log("printJs=====onError", error)
            this.printLoading = false
          }
        })
      }).catch(() => this.printLoading = false)
    }
  },
  watch: {}
}
</script>

<style lang="less" scoped>
.more-filter {
  margin-left: 16px;
  text-align: center;
  padding: 12px;
  vertical-align: middle;

  .operIcon {
    width: 16px;
    height: 16px;
  }
}

.dropdownItemTitle {
  color: var(--fontColorSecondary);
  padding: 5px 0 10px 24px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 5px;
  font-size: 14px;
}

.dropdownItemTitle:nth-child(4) {
  margin-top: 5px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

/deep/ .el-loading-spinner {
  width: 100%;
  height: 100%;
  top: 0;
  margin-top: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  .circular {
    width: 70%;
    height: 70%;
  }
}
</style>

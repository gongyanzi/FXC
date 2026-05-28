<template>
  <div class="searchContainer">
    <div class="searchForm">
      <el-input placeholder="请输入搜索内容" v-model.trim="keywords" class="searchInput">
        <i slot="prefix" class="el-input__icon el-icon-search"></i>
      </el-input>
      <el-button type="primary" class="addReport" @click="handleAddReport">
        <svg-icon icon-class="addFile" class-name="addFile"></svg-icon>新建报表</el-button>
    </div>
    <div class="reportGroup">
      <div class="addBroup" @click="handleAddGroup">
        <svg-icon icon-class="adds" class-name="addBtn"></svg-icon>
        <span class="addText">新建分组</span>
      </div>
    </div>
    <div v-loading="loading" class="collapseContent scrollWarrp">
      <el-collapse ref="tree" v-model="activeNames" @change="handleChange">
        <el-collapse-item :name="item.name" v-for="(item,index) in groupList" :key="index">
          <template slot="title">
            <div class="groupName">
              <iw-tooltip :content="item.name" placement="top-start">
                <span class="uName" v-html="formatAssetName(item.name)"></span>
              </iw-tooltip>
              <span v-if="item.name!='未分组报表'">
                <el-button class="handle edit" @click.stop="handleEditGroup(item)">
                  <svg-icon icon-class="edit" class-name="handleBtn"></svg-icon>
                </el-button>
                <el-button class="handle delete" @click.stop="handleDeleteGroup(item)"
                 :disabled="item?.personalTables?.length?true:false">
                  <svg-icon icon-class="delete" class-name="handleBtn"></svg-icon>
                </el-button>
              </span>
            </div>
          </template>
          <vue-draggable :list="item.personalTables" @end="onDragEnd(index,item.personalTables)">
            <div v-for="(t,i) in item.personalTables" :key="i" class="reportName"
             :class="{'isActive':currentId === t.id}" @click="handleCurrentFile(t)">
              <iw-tooltip :content="t.name" placement="top-start">
                <span class="uName" v-html="formatAssetName(t.name)"></span>

              </iw-tooltip>
              <span>
                <el-button class="handle edit" @click.stop="handleEditpersonalTables(t)">
                  <svg-icon icon-class="edit" class-name="handleBtn"></svg-icon>
                </el-button>
                <el-button class="handle delete" @click.stop="handleDeletepersonalTables(t)">
                  <svg-icon icon-class="delete" class-name="handleBtn"></svg-icon>
                </el-button>
              </span>
            </div>
          </vue-draggable>
        </el-collapse-item>
      </el-collapse>
    </div>

    <iw-Modal append-to-body :title="dialogTitle" class="dialogClass" :visible.sync="dialogVisible" 
    :close-on-click-modal="false" @close="closeDialog" width="400px">
      <el-form :model="addGroupForm" :rules="groupRules" ref="addGroupForm">
        <el-form-item prop="name">
          <el-input v-model="addGroupForm.name" placeholder="请输入分组名称"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" type="info" @click="closeDialog">取消</el-button>
        <el-button size="small" type="primary" @click="addGroup">确认</el-button>
      </span>
    </iw-Modal>
  </div>
</template>
<script>
import IwTooltip from "components/iw/iwTooltip"
import iwModal from "components/iw/iwModal.vue"
import {Collapse, CollapseItem} from "element-ui"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {trim} from "lodash"
export default {
  components: {
    iwModal,
    IwTooltip,
    elCollapse: Collapse,
    elCollapseItem: CollapseItem
  },
  data() {
    return {
      loading: false,
      dialogVisible: false,
      addGroupForm: {
        name: ""
      },
      keywords: "",
      dialogTitle: "创建分组",
      groupList: [],
      currentId: "",
      groupId: "",
      activeNames: [],
      groupRules: {
        name: [{required: true, trigger: "blur", message: "请输入分组名称"},
          {min: 1, max: 30, message: "长度在 1 到 30 个字符", trigger: "blur"}]
      },
      defaultPointArr: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.initFileList()
  },
  watch: {
    keywords() {
      this.groupList = JSON.parse(JSON.stringify(this.defaultPointArr))
      let groupList = []
      this.groupList.map(item => {
        if (item.name.includes(this.keywords)) {
          groupList.push(item)
        }else{
          let personalTables = item.personalTables.filter(t => {
            if (t.name.includes(this.keywords)) {
              return t
            }
          })
          item.personalTables = personalTables
          if (item.personalTables.length > 0) {
            groupList.push(item)
          }
        }
        
       
      })
      this.groupList = JSON.parse(JSON.stringify(groupList))

    }
  },
  methods: {
    formatAssetName(name) {
      const searchValue = trim(this.keywords)
      return name.replace(searchValue, `<span class="highlight">${searchValue}</span>`)
    },
    onDragEnd(index, arr) {
      if (index === 0) {
        console.log("第一个分组的拖拽结果", arr)
      } else if (index === 1) {
        console.log("第二个分组的拖拽结果", arr)
      }
    },
    initFileList() {
      this.loading = true
      http(api.personalTableGroupList, {projectId: this.getStationCode}).then(res => {
        this.groupList = res
        this.defaultPointArr = res
        this.loading = false
        for (let i in res) {
          if (res[i].personalTables.length) {
            this.currentId = res[i].personalTables[0].id
            this.$emit("clickReport", res[i].personalTables[0])
            this.activeNames.push(res[i].name)
            return
          }
        }
      })
    },
    handleAddReport() {
      this.$emit("checkTool", {activeTool: 2, data: this.groupList})
    },
    // 分组新增
    handleAddGroup() {
      this.dialogVisible = true
      this.dialogTitle = "创建分组"
      if (this.$refs.addGroupForm) {
        this.$refs.addGroupForm.clearValidate()
      }
    },
    // 分组修改
    handleEditGroup(item) {
      this.dialogVisible = true
      this.dialogTitle = "修改分组"
      this.addGroupForm.name = item.name
      this.groupId = item.id
    },

    // 分组删除
    handleDeleteGroup(item) {
      this.$confirm("确定删除此分组？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {

          let formData = new FormData()
          formData.append("id", item.id)
          http(api.personalTableGroupDel, formData).then(res => {
            if (res) {
              this.$message({
                type: "success",
                message: "删除成功"
              })
              this.initFileList()
            }
          })

        })
        .catch(() => {
        })

    },
    //报表修改
    handleEditpersonalTables(t) {
      this.$emit("handleEditReport", t)
      this.$emit("clickReport", t)
    },
    //报表删除
    handleDeletepersonalTables(item) {
      this.$confirm("确定删除此报表？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {

          let formData = new FormData()
          formData.append("id", item.id)
          http(api.personalTableDelete, formData).then(res => {
            if (res) {
              this.$message({
                type: "success",
                message: "删除成功"
              })
              this.initFileList()
              
              this.$emit("clickReport", {})
            }
          })

        })
        .catch(() => {
        })
    },
    handleChange() {

    },
    // 点击报表预览
    handleCurrentFile(val) {
      this.currentId = val.id
      this.$emit("clickReport", val)
    },
    closeDialog() {
      this.dialogVisible = false
      if (this.$refs.addGroupForm) {
        this.$refs.addGroupForm.clearValidate()
      }
      this.addGroupForm.name = ""
    },
    addGroup() {
      this.$refs.addGroupForm.validate((valid) => {
        if (valid) {
          if (this.dialogTitle == "创建分组") {
            let params = {
              ...this.addGroupForm,
              projectId: this.getStationCode
            }
            http(api.personalTableGroupInsert, params).then(res => {
              if (res) {
                this.$message({
                  type: "success",
                  message: "新增成功"
                })
                this.closeDialog()
                this.initFileList()
              }
            })
          } else {
            // 修改
            let params = {
              ...this.addGroupForm,
              projectId: this.getStationCode,
              id: this.groupId
            }
            http(api.personalTableGroupUpdate, params).then(res => {
              if (res) {
                this.$message({
                  type: "success",
                  message: "新增成功"
                })
                this.closeDialog()
                this.initFileList()
              }
            })
          }
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
.searchContainer {
  height: 100%;
}
/deep/.highlight {
  color: var(--themeColor) !important;
  font-weight: bold !important;
}
.uName {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.searchForm {
  display: flex;
  .searchInput {
    margin-right: 16px;
  }
  /deep/.el-input {
    width: 100%;
  }
  /deep/.el-button {
    padding: 12px 16px;
  }

  .addFile {
    width: 14px;
    height: 14px;
    margin-right: 8px;
  }
  .addReport {
    float: right;
    // margin-right: 16px;
  }
}

.reportGroup {
  padding-top: 16px;
  .addBroup {
    height: 28px;
    // width: 92px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--themeColor);
    padding-left: 11px;
    cursor: pointer;
    // margin:0 auto;
  }
  .addText {
    font-size: 14px;
    font-weight: 500;
    // color: var(--fontColorRegular);
    height: 18px;
  }
  .addBtn {
    width: 14px;
    height: 14px;
    margin-right: 6px;
    margin-top: 2px;
  }
}
.collapseContent {
  height: 88%;
  overflow: auto;
  /deep/.el-collapse {
    border: none;
    margin-top: 8px;
    .groupName {
      display: flex;
      justify-content: space-between;
      width: 290px;
      align-items: center;
    }
    .groupName:hover {
      .handleBtn {
        display: inline;
      }
    }
    .reportName:hover {
      .handleBtn {
        display: inline;
      }
    }
    .handle {
      border: none;
      width: 16px;
      height: 16px;
      display: inline-block;
      position: relative;
      top: 2px;
      padding: 0;
      margin-left: 0 !important;
      .handleBtn {
        width: 16px;
        height: 16px;
        display: none;
      }
    }
    .edit {
      margin-right: 8px;
      color: var(--themeColor);
    }
    .delete {
      color: var(--error);
    }
  }
  /deep/.el-collapse-item__header {
    font-size: 16px;
    font-weight: 600;
    border-bottom: none;
  }
  /deep/.el-collapse-item__content {
    padding-bottom: 8px;
  }
  /deep/.el-collapse-item__wrap{
    border-bottom: none;
  }
  .reportName {
    color: var(--fontColorSecondary);
    cursor: pointer;
    height: 38px;
    display: flex;
    justify-content: space-between;
    width: 290px;
    align-items: center;
    border-radius: 4px;
    padding: 4px 16px;
  }
  .reportName:hover {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per);
    font-weight: bold;
  }
  .isActive {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per);
    font-weight: bold;
  }
}
/deep/.iw-tooltip {
  max-width: 80% !important;
}
</style>

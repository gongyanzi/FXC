<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-input placeholder="请输入菜单名称" v-model.trim="searchText" class="input-with-select"
                  suffix-icon="el-icon-search"
                  :maxlength="30" clearable>
          <el-select v-model="searchObj.menuFlag" slot="prepend" clearable placeholder="状态" class="sels"
                     @change="searchSelect">
            <el-option v-for="item in statuOption" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-input>
      </template>
      <template slot="table">
        <!-- <dragTreeTable class="scrollWarrp" v-if="treeData.lists && treeData.lists.length" :data="treeData" disabled
                       fixed
                       align="left">
          <template #selection="{ row }">
            <span v-html="highlightedText(row.label)"></span>
          </template>
          <template #menuIcon="{ row }">
            <div @click.stop>
              <svg-icon v-if="row.menuIcon" :icon-class="row.menuIcon" class-name="menuIcon"/>
              <span v-else>-</span>
            </div>
          </template>
          <template #menuSort="{ row }">
            <div @click.stop>
              <el-input v-model="row.menuSort" class="sorts" @change="menuSorts(row)"></el-input>
            </div>
          </template>
          <template #status="{ row }">
            <div @click.stop>
              <el-switch v-model="row.menuFlag" :active-value="1" :inactive-value="0" active-text="启用"
                         inactive-text="禁用"
                         @change="changeStatus(row)"/>
            </div>
          </template>
          <template #remark="{ row }">
            <div @click.stop class="remark">{{row.remark ?? "--"}}</div>
          </template>
          
          <template #edit="{ row }">
            <el-button type="text" @click="editOne(row)">编辑</el-button>
          </template>
        </dragTreeTable> -->
        <el-table :data="treeData.lists" :max-height="tableHeight" row-key="menuId" default-expand-all
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
          <el-table-column type="index" label="序号" width="100"></el-table-column>
          <el-table-column prop="menuName" label="菜单名称" min-width="150px" show-overflow-tooltip>
            <template slot-scope="scope">
              <span v-html="highlightedText(scope.row.label)"></span>
            </template>
          </el-table-column>
          <el-table-column prop="menuName" label="图标">
            <template slot-scope="scope">
              <div @click.stop>
               <svg-icon v-if="scope.row.menuIcon" :icon-class="scope.row.menuIcon" class-name="menuIcon"/>
              <span v-else>-</span>
            </div>
            </template>
          </el-table-column>
          <el-table-column prop="menuSort" label="排序">
            <template slot-scope="scope">
               <div @click.stop>
              <el-input v-model="scope.row.menuSort" class="sorts" @change="menuSorts(scope.row)"></el-input>
            </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="80">
            <template slot-scope="scope">
              <div @click.stop>
              <el-switch v-model="scope.row.menuFlag" :active-value="1" :inactive-value="0" active-text="启用"
                         inactive-text="禁用"  @change="changeStatus(scope.row)"/>
            </div>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="描述" :formatter="formatTableItem"  show-overflow-tooltip min-width="200"></el-table-column>
          <el-table-column label="操作" width="100">
            <template slot-scope="scope">
              <el-button type="text" @click="editOne(scope.row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- <el-table :data="treeData.lists" style="width: 100%" class="large-type-table" v-else>
          <el-table-column v-for="column in treeData.columns" :label="column.title" :prop="column.field"
                           :key="column.field" :min-width="column.width"/>
        </el-table> -->
      </template>
    </Warrp-temp>
    <iwDrawer :title="modalType == 1 ? '新增菜单' : '修改菜单'" class="dialogClass" :visible.sync="dialogVisible"
              :close-on-click-modal="false" size="50%">
      <div v-if="dialogVisible">
        <el-form inline label-position="top" :model="ruleForm" :rules="rules" ref="ruleForm">
          <el-form-item label="菜单名称" prop="menuName">
            <el-input placeholder="请输入菜单名称" v-model.trim="ruleForm.menuName" class="inputs">
            </el-input>
          </el-form-item>
          <el-form-item label="菜单类别" prop="menuType">
            <el-select v-model="ruleForm.menuType" clearable placeholder="请选择菜单类别">
              <el-option v-for="(item, index) in options.menuClass" :key="index" :value="item.dictKey"
                         :label="item.dictValue">
                {{ item.dictValue }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态" prop="menuFlag">
            <el-select v-model="ruleForm.menuFlag" clearable placeholder="请选择菜单状态">
              <el-option v-for="(item, index) in options.status" :key="index" :value="item.value" :label="item.label">
                {{ item.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="排序">
            <el-input placeholder="请输入排序" v-model.trim="ruleForm.menuSort" class="inputs" 
            :maxlength="5" @change="changeSort">
            </el-input>
          </el-form-item>
          <el-form-item label="菜单位置">
            <el-select v-model="ruleForm.menuPos" clearable placeholder="请选择菜单位置" @change="menuTree()">
              <el-option v-for="(item, index) in options.menuPos" :key="index" :value="item.dictKey"
                         :label="item.dictValue">
                {{ item.dictValue }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="父级" prop="parentId">
            <selectParentIdTree class="selectTree" :widths="'400px'" :checkedlistName="checkedlistName"
                                :line="myTree.data" :defaultProps="myTree.props" @getcheckedlist="getcheckedlist2">
            </selectParentIdTree>
          </el-form-item>
          <el-form-item label="菜单路径">
            <el-input placeholder="请输入菜单路径" :disabled="modalType == 2 ? true : false" type="age"
                      v-model.trim="ruleForm.routeUrl" class=" inputs">
            </el-input>
          </el-form-item>
          <el-form-item label="描述" prop="remark">
            <el-input type="textarea" :rows="6" maxlength="200"
            show-word-limit placeholder="请输入描述" v-model.trim="ruleForm.remark" class="inputs">
            </el-input>
          </el-form-item>
        </el-form>
      </div>
      <template slot="footer">
        <el-button type="info" @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAdd('ruleForm')">{{ modalType == 1 ? '新增' : '确定' }}</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
// import dragTreeTable from "drag-tree-table"
import {Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import selectParentIdTree from "../common/tree/commonSet/selectParentIdTree.vue"
export default {
  components: {
    iwDrawer,
    selectParentIdTree,
    // dragTreeTable,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      checkedlistName: "",
      searchText: "",
      ips: window.IPConfig + "/cloud-core/file/download?filename=",
      imageUrl: "", // 图片网络地址
      inTreeValue: "",
      myTree: {
        data: [],
        props: {children: "children", label: "label"}
      },
      menuIds: "",
      treeSelectDefault: [],
      treeData: {
        custom_field: {
          id: "id",
          order: "menuSort",
          lists: "children",
          parent_id: "parent_id"
        },
        columns: [
          {title: "序号", field: "customIndex", width: 50},
          {type: "selection", title: "名称", width: 200},
          {type: "menuIcon", title: "图标", field: "menuIcon", width: 50},
          {type: "menuSort", title: "排序", field: "menuSort", width: 100},
          {type: "status", title: "状态", field: "status", width: 100},
          {type: "remark", title: "描述", field: "remark", width: 400},
          {type: "edit", title: "操作", width: 100}
        ],
        lists: []
      },
      options: {
        status: [
          {
            value: 0,
            label: "禁用"
          },
          {
            value: "1",
            label: "启用"
          }
        ]
      },
      total: 0,
      dialogVisible: false,
      statuOption: [
        {
          value: 0,
          label: "禁用"
        },
        {
          value: 1,
          label: "启用"
        }
      ],
      searchObj: {},
      dialog: false,
      ruleForm: {},
      editForm: {},
      typeAllList: [],
      modalType: 1,
      tableTypeList: [],
      rules: {
        menuName: [
          {required: true, message: "请输入菜单名称", trigger: "blur"},
          {max: 8, message: "长度在 2 到 8 个字符", trigger: "blur"}
        ],
        menuFlag: [
          {required: true, message: "请选择菜单状态", trigger: "change"}
        ],
        menuType: [
          {required: true, message: "请选择菜单类型", trigger: "change"}
        ],
        remark: [
          {max: 200, message: "不能超过200 个字符", trigger: "blur"},
          {required: false, validator: "", trigger: "blur"}
        ]
      },
      number: 0
    }
  },
  mounted() {
    this.sysPermissionList()
    this.menuTypeList()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    dataList() {
      const regex = new RegExp(this.searchText, "gi")
      return this.treeData.lists.filter((item) => regex.test(item.label))
    }
  },
  methods: {
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    getlevalLabel(arr, item) {
      if (item != 0) {
        if (arr.length > 0) {
          for (let i in arr) {
            if (arr[i].menuId == item) {
              this.checkedlistName = arr[i].label
            } else {
              this.getlevalLabel(arr[i].children, item)
            }
          }
        }
      }
    },
    getcheckedlist2(node) {
      this.ruleForm.parentId = node
    },
    uploadImage(img, field) {
      this.ruleForm[field] = img
    },
    highlightedText(item) {
      if (this.searchText) {
        const regex = new RegExp(this.searchText, "gi")
        return item.replace(
          regex,
          "<span style='color:var(--themeColor);font-weight:bold'>" +
            this.searchText +
            "</span>"
        )
      } else {
        return item
      }
    },
    menuTree() {
      if (this.ruleForm.menuPos) {
        let obj = {
          menuPos: this.ruleForm.menuPos,
          menuId: this.menuIds
        }
        http(api.menuTree, obj).then((res) => {
          this.myTree.data = res
          this.getlevalLabel(res, this.ruleForm.parentId)
        })
      }
    },
    // 菜单排序
    menuSorts(val) {
      let formData = new FormData()
      formData.append("menuId", val.menuId)
      formData.append("sortNum", parseInt(val.menuSort))
      http(api.menuSort, formData).then(() => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        // this.sysPermissionList()
      })
    },
    // 禁启用
    changeStatus(val) {
      let obj = {
        menuId: val.menuId
      }
      http(api.menuAble, obj).then(() => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        this.sysPermissionList()
      })
    },
    onTreeDataChange(list) {
      let number = this.getleval(list)
      if (number > 3) {
        this.$message({
          type: "info",
          message: "菜单层级不允许超过三层"
        })
      } else {
        this.treeData.lists = list
      }
    },
    getleval(arr) {
      let maxLevel = 0
      ;(function cabackArr(arr, level) {
        ++level
        maxLevel = Math.max(level, maxLevel)
        for (let i = 0; i < arr.length; i++) {
          let item = arr[i]
          if (item.children && item.children.length > 0) {
            cabackArr(item.children, level)
          } else {
            delete item.children
          }
        }
      })(arr, 0)
      return maxLevel
    },
    editOne(item) {
      this.menuIds = item.menuId
      this.checkedlistName = ""
      let obj = {
        menuId: item.menuId
      }
      http(api.menuDetail, obj).then((res) => {
        this.ruleForm = JSON.parse(JSON.stringify(res))
        this.ruleForm.menuType = String(this.ruleForm.menuType)
        this.menuTree()
      })
      if (!this.ruleForm.parentId) {
        this.ruleForm.parentId = ""
      }
      this.dialogVisible = true
      this.modalType = 2
    },
    addOne() {
      this.ruleForm = {
        pic: "",
        closePic: "",
        openPic: ""
      }
      this.dialogVisible = true
      this.modalType = 1
    },
    search() {
      this.sysPermissionList()
    },
    searchSelect() {
      this.sysPermissionList()
    },

    searchClick(title) {
      if (title.includes(this.searchObj.menuName)) {
        title = title.replace(
          this.searchObj.menuName,
          "<text style=\"color:red\">" + this.searchObj.menuName + "</text>"
        )
        return title
      } else {
        return title
      }
    },
    //列表接口
    sysPermissionList() {
      let obj = {
        ...this.searchObj,
        menuName: ""
      }
      http(api.menuList, obj).then((res) => {
        // const { records, total } = res || {}
        this.treeData.lists = res || []
        // this.total = total
        let arr = res || []
        let queue = [...arr]
        let loop = 0
        while (queue.length > 0) {
          loop++
          ;[...queue].forEach((child, i) => {
            queue.shift()
            if (loop == 1) {
              child.customIndex = i + 1 + ""
              child.currentIndex = i
              child.path = i
            }
            if (child.children && child.children.length > 0) {
              child.dataType = 1
              for (let ci = 0; ci < child.children.length; ci++) {
                child.children[ci].currentIndex = ci
                child.children[ci].customIndex =
                    child.customIndex + "-" + (ci + 1)
                child.children[ci].path = child.path + "children." + ci
              }
              queue.push(...child.children)
            } else {
              child.dataType = 2
            }
          })
        }
      })
    },
    // 菜单类别
    menuTypeList() {
      let obj = {
        dictCode: "menu_type"
      }
      http(api.subList, obj).then((res) => {
        this.options.menuClass = res.records
      })
      let obj1 = {
        dictCode: "menu_pos"
      }
      http(api.subList, obj1).then((res) => {
        this.options.menuPos = res.records
      })
    },
    //新增修改校验
    confirmAdd() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          if (this.modalType == 1) {
            this.sysPermissionAdd()
          } else {
            this.sysPermissionUpdate()
          }
        } else {
          return false
        }
      })
    },
    //新增
    sysPermissionAdd() {
      this.ruleForm.menuType = Number(this.ruleForm.menuType)
      http(api.menuSave, this.ruleForm).then(() => {
        this.$message({
          type: "success",
          message: "新增成功"
        })
        this.sysPermissionList()
      })
    },
    changeSort() {
      this.ruleForm.menuSort = parseInt(this.ruleForm.menuSort)
    },
    sysPermissionUpdate() {
      if (!this.ruleForm.menuSort) {
        this.ruleForm.menuSort = 0
      }
      if(!this.ruleForm.parentId){
        this.ruleForm.parentId = 0
      }
      http(api.menuUpdate, this.ruleForm).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.dialogVisible = false
        this.search()
      })
    },
    //停用
    delOne(item) {
      this.$confirm("确定删除此菜单？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          this.sysPermissionDel(item, "删除")
        })
        .catch(() => {
        })
    },
    sysPermissionDel(item, mess) {
      http(api.menuRemove, {id: item.id, deleteFlag: 1}).then(() => {
        this.$message({
          type: "success",
          message: mess + "成功"
        })
        this.search()
      })
    }
  },
  watch: {}
}
</script>
<style lang="less" scoped>
.highlight {
  color: red;
}

.menuIcon {
  width: 16px;
  height: 16px;
}

.router-con {
  margin: 16px;
  width: auto;
  height: calc(100% - 32px);
  border-radius: 8px;
}
/deep/.el-table__body-wrapper{
  height: 92% !important;
  overflow: auto;
}
/deep/ .warrp_content {
  margin: 0 !important;
  margin-top: 16px !important;
}
/deep/.iw-tooltip {
  width: 200px;
}
.remark {
  overflow: hidden;
  text-overflow: ellipsis; //文本溢出显示省略号
  white-space: nowrap; //文本不会换行
}
.avatar-uploader {
  width: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  .avatar-uploader .el-upload:hover {
    border-color: #409eff;
  }

  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 100px;
    height: 100px;
    line-height: 100px;
    text-align: center;
  }

  .avatar {
    width: 100px;
    height: 100px;
    display: block;
  }
}

/deep/ .el-popover__reference {
  margin-bottom: 0;
}

/deep/ .el-popover__reference-wrapper {
  display: block;
  width: 100%;
}

/deep/ .el-button + .el-button {
  margin-left: 16px;
}

/deep/ .drag-tree-table-body {
  height: auto !important;
}

/deep/ .tree-row {
  line-height: 40px;
  justify-content: space-between;
  box-sizing: border-box;
  border-bottom: 1px solid var(--border);
}
/deep/ .tree-column {
  text-align: left;
  padding: 8px 12px;
}

/deep/ .el-form {
  display: flex;
  flex-wrap: wrap;

  // border: 1px solid red;
  .el-form-item {
    width: 40%;
    margin-right: 9%;
    margin-bottom: 24px;

    .el-form-item__content {
      width: 100%;

      .el-select {
        width: 100% !important;
      }
    }
  }
}

.sorts {
  width: 60px;

  /deep/ .el-input__inner {
    height: 34px;
    line-height: 34px;
    border: 1px solid var(--border) !important;
  }
}

.sels {
  width: 110px;
}

/deep/ .el-form-item__label {
  line-height: normal;
  margin-bottom: 10px;
  color: var(--fontColorTitle) !important;
  padding: 0 !important;
}

.input-with-select {
  width: 312px;
  border-radius: 8px;
  border: 1px solid var(--border);

  /deep/ .el-input__inner {
    border: none !important;
  }

  /deep/ .el-select::after {
    content: '';
    width: 1px;
    height: 24px;
    background: var(--border);
    position: absolute;
    right: 0;
    top: 8px;
  }
  /deep/ .el-select {
    border-radius: 8px 0 0 8px;
  }
}

/deep/ .el-input-group__prepend {
  border: none !important;
}

/deep/ .el-select {
  background: var(--background1stLvContainer) !important;
  position: relative;
}

/deep/ .tree-row:hover {
  background: var(--backgroundWhole) !important;
}

.operation {
  font-size: 17px;
  padding: 5px 0;
}

.btn-icon {
  color: var(--themeColor) !important;
  width: 16px;
  object-fit: contain;
  vertical-align: middle;
}

/deep/ .drag-tree-table {
  color: var(--fontColorTitle);
  font-size: 14px;
  margin: 0 !important;
  border: 1px solid var(--border);
  // border-bottom: none;
  // max-height: 742px;
  overflow: auto;

  .drag-tree-table-header {
    display: flex;
    justify-content: space-between;
    height: 56px;
    background: var(--background2ndLvContainer) !important;
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 11;
  }
}

/deep/ .tree-block {
  background: none !important;
}

/deep/.zip-icon{
  background: none!important;
font-size: 16px!important;
height: auto!important;
  width: auto!important;
}
/deep/.warrp_content{
  border-radius: 0 !important;
}
::v-deep .zip-icon::before{
  content:"\2023";
  height: auto!important;
  width: auto!important;
}
 /deep/ .el-icon-arrow-right {
        transform: rotate(90deg);
        &:before {
          content: '\E78F';
        }
      }
      /deep/.cell{
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
::v-deep .el-table__row:not([class*="el-table__row--level-"]) {
  td:nth-child(2) {
    padding-left: 22px !important;    //一级数据无Child缩进
  }
}
::v-deep .el-table__placeholder{
    margin-left: 3px;        //子节点无Child缩进
}
</style>

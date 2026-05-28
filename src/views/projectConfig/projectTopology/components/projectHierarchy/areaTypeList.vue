<template>
  <el-form ref="areaTypeForm" :model="areaTypeForm" :rules="rules">
    <el-table :data="areaTypeForm.tableList" style="width: 100%" height="100%" class="fixed-height">
      <el-table-column label="序号" type="index" width="100px"/>
      <el-table-column label="类型" prop="name">
        <template slot-scope="scope">
          <el-form-item :prop="'tableList.' + scope.$index + '.name'" :rules="rules.name">
            <el-input v-model="scope.row.name" placeholder="请输入类型" maxlength="10"></el-input>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="图标" prop="name">
        <template slot-scope="scope">
          <div class="cell-container">
            <div class="cell-content">
              <svg-icon :icon-class="scope.row.icon" class-name="operIcon" />
              <span @click.stop="showPopup == scope.row.category ? showPopup = '' : showPopup = scope.row.category">
                <svg-icon icon-class="editThem" class-name="operIcon" />
              </span>
            </div>
            <div class="sibling-popup" v-show="showPopup === scope.row.category">
              <div class="svgNav" v-for="(sibling, i) in svgList" :key="i" 
               @click="changeSvg(scope.row, sibling.iconName)">
                <svg-icon :icon-class="sibling.iconName" class-name="operIcon1" />
              </div>
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      showPopup: "",
      areaTypeForm: {
        tableList: []
      },
      rules: {
        name: [ 
          {required: true, message: "请输入类型", trigger: "blur"}
        ]
      },
      svgList: [
        {
          iconName: "tree1"
        },
        {
          iconName: "tree2"
        },
        {
          iconName: "tree3"
        },
        {
          iconName: "tree4"
        },
        
        {
          iconName: "tree5"
        },
        {
          iconName: "tree6"
        },
        {
          iconName: "tree7"
        }
      ]
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  mounted() {
    this.sysAccountList()
  },
  methods: { 
    sysAccountList() {
      http(api.domainCategoryList, {projectId: this.getStationCode}).then(res => {
        this.areaTypeForm.tableList = res
      })
    },
    changeSvg(row, iconName){
      this.showPopup = ""
      row.icon = iconName
    },
    checkDuplicateNames(arr) {
      // 创建一个对象用于记录name出现的次数
      const nameCount = {}
      // 存储重复的name
      const duplicates = []
      // 第一次遍历：统计每个name出现的次数
      for (const item of arr) {
        const name = item.name
        if (nameCount[name]) {
          nameCount[name]++
          // 只在第二次出现时加入重复数组，避免重复添加
          if (nameCount[name] === 2) {
            duplicates.push(name)
          }
        } else {
          nameCount[name] = 1
        }
      }
      // 检查是否有重复的name
      if (duplicates.length > 0) {
        // 实际项目中可能使用UI库的提示组件，如Element UI的this.$message.warning
        // this.$message.warning(`发现重复的名称：${duplicates.join('、')}`);
        return true // 有重复
      } else {
        return false // 无重复
      }
    },
    confirmAreaType(){
      this.$refs.areaTypeForm.validate((valid) => {
        if (valid) {
          let flag = this.checkDuplicateNames(this.areaTypeForm.tableList)
          if (!flag) {
            http(api.domainCategoryEdit, this.areaTypeForm.tableList).then(() => {
              this.$message.success("修改成功")
              this.$emit("closeBatch")
            })
          }else{
            this.$message.error("类型名称重复，请修改")
          }
        } else {
          return false
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
  .operIcon{
    cursor: pointer;
    width: 16px;
    height: 16px;
    font-size: 18px;
    margin-right: 5px;
  }
  .cell-container {
    position: relative;
    height: 100%;
    .cell-content{
      margin: 12px 0;
    }
  }
  .fixed-height{
    margin: 20px 0;
    overflow: visible !important;
    /deep/.el-table__body-wrapper {
      overflow: visible !important;
    }
    /deep/.el-table__body {
      overflow: visible !important;
    }
    /deep/.el-table__row {
      overflow: visible !important;
    }/deep/.el-table__cell {
      overflow: visible !important;
      position: static !important; 
    }
    /deep/.cell{
      overflow: visible !important;
      position: static !important;
    }
    .sibling-popup {
      position: absolute;
      left: 35px;
      top: -30px;
      z-index: 2000;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
      background: var(--background1stLvContainer);
      padding: 0 10px 10px 10px;
      margin-top: 5px;
      display: flex;
      flex-wrap: wrap;
      width: 200px;
      .svgNav{
        width: 30px;
        height: 30px;
        line-height: 30px;
        margin-top: 10px;
        text-align: center;
        border-radius: 20px;
        border: 1px solid var(--border);
        margin-right: 10px;
        cursor: pointer;
        &:hover{
          background: #f5f5f5;
        }
        .operIcon1{
          width: 16px;
          height: 16px;
          font-size: 18px;
        }
      }
    }
  }
  /* 确保表格行高不受影响 */
  .el-table__row {
    overflow: visible !important;
  }

/deep/.cell{
  display: inline-block !important;
  min-height: auto !important;
}
.el-form-item{
  margin-bottom:0;
}
</style>


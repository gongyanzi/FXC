<template>
  <el-form ref="morePersonForm" :model="morePersonForm" :rules="rules">
    <el-table :data="morePersonForm.tableList" style="width: 100%" height="100%" class="fixed-height">
      <el-table-column label="状态">
        <!-- <template slot-scope="scope">
          <el-switch v-model="scope.row.enable" :active-value="0" :inactive-value="1" active-text="启用"
                      inactive-text="禁用" @change="changeStatus(scope.row)"/>
        </template> -->
        <template slot-scope="scope">
          <el-form-item :prop="'tableList.' + scope.$index + '.enable'">
           <el-switch v-model="scope.row.enable" :active-value="0" :inactive-value="1" active-text="启用"
            inactive-text="禁用" @change="changeStatus(scope.row)"/>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="角色" prop="name">
        <template slot-scope="scope">
          <el-form-item :prop="'tableList.' + scope.$index + '.name'">
            <span style="font-size: 16px;">{{scope.row.name}}</span>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="角色名称" prop="roleName">
        <!-- <template slot-scope="scope">
          <el-input v-model="scope.row.roleName" maxlength="10" @blur="editTable"></el-input>
        </template> -->
        <template slot-scope="scope">
          <el-form-item :prop="'tableList.' + scope.$index + '.roleName'" :rules="rules.roleName">
            <el-input v-model="scope.row.roleName" placeholder="请输入角色名称" maxlength="10"></el-input>
          </el-form-item>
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
      morePersonForm: {
        tableList: []
      },
      rules: {
        roleName: [
          {required: true, message: "请输入角色名称", trigger: "blur"} 
        ]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  mounted() {
    this.sysAccountList()
  },
  methods: { 
    //责任人列表
    sysAccountList() {
      http(api.morePersonList, {projectId: this.getStationCode}).then((res) => {
        this.morePersonForm.tableList = res
      })
    },
    changeStatus(val) {
      if(val.enable == 1){
        val.enable = 0
        this.$confirm("确定禁用责任人级别：<span style='color:red'>" + val.name + "(" + val.roleName 
          + ")" + "</span>", "禁用责任人级别", {
          dangerouslyUseHTMLString: true,
          confirmButtonText: "确认",
          cancelButtonText: "取消",
          cancelButtonClass: "el-button--info"
        }).then(() => {
          val.enable = 1
        }).catch(() => {
          val.enable = 0
        })
      }else{
        val.enable = 0
      }
    },
    checkDuplicateNames(arr) {
      // 创建一个对象用于记录name出现的次数
      const nameCount = {}
      // 存储重复的name
      const duplicates = []
      // 第一次遍历：统计每个name出现的次数
      for (const item of arr) {
        const name = item.roleName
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
    confirmAdd() {
      this.$refs.morePersonForm.validate((valid) => {
        if (valid) {
          let flag = this.checkDuplicateNames(this.morePersonForm.tableList)
          if (!flag) {
            http(api.typeUpdate, this.morePersonForm.tableList).then(() => {
              this.$message.success("修改成功")
              this.$emit("closeMorePerson")
            })
          }else{
            this.$message.error("角色名称重复，请修改")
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
.fixed-height{
  margin: 20px 0;
}
/deep/.cell{
  display: block !important;
  min-height: auto !important;
}
.el-form-item{
  margin-top:22px;
}
</style>


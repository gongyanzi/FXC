<template>
  <div class="baseinfo">
    <div class="base">
      <div class="title">基本信息</div>
      <div class="info">
        <div class="nav">角色名称：admin</div>
        <div class="nav">角色描述：具备所有菜单访问权限</div>
      </div>
    </div>
    <div class="modify">
      <el-menu :default-active="activeIndex" class="el-menu-demo" mode="horizontal" @select="handleSelect">
        <el-menu-item index="1">成员用户</el-menu-item>
        <el-menu-item index="2">菜单授权</el-menu-item>
      </el-menu>
      <div class="btns" v-if="activeIndex=='1'">
        <div class="add">添加成员</div>
        <div class="delete">批量移除</div>
      </div>
    </div>
    <el-table v-if="activeIndex=='1'" ref="multipleTable" :data="tableData" tooltip-effect="dark" style="width: 100%"
              @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55">
      </el-table-column>
      <el-table-column label="用户账号">
        <template slot-scope="scope">{{ scope.row.date }}</template>
      </el-table-column>
      <el-table-column prop="用户名" label="姓名">
      </el-table-column>
      <el-table-column prop="联系电话" label="联系电话">
      </el-table-column>
      <el-table-column prop="邮箱" label="邮箱">
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template>
          <el-button type="text">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-tree v-if="activeIndex=='2'" :data="data" :props="defaultProps" show-checkbox
             @check-change="handleCheckChange"></el-tree>
  </div>
</template>
<script>
import {Menu, MenuItem, Table, TableColumn, Tree} from "element-ui"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elMenu: Menu,
    elTree: Tree,
    elMenuItem: MenuItem
  },
  data() {
    return {
      activeIndex: "1",
      tableData: [
        {
          date: "2016-05-03",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-02",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-04",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-01",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-08",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-06",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-07",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        }
      ],
      data: [
        {
          label: "一级 1",
          children: [
            {
              label: "二级 1-1",
              children: [
                {
                  label: "三级 1-1-1"
                }
              ]
            }
          ]
        },
        {
          label: "一级 2",
          children: [
            {
              label: "二级 2-1",
              children: [
                {
                  label: "三级 2-1-1"
                }
              ]
            },
            {
              label: "二级 2-2",
              children: [
                {
                  label: "三级 2-2-1"
                }
              ]
            }
          ]
        }
      ],
      defaultProps: {
        children: "children",
        label: "label"
      },
      multipleSelection: []
    }
  },
  methods: {
    handleNodeClick(data) {
      console.log(data)
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    handleSelect(key, keyPath) {
      this.activeIndex = key
      console.log(key, keyPath, this.activeIndex)
    }
  }
}
</script>
<style lang="less" scoped>
.baseinfo {
  margin: 0 20px;
}

.base {
  .title {
    font-size: 18px;
    line-height: 35px;
    font-weight: bold;
  }

  .info {
    display: flex;

    .nav {
      font-size: 14px;
      margin-right: 30px;
    }
  }
}

.modify {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #efefef;

  .btns {
    margin-top: 30px;
    display: flex;

    .add {
      margin-right: 20px;
      color: rgb(38, 191, 166);
      cursor: pointer;
    }

    .delete {
      color: red;
      cursor: pointer;
    }
  }
}
</style>

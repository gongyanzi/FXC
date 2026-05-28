<template>
  <div class="maintenance-group">
    <el-button v-if="isShowButton.find(obj => obj.menuId === 10208)" 
    style="margin: 16px 0;" icon="el-icon-plus" type="primary" @click="addGroups" class="new-group-btn">
      新增小组
    </el-button>
    <div v-if="groupsArray?.length > 0" class="group-list-container scrollWarrp">
      <div v-for="(item, index) in groupsArray" :key="index">
        <el-collapse v-model="activeNames" @change="handleChange(item)">
          <el-collapse-item :name="index">
            <template slot="title">
              <div class="title_box">
                <div class="title_left">
                  <i :class="item.isExpand ? 'el-icon-caret-bottom' : 'el-icon-caret-right'"></i>
                  <span>{{ item.name }}</span>
                </div>
                <div class="title_right">
                  <el-button v-if="isShowButton.find(obj => obj.menuId === 10207)" 
                  class="maintenance" size="medium" icon="el-icon-edit" @click.stop.prevent="openMaintenance(item)">
                    编辑小组
                  </el-button>
                  <div v-if="isShowButton.find(obj => obj.menuId === 10209)"
                   class="delete_box" @click.stop.prevent="deleteItem(item)">
                    <svg-icon icon-class="delete" class-name="delete"></svg-icon>
                  </div>
                </div>
              </div>
            </template>
            <div class="tableBg" v-if="item.operateGroupUserList.length > 0">
              <el-row v-for="(member, i) in item.operateGroupUserList" :key="i"
              :class="{'isdisable': !!(member.enable)}">
                <el-col :style="{'color':!!(member.enable)? 'var(--fontColorSecondary)' : 'var(--fontColorTitle)'}"
                :span="2">{{ i + 1 }}</el-col>
                <el-col 
                :style="{'color':!!(member.enable)? 'var(--fontColorSecondary)' : 'var(--fontColorTitle)'}"
                :span="6">{{ member.nickname ?? "--" }} 
                  <el-tag v-if="!!(member.enable)" type="info">禁用</el-tag>
                </el-col>
                <el-col :style="{'color':!!(member.enable)? 'var(--fontColorSecondary)' : 'var(--fontColorTitle)'}"
                :span="6">{{ member.username ?? "--" }}</el-col>
                <el-col :style="{'color':!!(member.enable)? 'var(--fontColorSecondary)' : 'var(--fontColorTitle)'}"
                :span="6">{{ member.email ?? "--" }}</el-col>
                <el-col :style="{'color':!!(member.enable)? 'var(--fontColorSecondary)' : 'var(--fontColorTitle)'}"
                :span="4">{{ member.leaderFlag == 1 ? '运维组长' : '运维人员' }}</el-col>
              </el-row>
            </div>
            <div class="nodata" v-else>暂无数据</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
    <div class="nodata" v-else>暂无数据</div>
    <maintenanceModal :visible.sync="isShowMaintenance" :title="title" :editObj="editObj"
    @changeEditObj="changeEditObj"></maintenanceModal>
  </div>
</template>

<script>
import maintenanceModal from "./maintenanceModal"
import {Collapse, CollapseItem, Tag} from "element-ui"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {flatten} from "lodash"
export default {
  components: {
    maintenanceModal,
    elTag: Tag,
    elCollapse: Collapse,
    elCollapseItem: CollapseItem
  },
  data() {
    return {
      title: "",
      editObj: {},
      activeNames: ["1"],
      checked: true,
      isShowMaintenance: false,
      groupsArray: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isShowButton() {
      let buttons = []
      let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
      children.forEach(item=>{
        if (item.menuName == "运维排班") {
          buttons = item.button
        }
      })
      return buttons
    }
  },
  mounted() {
    this.getOperateGroupList()
  },
  methods: {
    // 获取运维小组列表
    getOperateGroupList() {
      http(api.operateGroupList, {
        projectId: this.getStationCode,
        name: null
      }).then(res => {
        this.groupsArray = res
      })
      this.$emit("getDayTime", this.tableData)
      this.$emit("update:visible", false)
    },
    addGroups() {
      this.isShowMaintenance = true
      this.title = "新增小组"
      this.editObj = null
    },
    handleChange(item) {
      item.isExpand = !item.isExpand
    },
    changeEditObj() {
      this.editObj = null
    },
    openMaintenance(item) {
      this.isShowMaintenance = true
      this.title = "编辑小组"
      this.editObj = item
    },
    warningConfirm(message) {
      return this.$confirm(message, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
    },
    deleteItem(item) {
      this.warningConfirm("确定删除此运维小组？").then(() =>
        http(api.deleteOperateGroup, {
          groupId: item.groupId
        }).then(() => {
          this.$message({
            type: "success",
            message: "删除成功"
          })
          this.getOperateGroupList()
        })
      )
    }
  }
}
</script>

<style scoped lang="less">
::v-deep .el-collapse-item__arrow {
  display: none;
}

.maintenance-group {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: calc(100% + 16px);
  padding-right: 16px;
  height: 100%;

  .new-group-btn {
    width: fit-content;
    align-self: end;
  }

  .group-list-container {
    height: 100%;
    overflow-y: scroll;
    width: calc(100% + 16px);
    padding-right: 16px;
  }
}

::v-deep(.el-icon-caret-bottom) {
  pointer-events: auto;
}

::v-deep(.el-icon-caret-top) {
  pointer-events: auto;
}

::v-deep(.el-button) {
  pointer-events: auto;
}

::v-deep(.delete) {
  pointer-events: auto;
}

.title_box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .title_left {
    display: flex;
    align-items: center;

    span {
      margin-left: 8px;
      font-size: 22px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: var(--fontColorTitle);
    }
  }

  .title_right {
    display: flex;
    align-items: center;

    .maintenance {
      cursor: pointer;
    }

    .delete_box {
      height: 40px;
    }

    .delete {
      cursor: pointer;
      width: 16px;
      height: 16px;
      margin-left: 10px;
      color: var(--error);
    }
  }
}

.tableBg {
  width: 100%;
  padding: 16px;
  margin-top: 8px;
  background: var(--background2ndLvContainer);
  border-radius: 4px;
  border: 1px solid var(--border);

  .el-row {
    background: var(--background1stLvContainer);
    border-radius: 4px;
    border: 1px solid var(--border);
    padding: 16px 40px;

    & + .el-row {
      margin-top: 8px;
    }
    &.isdisable{
      padding: 11px 40px;
    }
  }

  .el-col {
    font-size: 14px;
    color: var(--fontColorRegular);
    line-height: 14px;
  }
}

.el-collapse {
  border-top: none;
  border-bottom: 1px solid var(--border);
}
.nodata{
  text-align: center;
  margin: auto;
  font-size: 16px;
  color: var(--fontColorDisabled);
}
.el-row {
  display: flex;
  align-items: center;
}
.el-tag.el-tag--info {
  height: 24px;
  line-height: 22px;
}
</style>

<template>
  <div class="router-con scrollWarrp">
    <Warrp-temp>
      <template slot="search">
        <el-form inline>
          <el-form-item>
            <el-input
                placeholder="请输入搜索内容"
                v-model.trim="searchObj.roleName"
                @change="handleRoleNameChange"
                class="input-with-select"
                suffix-icon="el-icon-search"
                maxlength="30">
              <el-select
                  v-model="roleIds"
                  @change="handleRoleNameChange"
                  clearable
                  slot="prepend"
                  placeholder="角色类型"
                  class="sels">
                <el-option
                    v-for="item in roleFlagList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"/>
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-select
                v-model="searchObj.roleFlag"
                @change="searchClick"
                placeholder="状态"
                clearable
                class="status_select">
              <el-option
                  v-for="item in ableFlagList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <!-- <el-button type="primary" @click="searchClick">查询</el-button> -->
        </el-form>
      </template>
      <template slot="created">
        <el-button type="primary" @click="addOne" icon="el-icon-plus">新增</el-button>
      </template>
      <template slot="table">
        <el-table
            :data="tableList"
            style="width: 100%"
            height="300px"
            class="fixed-height firstTable"
        >
          <el-table-column label="序号" prop="index" width="70" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 + (paginationData.pageNo - 1) * paginationData.pageSize }}
            </template>
          </el-table-column>
          <el-table-column label="角色名称" prop="roleName" width="150" show-overflow-tooltip></el-table-column>
          <el-table-column width="100" label="角色类型">
            <template slot-scope="scope">
              <el-tag type="primary" v-if="scope.row.isSystem == 1">系统默认</el-tag>
              <el-tag v-else type="warning">自定义</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="用户数量" prop="memberNum" width="100"></el-table-column>
          <el-table-column label="是否允许平台登录" prop="pc" width="150">
            <template slot-scope="scope">
              {{ scope.row.pc == 1 ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="是否允许小程序登录" prop="mp" width="170">
            <template slot-scope="scope">
              {{ scope.row.mp == 1 ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column label="角色描述" prop="remarks" show-overflow-tooltip></el-table-column>
          <el-table-column label="状态" prop="deleteFlag" width="100">
            <template slot-scope="scope">
              <div class="status-cell">
                <el-switch
                    :value="scope.row.roleFlag"
                    active-text="启用"
                    inactive-text="禁用"
                    :active-value="1"
                    :inactive-value="0"
                    @change="sysRoleChangeStatus(scope.row)"
                />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250" fixed="right">
            <template slot-scope="scope">
              <div class="operation-col">
                <el-button class="operation" type="text" @click="showDialog(scope.row, '0')">
                  <svg-icon icon-class="binding" class="binding"/>绑定用户
                </el-button>
                <el-button class="operation" type="text" @click="showDialog(scope.row)">
                  <svg-icon icon-class="menu-report1" class="menu"/>菜单授权
                </el-button>
                <el-dropdown v-if="scope.row.isSystem == 0" @command="handleCommand($event,scope.row)">
                  <svg-icon icon-class="omitMore" class="more-icon"/>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item command="edit">编辑</el-dropdown-item>
                    <el-dropdown-item command="dele">删除</el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination
            background
            @current-change="handleCurrentChange"
            :current-page="paginationData.pageNo"
            :page-size="paginationData.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="total"
            layout="total,sizes,prev, pager, next, jumper"
            @size-change="handleSizeChange"
        ></el-pagination>
      </template>
    </Warrp-temp>
    <iwDrawer
        append-to-body
        :title="modalType == 1 ? '新增角色' : '修改角色'"
        class="dialogClass"
        :visible.sync="dialogVisible"
        :close-on-click-modal="false"
        @close="closeDialog(0)"
        width="400px"
    >
      <div class="b_datas" v-if="dialogVisible">
        <el-form
            label-width="100px"
            :model="ruleForm"
            ref="ruleForm"
            :rules="rules"
            class="edit-form"
            label-position="top"
        >
          <el-form-item label="角色名称" prop="roleName">
            <el-input
                aria-required=""
                placeholder="请输入角色名称"
                v-model="ruleForm.roleName"
                maxlength="20"
                class="inputs"
            ></el-input>
          </el-form-item>
          <el-form-item label="是否允许平台登录" prop="pc">
            <el-switch v-model="ruleForm.pc" :active-value="1" :inactive-value="0"/>
          </el-form-item>
          <el-form-item label="是否允许小程序登录" prop="mp">
            <el-switch v-model="ruleForm.mp" :active-value="1" :inactive-value="0"/>
          </el-form-item>
          <el-form-item label="角色描述" prop="remarks">
            <el-input
                type="textarea"
                maxlength="200"
                :rows="8"
                show-word-limit
                placeholder="请输入角色描述"
                v-model="ruleForm.remarks"
                class="inputs"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <template slot="footer">
        <el-button type="info" @click="closeDialog(0)">取消</el-button>
        <el-button type="primary" @click="addConfirm2('ruleForm')">确定</el-button>
      </template>
    </iwDrawer>
    <iw-Modal
        title="添加成员"
        :visible.sync="dialogVisibleAddMember"
        @close="closeDialog(1)"
        width="500px"
    >
      <div class="member">
        <el-input
            v-model="memberName"
            @input="searchMember"
            suffix-icon="el-icon-search"
            placeholder="请输入搜索内容"
            maxlength="20"/>
        <div v-if="listData?.length>0" class="member-list scrollWarrp">
          <el-checkbox-group
              v-model="checkedMember"
              @change="handleCheckedListChange">
            <el-checkbox
                v-for="item in listData"
                :label="item.userId"
                :key="item.userId"
                class="drag-item"
                border>
              <p class="member-list-item">
                <iw-avatar class="el-avatar" :size="30" :user-name="item.nickName"/>
                <span>{{ item.nickName }} </span>
                <span> - {{ item.roleName }}</span>
              </p>
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <div class="member-list scrollWarrp no-data" v-else>暂无数据</div>
      </div>
      <div slot="footer">
        <el-button type="info" @click="closeDialog(1)">取 消</el-button>
        <el-button type="primary" @click="addRoleMemberSure">确 定</el-button>
      </div>
    </iw-Modal>
    <iwDrawer
        :visible.sync="dialogVisibleTotal"
        direction="rtl"
        size="48%"
        custom-class="demo-drawer"
        ref="drawer">
      <div class="role-drawer-content" v-if="dialogVisibleTotal">
        <div class="title">
          <el-row :gutter="20">
            <el-col :span="23">
              <div class="grid-content bg-purple">
                {{ modelData.roleName }}
              </div>
            </el-col>
            <el-col :span="1">
              <i class="el-icon-close" style="cursor: pointer;" @click="dialogVisibleTotal = false"></i>
            </el-col>
            <!-- <el-col :span="3">
              <el-switch
                  :value="modelData.roleFlag"
                  active-text="启用"
                  inactive-text="禁用"
                  :active-value="1"
                  :inactive-value="0"
                  @change="sysRoleChangeStatus(modelData)"
              />
            </el-col> -->
          </el-row>
        </div>
        <div class="base">
          <div class="base-title">
            <p class="line"></p>
            <span class="text">基本信息</span>
            <!-- <template v-if="modelData.isSystem == 0">
              <span @click="editOne(modelData)">
                <svg-icon iconClass="userEdit" className="btn-icon"></svg-icon>
              </span>
              <el-divider direction="vertical"></el-divider>
              <img
                  @click="deleRole(modelData)"
                  :src="$loadImg('/icon/delete.svg')"
                  class="btn-icon"
              />
            </template> -->
          </div>
          <div class="base-des">
            <div style="margin-bottom: 16px;">
              <span class="name">角色名称</span>
              <span class="des">{{ modelData.roleName }}</span>
            </div>
            <div style="display: flex;align-items: center;">
              <span class="name">角色描述</span>
              <el-tooltip :content="modelData.remarks">
                <span class="des1">{{ modelData.remarks }}</span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div class="base-bot" v-if="dialogVisibleTotal">
          <div class="base-bot-title">
            <el-tabs v-model="activeTab" @tab-click="handleTab">
              <el-tab-pane :label="'成员用户'+totalMemberText" name="0"/>
              <el-tab-pane label="PC菜单授权" name="1"/>
              <el-tab-pane label="小程序菜单授权" name="2"/>
            </el-tabs>
            <div class="right-btn-box" v-if="activeTab == '0'">
              <el-button type="info" class="button-img" @click="delRoleToast(0)">
                <svg-icon icon-class="delete" class-name="del-icon"></svg-icon>
                批量移除
              </el-button>
              <el-button type="primary" @click="addRoleMember" class="button-img">
                <img :src="$loadImg('/icon/adds.svg')" alt="新增"/>添加成员
              </el-button>
            </div>
          </div>
          <div class="base-bot-content">
            <template v-if="activeTab == '0'">
              <el-table
                  ref="multipleTable"
                  :data="tableData"
                  tooltip-effect="dark"
                  height="300px"
                  class="fixed-height"
                  style="width: 100%; margin-top: 10px"
                  @selection-change="handleSelectionChange"
              >
                <el-table-column type="selection" width="35"></el-table-column>
                <el-table-column label="用户账号" prop="username" min-width="140" show-overflow-tooltip>
                </el-table-column>
                <el-table-column prop="nickName" label="用户名" min-width="110" show-overflow-tooltip>
                </el-table-column>
                <el-table-column prop="phone" label="联系电话" min-width="150" show-overflow-tooltip>
                </el-table-column>
                <el-table-column prop="email" label="邮箱" min-min-width="180" show-overflow-tooltip>
                </el-table-column>
                <el-table-column width="120" label="操作">
                  <template slot-scope="scope">
                    <div class="operation-col">
                      <!-- <el-button
                          class="admin-del"
                          type="text"
                          @click="delRoleToast(1, scope.row)"
                      >移除
                      </el-button
                      > -->
                      <el-button class="operation" type="text" @click="delRoleToast(1, scope.row)">
                        <svg-icon icon-class="delete" class-name="delete-icon"></svg-icon>移除
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                  class="base-pagination"
                  background
                  @current-change="handleCurrentMemberChange"
                  :current-page="paginationDataMember.pageNo"
                  :page-size="paginationDataMember.pageSize"
                  :page-sizes="[10, 20, 50]"
                  :total="totalMember"
                  layout="total,sizes,prev, pager, next, jumper"
                  @size-change="handleSizeMemberChange"
              />
            </template>
            <div v-if="activeTab == '1'" class="menu-table-box">
              <p style="margin-bottom: 10px;">设置角色对应的功能操作、应用管理、后台管理权限</p>
              <pcMenu :tableDataMenu="tableDataMenu" :modelData="modelData" @refreshPcData="refreshPcData"></pcMenu>
              <div class="menu-btn" v-if="modelData.identityType!=200">
                <el-button type="info" @click="dialogVisibleTotal = false">取消</el-button>
                <el-button type="primary" @click="confirmMenu(0)">确定</el-button>
              </div>
              <!-- <div class="menu-tab-content">
                <el-table
                    border
                    ref="multipleTableMenu"
                    :data="tableDataMenu"
                    row-key="menuId"
                    height="300px"
                    class="fixed-height menu-table"
                    default-expand-all
                    :tree-props="{
                        children: 'children',
                        hasChildren: 'hasChildren',
                      }"
                    style="width: 100%; margin-top: 10px"
                >
                  <el-table-column
                      header-align="center"
                      align="center"
                      width="220px"
                      :show-overflow-tooltip="true"
                  >
                    <template slot="header" slot-scope="scope">
                      <div class="menu-title" :key="scope.row">
                        <el-checkbox
                            :disabled="modelData.identityType==200"
                            :indeterminate="isIndeterminate"
                            v-model="checkAll"
                            @change="handleCheckAllChange"
                        >菜单名称
                        </el-checkbox>
                      </div>
                    </template>
                    <template slot-scope="scope">
                      <div class="menu-item">
                        <el-checkbox :disabled="modelData.identityType==200" v-model="scope.row.isSelected" 
                          @change="handleCheckDetail(scope.row,$event)">{{ scope.row.label }}
                        </el-checkbox>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                      header-align="center"
                      align="center"
                      label="操作"
                  >
                    <template slot-scope="scope">
                      <div class="operation-col" v-if="scope.row.button.length > 0">
                        <el-checkbox
                            class="all-check"
                            :disabled="modelData.identityType==200&&!scope.row.isSelected"
                            :indeterminate="scope.row.indeterminate"
                            v-model="scope.row.status"
                            @change="handleButtonAllChange(scope.row.menuId,$event)"
                        >全选
                        </el-checkbox>
                        <el-checkbox-group v-model="scope.row.checkedList"
                                           @change="handleButtonAllChangeDetail(scope.row.menuId,$event)">
                          <el-checkbox
                              v-for="(item, index) in scope.row.button"
                              :label="item.menuId"
                              :key="item.menuId+index"
                              :disabled="!scope.row.isSelected&&modelData.identityType==200"
                              @change="handleChangeButton(scope.row.menuId,item.menuId,$event)"
                          >{{ item.label }}
                          </el-checkbox>
                        </el-checkbox-group>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
                <div class="menu-btn" v-if="modelData.identityType!=200">
                  <el-button type="info" @click="dialogVisibleTotal = false">取消</el-button>
                  <el-button type="primary" @click="confirmMenu(0)">确定</el-button>
                </div>
              </div> -->
            </div>
            <div v-if="activeTab == '2'" class="menu-table-box">
              <p style="margin-bottom: 10px;">设置角色对应的功能操作、应用管理、后台管理权限</p>
              <mpMenu :treeData="treeData" :modelData="modelData" @refreshMpData="refreshMpData"></mpMenu>
              <div class="menu-btn" v-if="modelData.identityType!=200">
                <el-button type="info" @click="dialogVisibleTotal = false">取消</el-button>
                <el-button type="primary" @click="confirmMenu(1)">确定</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- <template slot="footer">
          <el-button type="info" @click="dialogVisibleTotal = false">取消</el-button>
          <el-button type="primary" @click="confirmAdd(modelData)">确定</el-button>
        </template> -->
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import {Switch, Table, TableColumn, TabPane, Tabs, Tag, Tooltip, Dropdown, DropdownItem, DropdownMenu} from "element-ui"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import iwModal from "../../components/iw/iwModal.vue"
import http from "http"
import SvgIcon from "../../components/svg/svgIcon.vue"
import {filter, map} from "lodash"
import Vue from "vue"
import {mapGetters, mapMutations} from "vuex"
import iwAvatar from "components/iw/iwAvatar"
import mpMenu from "./components/mpMenu.vue"
import pcMenu from "./components/pcMenu.vue"

export default {
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    elTable: Table,
    elTableColumn: TableColumn,
    elTooltip: Tooltip,
    elSwitch: Switch,
    elTag: Tag,
    elTabs: Tabs,
    elTabPane: TabPane,
    // elDivider: Divider,
    iwAvatar,
    iwDrawer,
    iwModal,
    mpMenu,
    pcMenu,
    SvgIcon
  },
  data() {
    return {
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      modelData: {},
      delMemberData: [],
      paginationDataMember: {
        pageNo: 1,
        pageSize: 10
      },
      ableFlagList: [
        {
          label: "启用",
          value: "1"
        },
        {
          label: "禁用",
          value: "0"
        }
      ],
      roleFlagList: [
        {
          label: "系统默认",
          value: "1"
        },
        {
          label: "自定义",
          value: "0"
        }
      ],
      total: 0,
      totalMember: 0,
      roleIds: [],
      searchObj: {},
      dialogVisible: false,
      isIndeterminate: false,
      dialogVisibleTotal: false,
      dialogVisibleAddMember: false,
      dialog: false,
      namesele: "",
      ruleForm: {
        roleName: "", 
        pc: 1, 
        mp: 1, 
        remarks: "", 
        roleId: ""
      },
      tableList: [],
      activeTab: "0",
      tableData: [],
      tableDataMenuLength: 0,
      tableDataMenuFlatten: [],
      multipleSelection: [],
      activeName: "1",
      beginDate: "",
      endDate: "",
      modalType: 1,
      autList: [],
      checkedCities: [],
      sysPermissionRoleList: [],
      roleCodeMenu: "",
      roleList: [],
      memberName: "",
      listData: [],
      checkedMember: [],
      menuChecked: [],
      checkAll: false,
      projectId: Number,
      tableDataMenu: [], //pc菜单
      treeData: [], //小程序菜单
      mpcheckData: [],
      pccheckData: [],
      rules: {
        roleName: [
          {required: true, message: "请输入角色名称", trigger: "blur"}
        ],
        mp: [
          {required: true, message: "是否允许小程序登录", trigger: "change"}
        ],
        pc: [
          {required: true, message: "是否允许平台登录", trigger: "change"}
        ]
      }
    }
  },
  mounted() {
    this.sysRoleList()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    totalMemberText() {
      return this.totalMember > 0 ? "·" + this.totalMember : ""
    }
  },
  methods: {
    ...mapMutations("login", ["setAccountNameCn"]),
    handleCommand(command, row) {
      if (command === "edit") { 
        this.editOne(row)
      } else if (command === "dele") {
        this.deleRole(row)
      }
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.children) ? this.flatten(item.children) : []
        )
      }, [])
    },
    refreshMpData(val) {
      this.mpcheckData = val
    },
    refreshPcData(val) {
      this.pccheckData = val
    },
    confirmMenu(menuBelonging) {
      const ids = menuBelonging == 0 ? this.flatten(this.pccheckData) : this.flatten(this.mpcheckData)
      // const idButtons = map(filter(flattenDeep(map(filter(ids, "isSelected"), "button")), "isSelected"), "menuId")
      const idButtons = ids
        .filter(item => item.isSelected && Array.isArray(item.button))
        .flatMap(item => item.button.map(button => {
          if (button.isSelected) {
            return button.menuId
          }
        }))
      const idList = map(filter(ids, "isSelected"), "menuId")
      const totalList = [...idList, ...idButtons]
      let obj = {
        idList: totalList,
        roleId: this.modelData.roleId,
        menuBelonging
      }
      http(api.roleDistribute, obj).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.dialogVisibleTotal = false
        this.getAuthMenu(this.modelData.roleId)
        this.sysRoleList()
        this.getProjectMenu()
      })
    },
    getProjectMenu() {
      http(api.refreshMenu, {projectId: this.getStationCode})
        .then(res => {
          // 1. 获取当前的getAccountNameCn对象（从Vuex getter）
          const currentAccountData = this.getAccountNameCn

          // 2. 用新的roleMenuVoMap替换旧的，保持其他字段不变
          const updatedAccountData = {
            ...currentAccountData, // 复制原有其他字段
            roleMenuVoMap: res.roleMenuVoMap // 替换roleMenuVoMap
          }

          // 3. 通过Vuex mutation更新状态（关键步骤）
          this.setAccountNameCn(updatedAccountData)
        })
    },
    handleCheckAllChange(val) {
      this.isIndeterminate = false
      this.handleCheckMenu(this.tableDataMenu, val)
      let nowLength = filter(this.flatten(this.tableDataMenu), "isSelected").length
      // console.log(nowLength, this.tableDataMenuLength)
      this.checkAll = nowLength === this.tableDataMenuLength
      this.isIndeterminate = nowLength > 0 && nowLength < this.tableDataMenuLength
    },
    handleCheckMenu(list, val) {
      list.forEach((item) => {
        if (item.children) {
          this.handleCheckMenu(item.children, val)
        }
        Vue.set(item, "isSelected", val)
      })
    },
    handleCheckDetail(list, val) {
      this.handleLeftChange(list, val)
      let nowLength = filter(this.flatten(this.tableDataMenu), "isSelected").length
      // console.log(nowLength, this.tableDataMenuLength)
      this.checkAll = nowLength === this.tableDataMenuLength
      this.isIndeterminate = nowLength > 0 && nowLength < this.tableDataMenuLength
    },
    handleLeftChange(list, val) {
      if (list.children) {
        Vue.set(list, "isSelected", val)
        this.handleItemChange(list.children, val)
      }
      if (list.button && !val) {
        list.button.forEach(item => {
          item.isSelected = val
        })
        const checkedList = map(filter(list.button, "isSelected"), "menuId")
        if (checkedList.length == list.button.length) {
          Vue.set(list, "status", true)
        } else {
          Vue.set(list, "status", val)
        }
        Vue.set(list, "indeterminate", false)
        Vue.set(list, "checkedList", checkedList)
      }
      if (list.level != 1) {
        // 处理上级
        this.findParent(this.tableDataMenu, list.parentId)
      }
    },
    //设置子集
    handleItemChange(list, val) {
      list.forEach((item) => {
        Vue.set(item, "isSelected", val)
        if (item.children) {
          this.handleItemChange(item.children, val)
        }
      })
    },
    //设置父元素
    findParent(list, parentId) {
      list.forEach((k) => {
        this.handleList(k, parentId)
      })
    },
    // 设置这一整条线具体方法
    handleList(child, parentId) {
      let parentCheckedLength = 0
      let parentIndeterminateLength = 0
      if (child.menuId === parentId) {
        child.children.forEach((children) => {
          if (children.isSelected) {
            parentCheckedLength++
          }
        })
        child.isSelected = parentCheckedLength > 0
        const checkAll = child.children.length > 0 ? child.children.every(item => item.isSelected) : false
        Vue.set(child, "checkAll", checkAll)
        child.isIndeterminate = (parentIndeterminateLength > 0 || parentCheckedLength > 0) 
          && parentCheckedLength < child.children.length
        if (child.level !== 1) {
          this.findParent(this.tableDataMenu, child.parentId)
        }
      } else if (child.children.length > 0) {
        this.findParent(child.children, parentId)
      }
    },
    handleButtonAllChange(id, val) {
      this.handleButtonCheckedAllChange(this.tableDataMenu, val, id)
    },
    handleButtonCheckedAllChange(list, val, id) {
      list.forEach((item) => {
        if (item.children) {
          this.handleButtonCheckedAllChange(item.children, val, id)
        }
        if (item.menuId == id) {
          const checkedList = val ? map(item.button, "menuId") : []
          item.button.forEach(item => {
            Vue.set(item, "isSelected", val)
          })
          Vue.set(item, "checkedList", checkedList)
          Vue.set(item, "indeterminate", false)
        }
      })
    },
    handleButtonAllChangeDetail(id, val) {
      this.handleButtonCheckedChange(this.tableDataMenu, val, id)
    },
    handleButtonCheckedChange(list, val, id) {
      list.forEach((item) => {
        if (item.children) {
          this.handleButtonCheckedChange(item.children, val, id)
        }
        if (item.menuId == id) {
          let checkedCount = val.length
          let status = checkedCount === item.button.length
          let indeterminate = checkedCount > 0 && checkedCount < item.button.length
          Vue.set(item, "status", status)
          Vue.set(item, "indeterminate", indeterminate)
        }
      })
    },
    handleChangeButton(id, detailid, val) {
      console.log(id, detailid, val)
      this.handleChangeCheckedButton(this.tableDataMenu, val, id, detailid)
    },
    handleChangeCheckedButton(list, val, id, detailid) {
      list.forEach((item) => {
        if (item.children) {
          this.handleChangeCheckedButton(item.children, val, id, detailid)
        }
        if (item.menuId == id) {
          item.button.forEach(item => {
            if (item.menuId == detailid) {
              Vue.set(item, "isSelected", val)
            }
          })
        }
      })
    },
    handleChangeMenu(list, val) {
      list.forEach((item) => {
        if (item.children) {
          this.handleChangeMenu(item.children, val)
        }
        item.isSelected = val
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    handleTab(tab) {
      if (tab.index == "1") {
        this.getAuthMenu(this.modelData.roleId)
      } else if (tab.index == "0") {
        this.getMemberListByRoleId(this.modelData.roleId)
      }else if (tab.index == "2") {
        this.getMpRoleAuthMenu(this.modelData.roleId)
      }
    },
    //搜索
    search() {
      this.sysRoleList()
    },
    handleRoleNameChange() {
      console.log(this.roleIds)
      this.searchObj.isSystem = this.roleIds
      this.sysRoleList()
    },
    searchClick(val) {
      this.searchObj.roleFlag = val
      this.paginationData.pageNo = 1
      this.sysRoleList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.search()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.search()
    },
    handleCurrentMemberChange(e) {
      this.paginationDataMember.pageNo = e
      this.getMemberListByRoleId(this.modelData.roleId)
    },
    handleSizeMemberChange(e) {
      this.paginationDataMember.pageSize = e
      this.paginationDataMember.pageNo = 1
      this.getMemberListByRoleId(this.modelData.roleId)
    },
    handleCheckedListChange() {
    },
    searchMember() {
      this.getMemberListWithoutRole(this.modelData.roleId)
    },
    addRoleMember() {
      this.getMemberListWithoutRole(this.modelData.roleId)
      this.dialogVisibleAddMember = true
    },
    closeDialog(type) {
      if (type == 0) {
        this.dialogVisible = false
        this.ruleForm = {roleName: "", remarks: "", mp: 1, pc: 1, roleId: ""}
      }
      if (type == 1) {
        this.checkedMember = []
        this.memberName = ""
        this.dialogVisibleAddMember = false
      }
    },
    addRoleMemberSure() {
      if(this.checkedMember == ""){
        this.$message({
          type: "error",
          message: "请选择添加的成员"
        })
        return 
      }
      let obj = {
        projectId: this.getStationCode,
        roleId: this.modelData.roleId,
        userIds: this.checkedMember.join(",")
      }
      http(api.roleAddRoleMember, obj).then(() => {
        this.dialogVisibleAddMember = false
        this.multipleSelection = []
        this.checkedMember = []
        this.memberName = ""
        this.getMemberListByRoleId(this.modelData.roleId)
        this.sysRoleList()
      })
    },
    delRoleToast(type, item) {
      //type=0批量删除
      if (type == 0 && this.multipleSelection.length == 0) {
        return
      }
      this.$confirm("确定移除此用户？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      }).then(() => {
        const userIds = type == 0 ? map(this.multipleSelection, "userId").join(",") : item.userId
        const obj = {projectId: this.getStationCode, roleId: this.modelData.roleId, userIds}
        this.delRoleMember(obj)
      })
    },
    delRoleMember(obj) {
      http(api.roleRemoveRoleMember, obj).then(() => {
        this.getMemberListByRoleId(this.modelData.roleId)
        this.sysRoleList()
      })
    },
    addOne() {
      // this.roleCode = ''
      // this.ruleForm.roleName = ''
      this.dialogVisible = true
      this.modalType = 1
    },
    editOne(item) {
      this.ruleForm.roleName = item.roleName
      this.ruleForm.remarks = item.remarks
      this.ruleForm.roleId = item.roleId
      this.ruleForm.mp = item.mp
      this.ruleForm.pc = item.pc
      this.dialogVisible = true
      this.modalType = 2
    },
    showDialog(item, tab) {
      this.modelData = item
      if (tab == "0") {
        this.activeTab = tab
      }else {
        if(item.pc == 1){
          this.activeTab = "1"
        }else if(item.mp == 1){
          this.activeTab = "2"
        }else{
          this.activeTab = "1"
        }
      }
      this.dialogVisibleTotal = true
      if (this.activeTab == "0") {
        this.getMemberListByRoleId(item.roleId)
      } else if (this.activeTab == "1") {
        this.getAuthMenu(item.roleId)
      }else if (this.activeTab == "2") { 
        this.getMpRoleAuthMenu(item.roleId)
      }
    },
    getAuthMenu(id) {
      // this.tableDataMenu=menu;
      // return
      http(api.roleAuthMenu, {roleId: id}).then((res) => {
        this.handleButtonMenu(res, false)
        if (this.modelData.pc == 1) {
          this.tableDataMenu = res || []
        }else{
          this.tableDataMenu = []
        }
        this.tableDataMenuFlatten = this.flatten(this.tableDataMenu)
        this.tableDataMenuLength = this.tableDataMenuFlatten.length
        this.checkAll = this.tableDataMenuFlatten.every(item => item.isSelected)
      })
    },
    getMpRoleAuthMenu(roleId) {
      http(api.mproleAuthMenu, {roleId}).then((res) => {
        if (this.modelData.mp == 1) {
          this.treeData = res || []
        }else{
          this.treeData = []
        }
      })
    },
    handleButtonMenu(list, val) {
      list.forEach((item) => {
        if (item.children) {
          this.handleButtonMenu(item.children, val)
        }
        if (item.button.length > 0) {
          const checkedList = map(filter(item.button, "isSelected"), "menuId")
          if (checkedList.length == item.button.length) {
            Vue.set(item, "status", true)
          } else {
            Vue.set(item, "status", val)
          }
          Vue.set(item, "indeterminate", false)
          Vue.set(item, "checkedList", checkedList)
        }
      })
    },
    getMemberListByRoleId(id) {
      let obj = {
        projectId: this.getStationCode,
        roleId: id,
        ...this.paginationDataMember
      }
      http(api.memberListByRoleId, obj).then((res) => {
        this.tableData = res.records || []
        this.totalMember = res.total
      })
    },
    getMemberListWithoutRole(id) {
      let obj = {
        projectId: this.getStationCode,
        roleId: id,
        nickName: this.memberName
      }
      http(api.memberListWithoutRole, obj).then((res) => {
        this.listData = res || []
      })
    },
    //列表查询
    sysRoleList() {
      let obj = {
        projectId: this.getStationCode,
        ...this.searchObj,
        ...this.paginationData
      }
      http(api.sysRolePageList, obj).then((res) => {
        this.tableList = res.records || []
        this.total = res.total
      })
    },
    //弹窗确定
    addConfirm2(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.addConfirm()
        } else {
          return false
        }
      })
    },
    addConfirm() {
      if (this.modalType == 1) {
        this.sysRoleAdd()
      } else {
        this.sysRoleUpdate()
      }
    },
    //新增角色
    sysRoleAdd() {
      let obj = {
        projectId: this.getStationCode,
        ...this.ruleForm
      }
      http(api.sysRoleAdd, obj).then(() => {
        this.$message({
          type: "success",
          message: "新增成功"
        })
        this.dialogVisible = false
        this.search()
      })
    },
    //修改角色
    sysRoleUpdate() {
      http(api.sysRoleUpdate, {
        ...this.ruleForm,
        projectId: this.getStationCode
        // roleId: this.modelData.roleId
      }).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.dialogVisible = false
        this.dialogVisibleTotal = false
        this.search()
      })
    },
    deleRole(item) {
      const messge = "确定删除此角色：" + item.roleName + "？"
      this.$confirm(messge, "删除角色", {
        confirmButtonText: "确认",
        cancelButtonText: "取消"
      }).then(() => {
        let obj = {
          projectId: this.getStationCode,
          roleId: item.roleId
        }
        http(api.sysRoleRemove, obj).then(() => {
          this.dialogVisibleTotal = false
          this.search()
        })
      })
    },
    //停用
    delOne(item, falg) {
      let mess = ""
      if (falg) {
        mess = "启用"
      } else {
        mess = "禁用"
      }
      this.$confirm("确定 " + mess + " 此角色？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          let deleteFlag = !item.deleteFlag ? 1 : 0
          let obj = {deleteFlag, roleCode: item.roleCode}
          this.sysRoleChangeStatus(obj)
        })
        .catch(() => {
        })
    },
    sysRoleChangeStatus(item) {
      http(api.sysRoleChangeStatus, {roleId: item.roleId}).then((res) => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        this.modelData.roleFlag = res
        this.search()
      })
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.checkedBox {
  width: 40%;
  display: inline-block;
  margin-bottom: 10px;
}

.status-cell {
  display: flex;
  align-items: center;

  .status-text {
    margin-left: 4px;
  }
}

.operation {
  font-size: 16px;
  padding: 5px 0;
  color: var(--fontColorTitle) !important;
  .binding{
    width: 22px;
    height: 22px;
    margin-right: 5px;
    cursor: pointer;
    color: var(--fontColorTitle) !important;
  }
  .menu{
    width: 18px;
    height: 18px;
    margin-right: 5px;
    cursor: pointer;
    color: var(--fontColorTitle) !important;
  }
  .btn-icon {
    color: var(--fontColorTitle) !important;
    width: 17px;
    object-fit: contain;
    vertical-align: middle;
  }
}

.input-with-select {
  width: 312px;
  border-radius: 8px;
  border: 1px solid var(--border);
  height: 38px !important;
  line-height: 39px !important;

  /deep/ .el-input__inner {
    border: none !important;
    padding-right: 20px !important;
    line-height: 38px !important;
    height: 38px !important;

  }

  .sels {
    width: 130px !important;
  }

  /deep/ .el-input-group__prepend {
    border: none !important;
    background: var(--background1stLvContainer);

    .el-select::after {
      content: "";
      width: 1px;
      height: 24px;
      background: var(--border);
      position: absolute;
      right: 0;
      top: 8px;
    }
  }

  /deep/ .el-select {
    background: var(--background1stLvContainer) !important;
    position: relative;
    border-radius: 8px 0 0 8px;
  }
}

/deep/ .demo-drawer.iw-drawer {
  &-footer {
    display: none;
  }

  &__header {
    display: none;
  }
}

/deep/ .el-drawer__header {
  display: none;
}

.role-drawer-content {
  // flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;

  .title {
    // display: flex;
    // width: 100%;
    // justify-content: space-between;
    // align-items: center;
    font-size: 18px;
    font-weight: 600;
    line-height: 18px;
    color: var(--fontColorTitle);
    // padding: 24px;
    padding-bottom: 19px;
    margin: 0;
    margin-bottom: 24px;
    border-bottom: 1px solid var(--border);
  }

  .base {
    padding-bottom: 24px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 22px;
   
    .line{
      width: 4px;
      height: 20px;
      background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
      border-radius: 2px;
      margin-right: 8px;
    }

    &-title {
      display: flex;
      align-items: center;
      color: var(--fontColorTitle);
      font-size: 16px;
      margin-bottom: 18px;

      .text {
        margin-right: 5px;
        font-weight: 500;
      }

      img {
        cursor: pointer;
        width: 16px;
      }
    }
    
    &-des {
      font-size: 14px;
      color: var(--fontColorSecondary);

      .name {
        margin-right: 24px;
      }

      .des {
        margin-right: 54px;
        color: var(--fontColorTitle);
      }
    }
  }

  .base-bot {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;

    .base-bot-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .base-bot-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      position: relative;
      overflow: hidden;

      .right-btn-box {
        display: flex;
        align-items: center;
        position: absolute;
        right: 10px;
        top: 10px;
      }
    }
  }

  .base-pagination {
    margin-top: 16px;
  }
}

.admin-del {
  color: #d92b38;
}

.button-img {
  img {
    vertical-align: middle;
    margin-top: -2px;
    margin-right: 5px;
  }
}

.del-icon {
  width: 12px;
  height: 12px;
  margin-right: 6px;
  color: var(--fontColorTitle);
}
.delete-icon{
  width: 16px;
  height: 16px;
  color: var(--fontColorTitle);
  margin-right: 5px;
}
.member {
  &-list {
    border: 1px solid var(--border);
    margin-top: 10px;
    height: 34rem;
    overflow-y: scroll;

    &-item {
      display: flex;
      align-items: center;
      font-size: 14px;
      color: var(--fontColorTitle);

      img {
        width: 24px;
        height: 24px;
        margin-right: 8px;
      }
    }

    .el-checkbox {
      margin-right: 0px;

      &__input {
        width: 10%;
      }

      &.is-bordered {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-direction: row-reverse;
      }

      &-group {
        font-size: 0;
        display: flex;
        flex-direction: column;
        padding-top: 14px;

        .el-checkbox.is-bordered {
          border: none;
          padding: 24px 14px;

          & + .el-checkbox.is-bordered {
            margin-left: 0px;
          }
        }
      }
    }
  }
}

.menu-table-box {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.menu-tab-content {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.menu-table {
  background: var(--background1stLvContainer);
  flex: 1;

  .menu-item {
    display: flex;

    span {
      margin-left: 10px;
    }
  }

  .menu-title {
    /deep/ .el-checkbox__label {

      color: var(--fontColorTitle) !important;
      font-weight: bold !important;
      font-size: 14px;
    }

    /deep/ .el-checkbox__input.is-checked .el-checkbox__inner::after {
      border-color: var(--themeColor);
    }
  }

  /deep/ .cell {
    display: flex;
    align-items: center;
  }
}

.menu-btn {
  width: 100%;
  display: flex;
  justify-content: right;
  margin-top: 16px;
  flex-shrink: 0;
}

.el-input__inner, .el-textarea__inner {
  color: var(--fontColorSecondary);
}

/deep/ .el-textarea__inner, .el-input__inner {
  width: 100%;

  &:hover {
    border: 1px solid var(--themeColor) !important;
  }

  &::-webkit-input-placeholder {
    /* WebKit browsers 适配谷歌 */
    color: var(--fontColorDisabled);
  }

  &:-moz-placeholder {
    /* Mozilla Firefox 4 to 18 适配火狐 */
    color: var(--fontColorDisabled);
  }

  &::-moz-placeholder {
    /* Mozilla Firefox 19+ 适配火狐 */
    color: var(--fontColorDisabled);
  }

  &:-ms-input-placeholder {
    /* Internet Explorer 10+  适配ie*/
    color: var(--fontColorDisabled);
  }
}

.el-tag--light {
  background: var(--themeColorAlpha10Per) !important;
  color: var(--themeColor) !important;
  border-color: var(--decideButton) !important;
  border-radius: 16px;
}

.el-tag--warning {
  background: var(--warnAlpha10Per) !important;
  color: var(--warn) !important;
  border-color: var(--warnAlpha10Per) !important;
  border-radius: 16px;
}

.el-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  margin-right: 10px;
}

.operation-col {
  display: flex;
  align-items: center;

  .el-checkbox {
    margin-right: 20px;
  }
}

/deep/ .el-textarea {
  width: 200px;

  ::placeholder {
    color: var(--fontColorDisabled);
  }

  &:hover {
    border-color: var(--themeColor) !important;
  }
}

.menu-tab-content /deep/ .el-table__row:not([class*='el-table__row--level-']) {
  td:first-child {
    padding-left: 24px !important;
  }
}

.menu-tab-content /deep/ .el-table__placeholder {
  margin-left: 3px !important;
}

.el-tag--light {
  color: var(--decideButton) !important;
  background-color: var(--decideButtonAlpha10Per) !important;
}

.el-tag--warning {
  background: rgba(242, 162, 48, 0.1) !important;
  color: #F2A230 !important;
}

.edit-form {
  // display: flex;
  // flex-direction: column;

  .el-form-item {
    // display: flex;
    line-height: normal;

    &__content {
      flex: 1;
    }
  }
  ::v-deep .el-form-item__label {
    line-height: normal;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: var(--fontColorTitle);
  }

  .inputs {
    width: 100%;
  }
}
.btn-icon {
    color: var(--fontColorTitle) !important;
    width: 17px;
    height: 17px;
    object-fit: contain;
    vertical-align: middle;
  }
::v-deep .el-form-item {
  margin-right: 16px !important;
}
::v-deep .el-button {
  border-radius: 8px;
}
::v-deep .status_select.el-select {
   width: 240px !important;
}
::v-deep .firstTable .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
.des1{
  vertical-align: middle;
  display: inline-block;
  width: 700px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-size: 14px;
  color: var(--fontColorTitle);
}
.more-icon{
  width: 16px;
  height: 16px;
  cursor: pointer;
  vertical-align: middle;
  margin-left: 10px;
}
::v-deep .el-drawer .iw-drawer-body {
  padding: 24px 24px 0 24px;
}
.no-data{
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
</style>

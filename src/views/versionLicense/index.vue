<template>
  <div class="versionLicense_container">
    <h1>版本与许可证</h1>
    <div class="line"></div>
    <div class="content">
      <div class="content_top">
        <div class="title">
          <span class="subtitle">FXC电安先锋</span>
          <p class="tag">标准版</p>
          <p class="infinite">无限用户<span class="actives">（1已使用）</span></p>
          <p class="line"></p>
          <p class="infinite">无限设备<span class="actives">（1已接入）</span></p>
        </div>
        <div class="content_top_items">
          <div class="item_box">
            <div class="items_left">许可证有效期<i class="el-icon-warning-outline"></i></div>
            <div class="items_right">2024/三月/04(剩余19天)</div>
          </div>
          <div class="item_box">
            <div class="items_left">License</div>
            <div class="items_right">
              <el-tooltip content="ADFDFADADAFAFDADAFSAADFDFADADAFAFDADAFSA" placement="top">
                <span class="licese_code">ADFDFADADAFAFDADAFSAADFDFADADAFAFDADAFSAADFDFADADAFAAFS</span>
              </el-tooltip>
              <div style="height: 16px" @click="copyText">
                <svg-icon icon-class="workOpinion" class-name="icon"></svg-icon>
              </div>
              <div style="height: 16px" @click="deleteText">
                <svg-icon icon-class="delete" class-name="icon"></svg-icon>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="line"></div>
      <div class="content_bottom">
        <div class="title">许可证授权功能(14)</div>
        <div class="content_table">
          <div class="subtitle">
            <p class="infinite">消息通知：<span class="actives">已开通</span></p>
            <p class="infinite">语音服务：<span class="actives">已开通</span></p>
          </div>
          <div class="table_content scrollWarrp">
            <div class="table_title">
              <p style="margin: 16px 320px 16px 16px;">应用名称</p>
              <p class="table_title_right">状态</p>
            </div>
            <div class="table_body" v-for="item in dataAerr" :key="item.serviceMenuId">
              <div v-for="item1 in item?.children" :key="item1.serviceMenuId">
                <div class="firstMenu">{{ item1.serviceMenuName }}</div>
                <div style="padding: 12px 24px 12px 24px;" v-for="item2 in item1?.children" :key="item2.serviceMenuId">
                  <div class="secondMenu">{{ item2.serviceMenuName }}</div>
                  <div class="thirdMenu" v-for="item3 in item2?.children" :key="item3.serviceMenuId">
                    <p style="margin-right: 294px;">
                      <i class="el-icon-warning-outline"></i>
                      {{ item3.serviceMenuName }}
                    </p>
                    <p>{{ item3.isOpenUp ? '已授权' : '未授权' }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <IwModal :visible="dialogVisible" :title="'License'" width="640px" @close="handleClose"
      :close-on-click-modal="false">
      <editLicense ref="editLicense" @onCancel="handleClose" @onSubmit="handleConfirm"></editLicense>
    </IwModal>
  </div>
</template>

<script>
import {Tooltip} from "element-ui"
import editLicense from "./components/editLicense"
import IwModal from "components/iw/iwModal"
export default {
  name: "versionLicense",
  components: {
    editLicense,
    IwModal,
    elTooltip: Tooltip
  },
  data() {
    return {
      formData: {
        resource: "1"
      },
      liceseCode: "ADFDFADADAFAFDADAFSAADFDFADADAFAFDADAFSAADFDFADADAFAAFS",
      dialogVisible: false,
      dataAerr: [
        {
          "serviceMenuId": "452820561023045",
          "serviceMenuName": "配电系统监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": [
            {
              "serviceMenuId": "10099",
              "serviceMenuName": "配电管理",
              "serviceId": "452820561023045",
              "type": "2",
              "isOpenUp": false,
              "parentId": "-2135961531",
              "children": [
                {
                  "serviceMenuId": "10100",
                  "serviceMenuName": "配电监测",
                  "serviceId": "452820561023045",
                  "type": "2",
                  "isOpenUp": false,
                  "parentId": "10099",
                  "children": [
                    {
                      "serviceMenuId": "10101",
                      "serviceMenuName": "配电结构",
                      "serviceId": "452820561023045",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    },
                    {
                      "serviceMenuId": "10102",
                      "serviceMenuName": "电力监测",
                      "serviceId": "452820561023045",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    },
                    {
                      "serviceMenuId": "10103",
                      "serviceMenuName": "设备控制",
                      "serviceId": "452820561023045",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    },
                    {
                      "serviceMenuId": "10105",
                      "serviceMenuName": "环境监测",
                      "serviceId": "452820561023045",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    },
                    {
                      "serviceMenuId": "10106",
                      "serviceMenuName": "有序用电",
                      "serviceId": "452820561023045",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "serviceMenuId": "452820602196037",
          "serviceMenuName": "电能质量服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": [
            {
              "serviceMenuId": "10099",
              "serviceMenuName": "配电管理",
              "serviceId": "452820602196037",
              "type": "2",
              "isOpenUp": false,
              "parentId": "-2094788539",
              "children": [
                {
                  "serviceMenuId": "10100",
                  "serviceMenuName": "配电监测",
                  "serviceId": "452820602196037",
                  "type": "2",
                  "isOpenUp": false,
                  "parentId": "10099",
                  "children": [
                    {
                      "serviceMenuId": "10104",
                      "serviceMenuName": "电能质量",
                      "serviceId": "452820602196037",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10100",
                      "children": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "serviceMenuId": "452820641333317",
          "serviceMenuName": "智慧照明监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452820697997381",
          "serviceMenuName": "智慧空调监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452821737701445",
          "serviceMenuName": "光伏系统监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452821767135301",
          "serviceMenuName": "储能系统监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452821783134277",
          "serviceMenuName": "充电桩服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452822146453573",
          "serviceMenuName": "碳资产管理服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452822178443333",
          "serviceMenuName": "运维服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452822204215365",
          "serviceMenuName": "历史数据服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "452823583731783",
          "serviceMenuName": "风电系统监控服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1740296080122753025",
          "serviceMenuName": "驾驶舱服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": [
            {
              "serviceMenuId": "10080",
              "serviceMenuName": "驾驶舱",
              "serviceId": "1740296080122753025",
              "type": "2",
              "isOpenUp": false,
              "parentId": "2075701249",
              "children": [
                {
                  "serviceMenuId": "10081",
                  "serviceMenuName": "驾驶舱",
                  "serviceId": "1740296080122753025",
                  "type": "2",
                  "isOpenUp": false,
                  "parentId": "10080",
                  "children": [
                    {
                      "serviceMenuId": "10082",
                      "serviceMenuName": "智慧能源",
                      "serviceId": "1740296080122753025",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10081",
                      "children": []
                    },
                    {
                      "serviceMenuId": "10083",
                      "serviceMenuName": "智能配电",
                      "serviceId": "1740296080122753025",
                      "type": "2",
                      "isOpenUp": false,
                      "parentId": "10081",
                      "children": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "serviceMenuId": "1740640377021501442",
          "serviceMenuName": "用电管理服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1743189197094952961",
          "serviceMenuName": "基础功能服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1744171120818311169",
          "serviceMenuName": "专家智能决策服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1744984209823174657",
          "serviceMenuName": "能源管理服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1744984326177361922",
          "serviceMenuName": "报告报表服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1744984682760310785",
          "serviceMenuName": "发电管理服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1745604454274740225",
          "serviceMenuName": "卡片专用服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1745607662102716418",
          "serviceMenuName": "测试服务包",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1745630422492377089",
          "serviceMenuName": "服务包B",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1745630926266036226",
          "serviceMenuName": "测试C",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1745704825590386690",
          "serviceMenuName": "服务包N",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        },
        {
          "serviceMenuId": "1747853093408665602",
          "serviceMenuName": "服务包测试数据",
          "serviceId": null,
          "type": "1",
          "isOpenUp": false,
          "parentId": null,
          "children": null
        }
      ]
    }
  },
  methods: {
    copyText() {
      this.dialogVisible = true
    },
    handleClose() {
      this.$refs.editLicense.resetForm()
      this.dialogVisible = false
    },
    handleConfirm() {
      this.$refs.editLicense.resetForm()
      this.dialogVisible = false
    },
    warningConfirm(message) {
      return this.$confirm(message, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
    },
    deleteText() {
      this.warningConfirm("确定删除此License？").then(() =>
        this.$message({
          type: "success",
          message: "删除成功"
        })
        // http(api.deleteOperateGroup, {
        //   groupId: item.groupId
        // }).then(() => {
        //   this.$message({
        //     type: "success",
        //     message: "删除成功"
        //   })
        //   this.getOperateGroupList()
        // })
      )
    }
  }
}
</script>

<style lang="less" scoped>
.versionLicense_container {
  width: 98%;
  background: var(--background1stLvContainer);
  margin: 20px auto;

  h1 {
    padding: 24px;
    font-weight: 400;
    font-size: 24px;
    color: var(--fontColorTitle)
  }

  .line {
    width: 100%;
    height: 1px;
    background: var(--border);
  }

  .content {
    padding: 32px 24px 14px 24px;

    .content_top {
      .title {
        display: flex;
        align-items: center;
        margin-bottom: 25px;

        .subtitle {
          font-family: PingFangSC, PingFang SC;
          font-weight: 600;
          font-size: 16px;
          color: var(--fontColorTitle);
        }

        .tag {
          width: 58px;
          height: 20px;
          background: var(--themeColorAlpha10Per);
          border-radius: 2px;
          border: 1px solid var(--themeColorAlpha20Per);
          color: var(--themeColor);
          text-align: center;
          line-height: 20px;
          margin: 0 16px 0 4px;
        }

        .line {
          width: 1px;
          height: 14px;
          background: var(--border);
          margin: 0 8px;
        }

        .infinite {
          font-weight: 400;
          font-size: 14px;
          color: var(--fontColorRegular);

          .actives {
            color: var(--themeColor);
          }
        }
      }

      .content_top_items {
        .item_box {
          display: flex;
          align-items: center;
          margin: 0 0 25px 24px;

          .items_left {
            font-family: PingFangSC, PingFang SC;
            font-weight: 600;
            font-size: 14px;
            color: var(--fontColorTitle);
            margin-right: 328px;
            width: 110px;

            .el-icon-warning-outline {
              margin-left: 4px;
            }
          }

          .items_right {
            display: flex;
            align-items: center;

            .icon {
              cursor: pointer;
              margin-left: 10px;
              width: 16px;
              height: 16px;
            }

            .licese_code {
              display: inline-block;
              width: 200px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
        }
      }
    }

    .content_bottom {
      .title {
        margin: 32px 0 16px 0;
        font-family: PingFangSC, PingFang SC;
        font-weight: 600;
        font-size: 16px;
        color: var(--fontColorTitle);
      }

      .content_table {
        margin: 0 0 16px 24px;

        .subtitle {
          display: flex;
          align-items: center;
          margin-bottom: 16px;

          .infinite {
            font-weight: 400;
            font-size: 14px;
            color: var(--fontColorRegular);
            margin-right: 33px;

            .actives {
              color: var(--themeColor);
            }
          }
        }

        .table_content {
          width: 100%;
          height: 435px;
          border: 1px solid var(--border);
          overflow: scroll;

          .table_title {
            display: flex;
            align-items: center;
            font-weight: 600;
            height: 48px;
            font-size: 14px;
            color: var(--fontColorTitle);
          }

          .table_body {
            .firstMenu {
              padding-left: 24px;
              height: 32px;
              line-height: 32px;
              background: var(--background2ndLvContainer);
              border-top: 1px solid var(--border);
              border-bottom: 1px solid var(--border);
            }

            .secondMenu {
              margin-bottom: 16px;
              font-weight: 400;
              font-size: 14px;
              color: #829199;
            }

            .thirdMenu {
              margin-bottom: 14px;
              display: flex;
              align-items: center;
              font-weight: 400;
              font-size: 14px;
              color: var(--fontColorTitle);
            }
          }
        }
      }
    }
  }

  ::v-deep .el-input__inner {
    border: none !important;
    padding: 0 !important;
  }
}

.term {
  width: 100%;
  height: 88px;
  background: rgba(242, 162, 48, 0.06);
  border-radius: 4px;
  border: 1px solid rgba(242, 162, 48, 0.1);
  text-align: center;
  line-height: 25px;
  margin-top: 20px;

  .term_text1 {
    margin-top: 15px;
    font-size: 16px;
    color: var(--fontColorTitle);

    span {
      font-size: 32px;
      color: #F2A230;
    }
  }

  .term_text2 {
    font-size: 14px;
    color: var(--fontColorRegular)
  }
}

.el-form-item {
  margin-bottom: 0;
}

.customLabel:before {
  content: '*';
  color: #F56C6C;
  margin-right: 4px;
}
</style>

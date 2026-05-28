<template>
  <div class="cabinetList">
    <div class="tab_title">
      <el-tabs v-model="activeName">
        <el-tab-pane label="全部" name="first"></el-tab-pane>
        <el-tab-pane label="隔离开关(2)" name="second"></el-tab-pane>
        <el-tab-pane label="电流互感器(2)" name="third"></el-tab-pane>
        <el-tab-pane label="避雷器(2)" name="fourth"></el-tab-pane>
      </el-tabs>
      <div class="tab_right">
        <el-button size="mini">
          <svg-icon icon-class="bot_tab5" class-name="btn_icon"></svg-icon>
        </el-button>
        <el-button size="mini">
          <svg-icon icon-class="bot_tab1" class-name="btn_icon"></svg-icon>
        </el-button>
        <el-button size="mini">
          <svg-icon icon-class="bot_tab2" class-name="btn_icon"></svg-icon>
        </el-button>
        <el-button size="mini">
          <svg-icon icon-class="bot_tab4" class-name="btn_icon"></svg-icon>
        </el-button>
        <el-button size="mini">
          <svg-icon icon-class="bot_tab3" class-name="btn_icon"></svg-icon>
        </el-button>
      </div>
    </div>
    <div class="cabinetList_box scrollWarrp">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="cabinetList_box_item" @click="cebintDetailshow = true">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="wifi-line" class-name="open-icon"></svg-icon>
                  <span>在线</span>
                </p>
                <p><svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon></p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <div class="item_content_left">
                <img :src="$loadImg('/center/project-leader-avatar.png')" class="equipmentImg"/>
                <div class="water">
                  <cabinetWaterSphere></cabinetWaterSphere>
                </div>
              </div>
              <div class="item_content_right">
                <p class="item_content_right_title">231.31kW·h</p>
                <cabinetPie :titlePadding="[18, 4]" :titleNumSize="16" :titleUnitSize="12"></cabinetPie>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="wifi-online" class-name="open-icon"></svg-icon>
                  <span>离线</span>
                </p>
                <p><svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon></p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <cabinetCarousel :isShowBottom="true"></cabinetCarousel>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <cabinetCarousel></cabinetCarousel>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机3</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <div class="item_content_left">
              </div>
              <div class="item_content_right">
                <p class="opening_btn">
                  <svg-icon icon-class="cabinet_switch" class-name="icons"></svg-icon>
                  接地刀分闸
                </p>
                <el-radio-group v-model="radio">
                  <el-radio :label="3">过载</el-radio>
                  <el-radio :label="6">漏电闭锁</el-radio>
                </el-radio-group>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <div class="item_content_left">
                <!-- <img :src="$loadImg('/center/project-leader-avatar.png')" class="equipmentImg"/> -->
                <div class="water">
                  <cabinetWaterSphere></cabinetWaterSphere>
                </div>
              </div>
              <div class="item_content_right">
                <p class="item_content_right_title">231.31kW·h</p>
                <cabinetPie :titlePadding="[18, 4]" :titleNumSize="16" :titleUnitSize="12"></cabinetPie>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <cabinetCarousel></cabinetCarousel>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机1</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <div class="item_content_left">
              </div>
              <div class="item_content_right">
                <p class="opening_btn">
                  <svg-icon icon-class="cabinet_switch" class-name="icons"></svg-icon>
                  接地刀分闸
                </p>
                <el-radio-group v-model="radio">
                  <el-radio :label="3">过载</el-radio>
                  <el-radio :label="6">漏电闭锁</el-radio>
                </el-radio-group>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <div class="item_content_left">
                <!-- <img :src="$loadImg('/center/project-leader-avatar.png')" class="equipmentImg"/> -->
                <div class="water">
                  <cabinetWaterSphere></cabinetWaterSphere>
                </div>
              </div>
              <div class="item_content_right">
                <p class="item_content_right_title">231.31kW·h</p>
                <cabinetPie :titlePadding="[18, 4]" :titleNumSize="16" :titleUnitSize="12"></cabinetPie>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="cabinetList_box_item">
            <div class="item_title">
              <p class="title_left">1#风机</p>
              <div class="title_right">
                <p>
                  <svg-icon icon-class="on-off-green" class-name="open-icon"></svg-icon>
                  <span>分闸</span>
                </p>
                <p>
                  <svg-icon icon-class="cabinet_menu" class-name="open-icon"></svg-icon>
                </p>
              </div>
            </div>
            <div class="line"></div>
            <div class="item_content">
              <cabinetCarousel></cabinetCarousel>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <cabinetDetail :visible.sync="cebintDetailshow" size="50%"></cabinetDetail>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import {Tabs, TabPane} from "element-ui"
import cabinetPie from "./cabinetPie.vue"
import cabinetWaterSphere from "./cabinetWaterSphere.vue"
import cabinetCarousel from "./cabinetCarousel.vue"
import cabinetDetail from "./cabinetDetail.vue"
export default {
  name: "cabinetList",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    cabinetPie,
    cabinetWaterSphere,
    cabinetCarousel,
    cabinetDetail
  },
  data() {
    return {
      activeName: "second",
      cebintDetailshow: false
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getcollapse"])
  },
  mounted() {
    this.drawChart()
  },
  props: {
  },
  watch: {
  },
  methods: {
  }
}
</script>

<style lang="less" scoped>
.cabinetList {
  .tab_title {
    display: flex;
    justify-content: space-between;

    .tab_right {
      .el-button {
        width: 32px;
        height: 32px;
      }

      .btn_icon {
        width: 16px;
        height: 16px;
      }
    }
  }

  .cabinetList_box {
    height: 400px;
    // display: flex;
    // flex-wrap: wrap;
    // justify-content: space-between;
    overflow-y: scroll;

    .cabinetList_box_item {
      width: 100%;
      height: 174px;
      border-radius: 4px;
      border: 1px solid var(--border);
      padding: 16px;
      margin-bottom: 20px;
      cursor: pointer;

      .item_title {
        display: flex;
        justify-content: space-between;

        .title_left {
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 16px;
          color: var(--fontColorTitle);
        }

        .title_right {
          display: flex;
          align-items: center;

          p {
            display: flex;
            align-items: center;
            margin-left: 8px;

            .open-icon {
              width: 16px;
              height: 16px;
              margin-right: 4px;
            }

          }

          .open-icon {
            width: 16px;
            height: 16px;
          }
        }
      }

      .line {
        width: 100%;
        height: 1px;
        background: var(--border);
        margin: 10px 0;
      }

      .item_content {
        height: calc(100% - 35px);
        display: flex;
        justify-content: space-between;

        .item_content_left {
          position: relative;
          width: 104px;
          height: 104px;
          border: 1px solid;
          border-radius: 3px;

          .equipmentImg {
            width: 100%;
            height: 100%;
          }

          .water {
            width: 100px;
            height: 100px;
            position: absolute;
            top: 30px;
          }
        }

        .item_content_right {
          width: calc(100% - 104px);
          display: flex;
          flex-direction: column;
          align-items: center;

          .item_content_right_title {
            font-family: D-DINExp, D-DINExp;
            font-weight: bold;
            font-size: 16px;
            color: var(--fontColorTitle);
          }

          .opening_btn {
            width: 148px;
            height: 30px;
            background: linear-gradient(135deg, #00D8C3 0%, #30F291 100%);
            border-radius: 36px;
            margin: 10px 0;
            text-align: center;
            line-height: 30px;
            color: #fff;

            .icons {
              width: 36px;
              height: 14px;
              margin-right: 4px;
            }
          }
        }
      }
    }
  }
}

::v-deep .el-row {
  margin: 0 !important;
}

.el-button:not(.operation) {
  &+.el-button {
    margin-left: 8px !important;
  }
}
</style>

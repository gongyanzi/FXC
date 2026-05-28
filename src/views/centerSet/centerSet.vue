<template>
  <div class="modulebox2" @click="handleClickOuter">
    <TopHeader :getAccountNameCn="getAccountNameCn" class="top" falg="no"/>
    <div class="modulebox">
      <div class="left">
        <iw-input-with-select v-model="filterObj" select-placeholder="类型" input-placeholder="请输入搜索内容"
                              :max-length="30" :options="busType" clearable size="small"
                              popper-class="center-dropdown"/>
        <el-collapse class="scrollCenter" v-model="activeNames">
          <template v-if="leftArr?.length">
            <el-collapse-item :name="i" :key="i" v-for="(itemVaule, i) in leftArr">
              <template slot="title">
                <div class="title">
                  <svg-icon :icon-class="getBusTypeKey(itemVaule?.name)" class-name="group-icon"/>
                  {{ itemVaule.name || "--" }}
                </div>
              </template>

              <template v-if="itemVaule?.visibleCards?.length">
                <div class="postCover" v-for="(item, index) in itemVaule.visibleCards" :key="index">
                  <div
                      class="left-img-wrapper"
                      draggable="true"
                      @click.stop="dragstart2($event, item, index)"
                      @dragend="dragend($event, index)"
                      @dragstart="dragstart($event, item, index)"
                      @touchend="dragend($event, index)"
                      @touchmove="dragstart($event, item, index)"
                      @touchstart="dragstart($event, item, index)"
                  >
                    <img class="list" :src="httpIP +item.cardPic" draggable="false"/>
                  </div>
                  <div v-if="item.isGrey" class="cover locked">
                    <img :src="$loadImg('/center/lock-fill.svg')"/>
                    <span class="text">未开通</span>
                  </div>
                </div>
              </template>
              <span v-else class="nodata">暂无数据</span>
            </el-collapse-item>
          </template>
          <span v-else class="nodata">暂无数据</span>

        </el-collapse>
      </div>

      <div class="right">

        <div class="drop-container">
          <template v-for="(col, colI) in dropItemCols">
            <div :key="colI" class="flex">
              <div class="drop-field"
                   v-for="(filedItem, rowI) in col"
                   :key="rowI"
                   :draggable="!!dropItems[filedItem.id - 1]"
                   @click.stop="clickDropImg(filedItem.id, filedItem.locationType)"
                   @drop="dropImg(filedItem.id, filedItem.locationType)"
                   @dragstart="dragstartImg(filedItem.id)"
                   @touchmove="dragstartImg(filedItem.id)"
                   @touchstart="dragstartImg(filedItem.id)"
                   @click.prevent
                   :class="{droppale: isDroppable(filedItem.id, filedItem.locationType)}"
                   @dragover.prevent>
                <div class="item">
                  <template v-if="dropItems[filedItem.id - 1]">
                    <img :src="httpIP + dropItems[filedItem.id- 1].cardPic" class="list" draggable="false"/>
                    <img :src="$loadImg('/icon/center-field-close.png')" class="field-close"
                         @click="delImg(filedItem.id)" draggable="false"/>
                  </template>
                  <img class="bg" v-else :src="getFiledBg(filedItem.locationType)" draggable="false"/>
                </div>
              </div>
            </div>
          </template>

        </div>

        <div class="btn-wrapper">
          <el-button class="langbutton buntton" @click="cancel">返 回</el-button>
          <el-button class="langbutton buntton" @click="okcrim">确 认</el-button>
        </div>
      </div>
    </div>

    <el-dialog :show-close="false"
               :visible.sync="dialogFormVisible2"
               class="dialogSheng"
               width="400px">
      <div slot="title" class="dialog-head">
        <img :src="$loadImg('/new/modaltop2.png')" class="tool-tip-icon"/> 提示
      </div>
      <div class="radioBox">确定是否更换主界面布局？</div>
      <div slot="footer" class="dialog-footer">
        <el-button class="langbutton" @click="dialogFormVisible2 = false">否</el-button>
        <el-button class="langbutton" type="primary" @click="goEdit">是</el-button>
      </div>
    </el-dialog>

    <el-dialog :show-close="false"
               :visible.sync="dialogFormVisible3"
               class="dialogSheng"
               width="400px">
      <div slot="title" class="dialog-head">
        <img :src="$loadImg('/new/modaltop2.png')" class="tool-tip-icon"/> 提示
      </div>
      <div class="radioBox">保存成功</div>
      <div slot="footer" class="dialog-footer">
        <el-button class="langbutton" type="primary" @click="confirmSuccess">确认</el-button>
      </div>
    </el-dialog>

  </div>
</template>
<script>
import TopHeader from "../center/common/top"
import {Collapse, CollapseItem, Dialog} from "element-ui"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {find, keys, map} from "lodash"
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"

export default {
  data() {
    return {
      dialogFormVisible2: false,
      dialogFormVisible3: false,
      //定义要被拖拽对象的数组
      leftArr: [],
      index: "",
      record: "",
      fieldWidth: 0,
      dropItems: new Array(8).fill(""),
      cacheItems: [],
      rightdrop: {},
      rightposition: null,
      httpIP: this.$imageUrls,
      busType: [],
      activeNames: [0],
      filterObj: {input: "", select: ""},
      dropItemCols: [
        [{id: 1, locationType: 1}, {id: 3, locationType: 1}, {id: 5, locationType: 1}],
        [{id: 7, locationType: 3}, {id: 8, locationType: 2}],
        [{id: 2, locationType: 1}, {id: 4, locationType: 1}, {id: 6, locationType: 1}]
      ]
    }
  },
  components: {
    TopHeader,
    elDialog: Dialog,
    elCollapse: Collapse,
    elCollapseItem: CollapseItem,
    IwInputWithSelect
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getCustomizeTopList"])
  },
  mounted() {
    this.initDropItems()
    this.getBusType()
    this.initImgArr()
    const field = document.getElementsByClassName("drop-field")[0]
    this.fieldWidth = Math.ceil(field.clientHeight * 706 / 498)
  },
  methods: {
    ...mapMutations("login", ["setCustomizeTopList"]),
    handleClickOuter() {
      this.record = ""
    },
    getFiledBg(locationType) {
      return this.$loadImg(`/new/moduleBg-${locationType}.png`)
    },
    getBusTypeKey(name) {
      return find(this.busType, ["label", name])?.value
    },
    initDropItems() {
      if (this.getCustomizeTopList.length > 0) {
        this.dropItems = this.dropItems.map((item, index) => {
          return find(this.getCustomizeTopList, (i) => {
            return i.cardSort === (index + 1)
          })
        })
      }
      console.log(this.dropItems)
    },
    initImgArr() {
      this.leftArr = []
      const {userId, customId} = this.getAccountNameCn
      const {select: busType, input: cardName} = this.filterObj
      http(api.initialCards, {userId, customId, type: 1, busType, cardName})
        .then((res) => {
          this.leftArr = keys(res).map((item) => {
            return {
              name: item,
              value: res[item]
            }
          })
          this.fun()
        })
    },
    //拖拽完成事件
    dropImg(position, locationType) {
      if (this.isDroppable(position, locationType)) {
        console.log("dropImg2", this.rightposition, this.rightposition - 1)
        this.rightdrop = this.dropItems[position - 1]
        this.$set(this.dropItems, position - 1, JSON.parse(this.record))
        this.$set(this.dropItems, this.rightposition - 1, this.rightdrop)
        this.rightdrop = {}
        this.rightposition = 0
        this.fun()
      } else {
        this.handleSizeNotMatch()
      }
    },
    /**
     * 判断卡片是否可以drop
     * @param fieldPos dropField位置
     * @param locationType 1: 左右, 2：中间的上下, 3: 中间
     * @returns {boolean}
     */
    isDroppable(fieldPos, locationType) {
      if (this.record) {
        const recordLocationType = JSON.parse(this.record)?.locationType
        return recordLocationType ? recordLocationType === locationType : true
      }
      return false
    },
    dragstartImg(position) {
      this.rightposition = position
      this.record = JSON.stringify(this.dropItems[position - 1])
    },
    clickDropImg(position, locationType) {
      if (this.record) {
        if (this.isDroppable(position, locationType)) {
          if (this.dropItems[position - 1]) {
            this.dropItems[this.rightposition - 1] = this.dropItems[position - 1]
          }
          this.$set(this.dropItems, position - 1, JSON.parse(this.record))
          this.fun()
        } else {
          this.handleSizeNotMatch()
        }
      } else if (this.dropItems[position - 1]) {
        this.rightposition = position
        this.record = JSON.stringify(this.dropItems[position - 1])
      }
    },
    handleSizeNotMatch() {
      this.$message.error({message: "卡片尺寸不匹配", offset: 70})
      this.record = ""
      this.rightdrop = {}
      this.rightposition = 0
    },
    delImg(position) {
      this.$set(this.dropItems, position - 1, "")
      this.fun()
    },
    dragstart(event, item, index) {
      event.dataTransfer.setData("item", JSON.stringify(item))
      this.record = JSON.stringify(item)
      this.index = index
    },
    dragstart2(event, item, index) {
      this.record = JSON.stringify(item)
      this.index = index
    },
    dragend(event) {
      event.dataTransfer.clearData()
      this.fun()
    },
    fun() {
      this.leftArr = this.leftArr.map(item => {
        return {...item, visibleCards: item.value?.filter(element => !find(this.dropItems, ["cardId", element.cardId]))}
      })
      this.record = ""
    },
    //确定按钮
    okcrim() {
      this.dialogFormVisible2 = true
    },
    goEdit() {
      const {userId, customId} = this.getAccountNameCn
      this.cacheItems = this.dropItems.map((item, i) => {
        return item ? {
          cardId: item.cardId,
          type: 1,
          cardSort: i + 1,
          userId,
          customId,
          locationType: item.locationType
        } : ""
      }).filter(item => {
        return item.cardId !== undefined
      })
      http(api.customCards, this.cacheItems.length ? this.cacheItems : [{
        type: 1,
        cardSort: 1,
        userId,
        customId
      }]).then(() => {
        this.dialogFormVisible2 = false
        this.dialogFormVisible3 = true
      })
    },
    confirmSuccess() {
      this.dialogFormVisible3 = false
      this.setCustomizeTopList(this.cacheItems)
      this.$router.push({name: "center"})
    },
    cancel() {
      this.$router.push({name: "center"})
    },
    searchClick() {
      this.initImgArr()
    },
    getBusType() {
      http(api.getBusType).then((res) => {
        this.busType = map(res, item => ({...item, value: item.dictKey, label: item.dictValue}))
      })
    }
  },
  watch: {
    filterObj() {
      this.initImgArr()
    }
  }
}
</script>
<style lang="less" scoped>
.modulebox2 {
  background-image: url("../../assets/white/new/centerBg.png");
  background-color: #0D191C;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  text-align: center;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modulebox {
  display: flex;
  flex: 1;
  height: 100%;
  align-items: center;
  flex-direction: row;
  overflow: hidden;
  margin-top: -2rem;

  .left {
    width: 23%;
    height: calc(100% - 40px);
    overflow: hidden;
    padding-left: 70px;
    background: none !important;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;

    .scrollCenter {
      overflow: auto !important;
      height: calc(100% - 40px) !important;

    }

    .left-img-wrapper {
    }

    img {
      width: 100%;
    }
  }

  .right {
    padding: 4.5rem 40px 0 20px;
    background-size: 40% 60%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
    width: 100%;

    .drop-container {
      flex: 1;
      height: 100%;
      overflow: hidden;
      display: flex;
      justify-content: space-between;
    }

    .btn-wrapper {
      flex-shrink: 0;
      padding-bottom: 3%;
    }

    .flex {
      display: flex;
      padding-right: 2%;
      justify-content: center;
      overflow: hidden;
      width: 26%;
      flex-shrink: 0;
      flex-direction: column;

      & + .flex {
        margin-left: 48px;
      }

      &:nth-of-type(2) {
        flex-grow: 1;

        .bg {
          border-radius: 1px;
        }
      }
    }

    .drop-field {
      display: inline-block;
      background-repeat: no-repeat;
      background-size: 100%, 100%;

      & + .drop-field {
        margin-top: 16px;
      }

      .list, .bg {
        border: 2px solid transparent;
        border-radius: 8px;
        box-sizing: border-box;
      }

      &.droppale {
        .list, .bg {
          background-color: rgba(0, 216, 195, 0.2);
          border: 2px solid rgba(0, 216, 195, 1);
        }
      }

      .item {
        height: fit-content;
        width: 100%;
        position: relative;

        img {
          width: 98%;
          object-fit: contain;
        }
      }
    }
  }
}

.field-close {
  font-size: 2.5rem;
  position: absolute;
  top: -0.6rem;
  right: -1.2rem;
  color: #17A796;
  cursor: pointer;
  width: 22px !important;
  height: 22px !important;
  object-fit: contain;
}

.buntton, .langbutton {
  background: linear-gradient(90deg, rgba(53, 213, 202, 0.2) 0%, rgba(24, 171, 154, 0.16) 100%);
  background-size: 100% 100% !important;
  border: 0 !important;
  color: #fff;
  width: 200px;

  &:hover {
    background: linear-gradient(90deg, rgba(53, 213, 202, 0.2) 0%, rgba(24, 171, 154, 0.57) 100%);
    color: var(--decideButton) !important;
  }
}

.radioBox {
  color: #fff;
  margin-bottom: 20px;
}

.list:active {
  box-shadow: 0 0 5px #447cdd;
}

.tool-tip-icon {
  width: 30px !important;
  height: 30px !important;
  object-fit: contain;
  margin-right: 20px;
  margin-left: 0;
}

/deep/ .dialog-head {
  justify-content: center;
  display: flex;
  align-items: center;
}

.login_input {
  margin-right: 12px;
  display: inline-table;
  border-collapse: separate;
  border-spacing: 0;

  .sels {
    width: 115px !important;
    color: #fff !important;
  }
}


.title {
  width: 80%;
  text-align: left;
  font-size: 16px;
  color: #fff;
  display: flex;
  align-items: center;

  .group-icon {
    width: 16px;
    height: 16px;
    object-fit: contain;
    margin-right: 8px;
    color: var(--decideButton);
  }
}

/deep/ .el-collapse-item__header, /deep/ .el-collapse-item__wrap {
  background: transparent !important;
  border-bottom: transparent !important;
}

/deep/ .el-collapse {
  border: none !important;
  padding-right: 20px;
  padding-top: 10px;
  margin-bottom: 20px;

  .el-collapse-item:first-of-type {
    border-top: 1px solid rgba(0, 254, 212, 0.35) !important;
  }

  .el-collapse-item__content {
    padding-bottom: 0;
  }
}

/deep/ .el-icon-search {
  color: #00FFE6 !important;
}

/deep/ .el-popper .popper__arrow::after {
  border-bottom-color: #00FFE6 !important;
}

/deep/ .el-icon-arrow-right:before {
  content: "\e6e1" !important;
}

/deep/ .el-collapse-item__arrow {
  color: #00FFE6 !important;
  background: rgba(0, 255, 230, 0.1);
  border-radius: 8px;
  padding: 3px;
}

/deep/ .el-collapse-item__arrow.is-active {
  transform: rotate(180deg) !important;
}

.postCover {
  position: relative;
  width: 100%;

  & + .postCover {
    margin-top: 20px;
  }
}

.locked {
  background: rgba(0, 0, 0, 0.5);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  color: #fff;
  flex-direction: column;
  justify-content: center;

  img {
    height: 36px;
    object-fit: contain;
    width: 32px !important;
  }

  .text {
    margin-top: 15px;
    font-size: 14px;
    font-weight: 500;
    color: #FFFFFF;
    line-height: 14px;
    text-shadow: 0px 2px 4px rgba(0, 22, 26, 0.2);
  }
}

/deep/ .dialogSheng {
  .el-dialog__header {
    padding-top: 36px;
  }
}

/deep/ .input-with-select {
  margin-bottom: 11px;
  border-color: #00FFE6;
  background: rgba(0, 255, 230, 0.06);
  width: calc(100% - 20px);

  input {
    color: #fff !important;
  }

  .el-select {
    width: 100px;

    &::after {
      background: #00FFE6 !important;
      height: 13px !important;
    }

    .el-input__suffix {
      top: -1px;
    }

    .el-select__caret {
      color: #fff;
    }
  }

  .el-input__suffix {
    top: 1px;
  }
}

// input placeholder
/deep/ input::-webkit-input-placeholder {
  color: #829099 !important;
}

.nodata {
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: rgba(255, 255, 255, 0.8);
  padding: 20px 0;
}
</style>

<template>
  <div class="ctcw-temperature-container">
    <div class="ctcw-tem-left">
      <div class="left-in-out-box">
        <div class="ctcw-btn">进线端</div>
        <div class="ctcw-pic-box">
          <template v-for="item in lineList">
            <svg-icon :key="item.iconClass" :icon-class="getName(item.iconClass)" 
            :class-name="getClass(item.className)"></svg-icon>
          </template>
          <img v-if="domainType === 'ndm'" :src="$loadImg('/electric/ctcw-ndm.png')" :class="'ctcw-'+domainType+'-pic'" alt="">
          <img v-else :src="$loadImg('/electric/ctcw-ndw.png')" :class="'ctcw-'+domainType+'-pic'" alt="">
        </div>
        <div class="ctcw-btn">出线端</div>
      </div>
      <div class="left-warn-box">
        <div class="warn-box-left">
          <img :src="$loadImg('/electric/temperature.svg')" class="box-left-pic" alt="">
          <div class="left-desc">
            <p class="desc-title">100℃</p>
            <p class="desc-desc">报警值</p>
          </div>
        </div>
        <div class="warn-line"></div>
        <div class="warn-box-right">
          <el-popover placement="top" trigger="hover" v-if="warningList.length > 1"
                            popper-class="scrollWarrp">
            <p :class="['warn-reason-pop', {error: hasWarning}]" v-for="item in warningList" :key="item.time">{{item.reason}}</p>                
            <p  slot="reference" :class="['warn-reason', {error: hasWarning}]">{{!hasWarning?'正常':warnText}}</p>
          </el-popover>
          <p v-else :class="['warn-reason', {error: hasWarning}]">{{!hasWarning?'正常':warnText}}</p>
          <p class="warn-desc">温度监测结果</p>
        </div>
      </div>
    </div>
    <div class="ctcw-tem-right">
      <el-table
        :data="topData"
        class="fixed-height ctcw-table"
        style="width: 100%">
        <el-table-column
          prop="name"
          align="center"
          label="名称"
          width="width">
        </el-table-column>
        <el-table-column
          prop="temperature"
          label="温度"
          width="width">
        </el-table-column>
        <el-table-column
          prop="temperatureGap"
          label="温升"
          width="width">
        </el-table-column>
      </el-table>
      <el-table
        :data="botData"
        class="fixed-height ctcw-table"
        style="width: 100%">
        <el-table-column
          prop="name"
          label="名称"
          width="width">
        </el-table-column>
        <el-table-column
          prop="temperature"
          label="温度"
          width="width">
        </el-table-column>
        <el-table-column
          prop="temperatureGap"
          label="温升"
          width="width">
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import {Table, TableColumn, Popover} from "element-ui"
export default {
  name: "ctcwLeftTemperature",
  components: {
    "el-table": Table,
    "el-table-column": TableColumn,
    elPopover: Popover
  },
  inject: ["domain"],
  data() {
    return {
      topData: [
        {name: "A相", temperature: "25℃", temperatureGap: "+10℃"}, 
        {name: "B相", temperature: "25℃", temperatureGap: "+10℃"}, 
        {name: "C相", temperature: "25℃", temperatureGap: "+10℃"}],
      botData: [
        {name: "A相", temperature: "25℃", temperatureGap: "+10℃"}, 
        {name: "B相", temperature: "25℃", temperatureGap: "+10℃"}, 
        {name: "C相", temperature: "25℃", temperatureGap: "+10℃"}],
      lineList: [
        {
          iconClass: "-in-a",
          className: "-inline-a"
        },
        {
          iconClass: "-in-b",
          className: "-inline-b"
        },
        {
          iconClass: "-in-c",        
          className: "-inline-c"
        },        
        {        
          iconClass: "-out-a",
          className: "-outline-a"
        },
        {
          iconClass: "-out-b",
          className: "-outline-b"
        },
        {
          iconClass: "-out-c",
          className: "-outline-c"
        }
      ],
      type: "ndm",
      warningList: [
        {time: "2021-08-10 10:00:00", reason: "C相出线端异常"},
        {time: "2021-08-10 10:00:01", reason: "B相出线端异常"},
        {time: "2021-08-10 10:00:02", reason: "A相出线端异常"}
      ]
    }
  },
  computed: {
    hasWarning(){
      return this.warningList.length > 0
    },
    warnText(){
      let text = ""
      this.warningList.forEach(item => {
        text += item.reason + "、"
      })
      return text.slice(0, -1)
    },
    domainType(){
      return this.domain.type.toLowerCase()
    }
  },
  methods: {
    getName(iconClass){
      // return this.type  + iconClass
      return this.domainType  + iconClass
    },
    getClass(className){      
      // return "ctcw-" + this.type  + className
      return "ctcw-" + this.domainType  + className
    }
  }
}
</script>

<style lang="less" scoped>
.ctcw-temperature-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;

  .ctcw-tem-left{
    flex-shrink: 0;
    height: 100%;
    width: 280px;
    border-radius: 4px;
    border: 1px solid var(--border);

    .left-in-out-box{
      background: var(--backgroundWhole);
      height: calc(100% - 72px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 10px 0;

      .ctcw-btn{
        font-size: 14px;
        line-height: 14px;
        color: var(--fontColorSecondary);
        font-weight: 400;
        border: 1px solid var(--border);
        padding: 3px 8px;
        border-radius: 4px;
        background: var(--background1stLvContainer);
      }
      .ctcw-pic-box{
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        position: relative;
        margin: 5px 0;

        .ctcw-ndm{
          &-pic{
            width:108px;
            height: 240px;
          }
          &-inline{
            &-a{
              width: 239px;
              height: 36px;
              position: absolute;
              top: 3px;
              left: 20px;
              z-index: 100;
              color: var(--warn);
            }
            &-b{
              width: 200px;
              height: 79px;
              position: absolute;
              top: 9px;
              left: 58px;
              z-index: 101;
            }
            &-c{
              width: 167px;
              height: 122px;
              position: absolute;
              top: 14px;
              left: 90px;
              z-index: 102;
            }
          }
          &-outline{
            &-c{
              width: 239px;
              height: 107px;
              position: absolute;
              bottom: -87px;
              left: 20px;
              z-index: 100;
            }
            &-b{
              width: 203px;
              height: 59px;
              position: absolute;
              bottom: -39px;
              left: 54px;
              z-index: 101;
            }
            &-a{
              width: 167px;
              height: 11px;
              position: absolute;
              bottom: 9px;
              left: 90px;
              z-index: 102;
            }
          }
        }
        .ctcw-ndw{
          &-pic{
            width:180px;
            height: 198px;
          }
          &-inline{
            &-a{
              width: 229px;
              height: 26px;
              position: absolute;
              top: 13px;
              left: 67px;
              z-index: 100;
              color: var(--warn);
            }
            &-b{
              width: 183px;
              height: 69px;
              position: absolute;
              top: 18px;
              left: 112px;
              z-index: 101;
            }
            &-c{
              width: 137px;
              height: 112px;
              position: absolute;
              top: 24px;
              left: 158px;
              z-index: 102;
            }
          }
          &-outline{
            &-c{
              width: 149px;
              height: 123px;
              position: absolute;
              bottom: -87px;
              left: 146px;
              z-index: 100;
            }
            &-b{
              width: 193px;
              height: 75px;
              position: absolute;
              bottom: -39px;
              left: 101px;
              z-index: 101;
            }
            &-a{
              width: 232px;
              height: 27px;
              position: absolute;
              bottom: 9px;
              left: 62px;
              z-index: 102;
            }
          }
        }
      }
    }


   .left-warn-box{
    height: 72px;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    width: 278px;
    position: absolute;
    bottom: 17px;
    left: 16px;
    z-index: 200;
    .warn-box-left{
      display: flex;
      align-items: center;
      padding-left: 24px;
      .box-left-pic{
        width: 12px;
        height: 24px;
        margin-right: 12px;
      }
      .left-desc{
        font-size: 14px;
          color: var(--fontColorSecondary);
          line-height: 14px;
          font-weight: 400;
        .desc-title{
          font-size: 14px;
          color: var(--fontColorTitle);
          line-height: 14px;
          font-weight: bold;
          margin-bottom: 6px;
        }
      }
    }
    .warn-line{
      width: 1px;
      height: 40px;
      background: var(--border);
      margin: 0 16px;
    }
    .warn-box-right{
      flex: 1;
      overflow: hidden;
      font-size: 14px;
      color: var(--fontColorSecondary);
      line-height: 14px;
      font-weight: 400;
      .warn-reason{
        font-size: 14px;
        color: var(--themeColor);
        line-height: 14px;
        font-weight: bold;
        margin-bottom: 6px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
        &.error{
          color: var(--error);
        }
      }
    }
   }

  }
  .ctcw-tem-right{
    flex: 1;
    padding-left: 40px;
    width: calc(100% - 40px);
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  /deep/.el-table {
    border: none;
    .cell{
      padding:0 8px;
      text-align: center;
    }
    th.el-table__cell{
      height: 47px;
      line-height: 47px;
      div{
        display: flex;
        justify-content: center;
      }
    }
    td{
      padding: 4px 0!important;
      &.el-table__cell div{
        display: flex;
        justify-content: center;
      }
    }
  }
  } 
</style>
<style lang="less">
 .warn-reason-pop{
    font-size: 14px;
    color: var(--themeColor);
    line-height: 14px;
    font-weight: bold;
    &.error{
      color: var(--error);
    }
    &+ .warn-reason-pop{
      margin-top: 5px;
    }
  }
</style>

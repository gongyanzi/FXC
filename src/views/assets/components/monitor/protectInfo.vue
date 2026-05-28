<template>
  <div class="container scrollWarrp">
    <div v-for="(item, index) in protectInfoArr" class="inputOutputItem" 
      :class="{'col_3':breakerLargeType =='KLD'}" :key="index">
      <div class="label">
        <iw-tooltip :content="item.statusPointName" placement="bottom">
          <span >{{ item.statusPointName }}</span>
        </iw-tooltip>
      </div>
      <template v-if="breakerLargeType !='KLD'">
        <template v-for="(t,i) in item.refValueArr">
          <div class="value"  :class="{'last': i+1 === item.refValueArr.length - 1}" 
            :key="i" >
            <iw-tooltip :content="item.refValueArr[i] ? item.refValueArr[i]
              : '--'" placement="bottom" >
              <span > {{ item.refValueArr[i] ? item.refValueArr[i] : '--'}}</span>
            </iw-tooltip>
        </div>
        </template>
      </template>
      <template v-else>
        <div class="value">
        <iw-tooltip :content="item.refValueArr[0]" placement="bottom" >
          <span > {{ item.refValueArr[0] ? item.refValueArr[0] : '--'}}</span>
        </iw-tooltip>
       </div>
      </template>
      <div  v-if="item.statusValue" 
        :class=" parseInt(item.statusValue) == 0 ? ' outline' : ' online'" class="statusIcon">
        <div class="center"></div>
      </div>
    </div>
  </div>
</template>
<script>
import iwTooltip from "../../../../components/iw/iwTooltip.vue"
export default {
  props: {
    activeTabContent: {}
  },
  components: {
    iwTooltip
  },
  data() {
    return {
      protectInfoArr: [],
      breakerLargeType: ""
    }
  },
  mounted(){
    this.initData()
  },
  watch: {
    activeTabContent: {
      deep: true,
      handler(){
        this.initData()
      }
    }
  },
  methods: {
    initData(){
      this.protectInfoArr = JSON.parse(JSON.stringify(this.activeTabContent))
      this.protectInfoArr.forEach( item => {
        this.breakerLargeType = item.breakerLargeType
        let arr = []
        arr.push(item.oneValue)
        arr.push(item.twoValue)
        item.refValueArr = arr
        // item.refUnitArr = ",A,s".split(",")
        // if( item.breakerLargeType !== "PM853XX" && item.breakerLargeType !== "KLD" ){
        //   item.refValueArr = item.refValue ? item.refValue.split(",") : []
        //   item.refUnitArr = item.refUnit ? item.refUnit.split(",") : []
        // }else{
        //   item.refKey = item.refName
        //   item.refValueArr = [item.refValue, ""]
        //   item.refUnitArr = []
        // }
      } )
    }
  }
}
</script>
<style scoped lang="less">
.container {
  padding-top: 16px;
  overflow: auto;
}
.col_3{
  width: 33%!important;
}
.inputOutputItem {
  width: 50%;
  float: left;
  margin-bottom: 8px;
  display: flex;
  justify-content: left;
  align-items: center;
  line-height: 30px;
  font-size: 14px;
  font-weight: 400;
  color: var(--fontColorTitle);
  text-align: center;

  .label {
    width: 40%;
    height: 32px;
    background: linear-gradient(180deg, rgba(0, 216, 195, 0.15) 0%, rgba(255, 255, 255, 0) 100%);
    border-radius: 4px 0px 0px 4px;
    border: 1px solid var(--border);
    line-height: 32px;
    padding: 0 5px;
    overflow: hidden;
  }

  .value {
    width: 80px;
    height: 32px;
    background: var(--backgroundWhole);
    border: 1px solid var(--border);
    border-left: none;
    padding: 0 5px;
  }

  .last {
    border-radius: 0px 4px 4px 0px;
  }

  .statusIcon {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    margin-left: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    .center {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
  }

  .online {
    background: rgba(0, 216, 195, 0.2);

    .center {
      background: rgba(0, 216, 195, 1);
    }
  }

  .outline {
    background: rgba(195, 210, 217, 0.2);

    .center {
      background: rgba(195, 210, 217, 1);
    }

  }
}
</style>

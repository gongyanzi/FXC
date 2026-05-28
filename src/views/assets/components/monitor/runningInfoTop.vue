<template>
  <div class="container scrollWarrp">
    <div class="infoBox">
      <div v-for="(item, index) in activeTabContent" class="inputOutputItem" :key="index" 
        :style="{ marginBottom:index >= (activeTabContent.length - activeTabContent.length%5 ) ? 0 : '8px' }">
        <div class="label">
          <!-- 0off green; 1on red -->
          <!-- {{item}} greyColor -->
          <div :class="item.value === '1' ? 'red' : 
            (item.value === '0' ? 'green' : 'greyColor')">{{ $formatUiValue(item.dictValue)  }}</div>
          <iw-tooltip :content="item.refName" placement="bottom">
            <span class="labelText">{{ item.name }}</span>
          </iw-tooltip>
        </div>
      </div>
      <!-- <input-output :activeTabContent="activeTabContent"></input-output> -->
    </div>
  </div>
</template>
<script>
import {mapGetters} from "vuex"
// import inputOutput from "./inputOutput.vue"
import iwTooltip from "../../../../components/iw/iwTooltip.vue"

export default {
  inject: ["domain", "updateIsOnline"],
  props: {
    type: {},
    activeTabContent: {}
  },
  data() {
    return {
      inputOutput: [],
      tabContentZLP: []
    }
  },
  components: {
    // inputOutput,
    iwTooltip
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    activeTabContent: {
      deep: true,
      handler(){
        this.initData()
      }
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      this.getOtherData()
    },
    getOtherData() {
      this.inputOutput = this.activeTabContent
  
    }
  }
}
</script>
<style scoped lang="less">
.container {
  padding-top: 8px;
  display: flex;
  flex-wrap: wrap;
  background-color: var(--background1stLvContainer);
  overflow: auto;
}

.inputOutputItem {
  width: 20%;
  float: left;
  margin-bottom: 8px;
  display: flex;
  justify-content: left;
  align-items: center;

  .label {
    width: 140px;
    height: 87px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 400;
    color: #1F364D;
    line-height: 58px;
    text-align: center;
    background-color: var(--background3stLvContainer);
    padding: 4px;
    position: relative;

    div {
      height: 42px;
      line-height: 42px;
      border-radius: 6px;
    }

    div:first-child {
      color: #fff;
    }

    div:last-child {
      background: var(--background1stLvContainer);
      position: absolute;
      width: calc(100% - 8px);
      bottom: 4px;
      left: 4px;
      color: var(--fontColorTitle);
    }
  }

  .red {
    // background: linear-gradient(to bottom, var(--errorAlpha50Per) 0%, var(--error) 100%);
    background: linear-gradient(180deg, rgba(255,77,90,0.5) 0%, #FF4D5A 100%);
  }

  .green {
    background: linear-gradient(to bottom, var(--decideButtonAlpha50Per) 0%, var(--decideButton) 100%);
  }
}

.infoBox {
  width: 100%;
}

.data-items-wrapperZLP {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  flex: 1;
  align-content: baseline;
  margin-top: 20px;
  overflow: auto;
}

.ZLPItem {
  width: 20%;
}

.data-itemZLP {
  border: 1px solid var(--table-scrollbar-thumb);
  //display: flex;
  text-align: center;
  width: 128px;
  margin-bottom: 18px;
  margin-right: 15px;
  border-radius: 5px;
  line-height: 30px;
  color: var(--secondary-text);
  font-size: 12px;

  .data-itemZLP-top {
    border-bottom: 1px solid var(--table-scrollbar-thumb);
    color: var(--fontColorRegular);
    font-size: 14px;
  }

  .valueType {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    display: inline-flex;
    margin-right: 5px;
    align-items: center;
    justify-content: center;

    .valueTypeN {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
  }
}

.greenColor {
  background: rgba(0, 216, 195, 0.2);
}

.redColor {
  background: rgba(255, 77, 90, 0.2);
}

.greenColorA {
  background: rgba(0, 216, 195, 1);
}

.redColorA {
  background: rgba(255, 77, 90, 1);
}

.greenColorB {
  background: linear-gradient(rgba(0, 216, 195, 0.15), transparent);
}

.redColorB {
  background: rgba(255, 77, 90, 1);
  background: linear-gradient(rgba(255, 77, 90, 0.15), transparent);
}

.grayColor {
  background: rgba(207, 217, 230, 1);
}
.greyColor {
  background: rgba(207, 217, 230, 1);
}
.dark-theme {
}


.grayColorA {
  background: rgba(125, 125, 125, 1);
}

.grayColorB {
  background: rgba(125, 125, 125, 1);
  background: linear-gradient(rgba(125, 125, 125, 0.15), transparent);
}
</style>

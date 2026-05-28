<template>
  <div class="asset-pic-wrapper">
    <div class="title" v-if="!showS">
      <span class="label">断路器型号：</span>
      <span>{{ $formatUiValue(asset.model) }}</span>
    </div>
    <img :src="$imageUrls + asset.domainPic" class="asset-pic" @error="handleDomainPicError"/>
    <div v-if="data" class="health-popover">
      <i class="symbol"/>
      <span class="label">{{ popoverLabel }}</span>
      <span class="value">{{ health }}%</span>
      <div class="arrow"></div>
    </div>
    <span v-if="!data && !asset.domainPic" class="no-data">暂无数据</span>
  </div>
</template>

<script>
import {round} from "lodash"
import {isNumber} from "../../../../utils/rules"

export default {
  name: "assetPic",
  components: {},
  props: {
    data: String,
    asset: {},
    showS: Boolean,
    popoverLabel: String
  },
  computed: {
    health() {
      return isNumber(this.data) ? round(this.data, 2) : "--"
    }
  },
  methods: {
    handleDomainPicError(e) {
      e.target.src = this.$loadImg("/new/smart-no-img.png")
      e.target.onerror = null
    }
  }
}
</script>

<style lang="less" scoped>
.asset-pic-wrapper {
  position: relative;
  display: flex;
}

.asset-pic {
  height: calc(100% - 40px);
  width: calc(100% - 40px);
  margin: auto;
  object-fit: contain;
}

.title {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 20px;
  display: flex;
  align-items: center;
  font-size: 18px;

  .label {
    color: #778CA2;
  }
}

.health-popover,
.no-data {
  position: absolute;
  bottom: 47px;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: fit-content;
}

.no-data {
  font-size: 18px;
  color: #9FAEBD;
  line-height: 25px;
  text-align: center;
}

.health-popover {
  box-shadow: 0px 23px 27px 0px rgba(175, 180, 188, 0.37);
  border: 1px solid #EFEFEF;
  padding: 14px 55px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  font-size: 18px;
  background: linear-gradient(270deg, #FFFFFF 30%, #CDF3EE 100%);

  .symbol {
    width: 4px;
    height: 4px;
    border: 4px solid #38CCBA;
    border-radius: 50%;
    margin-right: 10px;
  }

  .label {
    color: #778CA2;
    line-height: 25px;
    margin-right: 10px;
  }

  .arrow {
    position: absolute;
    top: -6px;
    left: 0;
    right: 0;
    margin: 0 auto;
    border-color: transparent;
    border-width: 6px;
    border-top-width: 0;
    border-bottom-color: #EFEFEF;
    display: block;
    width: 0;
    height: 0;
    border-style: solid;

    &:after {
      position: absolute;
      display: block;
      width: 0;
      height: 0;
      border-color: transparent;
      border-style: solid;
      content: " ";
      border-width: 6px;
      top: 1px;
      margin-left: -6px;
      border-top-width: 0;
      border-bottom-color: #fff;
    }
  }
}
</style>

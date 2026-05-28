<template>
  <div class="three-phase-card-wrapper">
    <div class="asset-info">
      <img :src="$loadImg('/new/env-loop.png')"/>
      <span class="name">{{ asset.domainName }}</span>
    </div>
    <div :class="['row-count-' + threePhases.length]" class="three-phases-wrapper">
      <div v-for="(row, i) in threePhases" :key="i" class="three-phases-row">
        <div v-for="(item, j) in row" :key="j" class="phase-item">
          <img :src="$loadImg(getIcon(item.temperatureName))"/>
          <span class="label">{{ item.temperatureName }}</span>
          <span class="value">{{ $formatUiValue(item.temperatureValue) }}
            <span class="unit">{{ item.temperatureUnit }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {includes, lowerCase, sortBy} from "lodash"
import {isLoop, isTransformer} from "../../../utils/breakers"

export default {
  name: "treePhaseCard",
  props: {
    asset: {
      type: Object
    },
    data: {
      type: Object
    }
  },
  data() {
    return {
      threePhases: [],
      icons: []
    }
  },
  mounted() {
    this.formatData()
  },
  methods: {
    formatData() {
      if (isLoop(this.asset.domainType)) {
        this.formatLoopData()
      }
      if (isTransformer(this.asset.domainType)) {
        this.threePhases = [this.data.temperatureList]
      }
    },
    getIcon(label) {
      return `/icon/environment-phase-${lowerCase(label[0])}.png`
    },
    formatLoopData() {
      this.threePhases = [[], []]
      sortBy(this.data.temperatureList, "temperatureName").forEach(item => {
        if (includes(item.temperatureName, "进线")) {
          this.threePhases[0].push(item)
        } else {
          this.threePhases[1].push(item)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.three-phase-card-wrapper {
  padding: 30px 35px;
  display: flex;
  overflow: hidden;
}

.asset-info {
  flex: 3;
  background: #F4F8FF;
  border-radius: 9px;
  margin-right: 20px;
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;

  .name {
    font-size: 32px;
    font-weight: bold;
    margin-left: 10px;
  }
}

.three-phases-wrapper {
  flex: 7;
  display: flex;
  flex-direction: column;

  &.row-count-2 .three-phases-row {
    height: calc((100% - 20px) / 2);
  }

  &.row-count-1 .three-phases-row {
    height: 100%;
  }

}

.three-phases-row {
  display: flex;
  flex: 1;

  & + .three-phases-row {
    margin-top: 20px;
  }

  .phase-item {
    flex: 1;
    display: flex;
    border-radius: 6px;
    border: 1px solid #E5EAEF;
    align-items: center;
    padding: 15px;

    & + .phase-item {
      margin-left: 24px;
    }

    img {
      //width: 6/0px;
      height: 100%;
      max-height: 80px;
      object-fit: contain;
    }

    .label {
      font-size: 14px;
      color: #747A7F;
      margin-left: 16px;
      flex: 1;
    }

    .value {
      font-size: 25px;
      font-weight: bold;
    }

    .unit {
      font-size: 14px;
    }
  }
}
</style>

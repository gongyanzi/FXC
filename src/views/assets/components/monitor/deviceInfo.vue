<template>
  <div>
    <div class="data-items-wrapper scrollWarrp largeSize" v-if="activeTabContent && activeTabContent.length > 0">
      <template v-if="activeTab == 'protectionParameters'">
        <div class="protection-content" v-for="item in activeTabContent" :key="item.name">
          <div class="protection-name">{{ item.name  }}</div>
          <div class="protection-value">{{ $formatUiValue(item.value) }}{{ item.unit}}</div>
        </div>
      </template>
      <div v-else v-for="(item, i) in activeTabContent" :key="i" class="data-item">
        <div class="value-wrapper">
          <p class="value">
            {{ $formatUiValue(getTabItemValue(item)) }}
            <span class="unit">{{ getTabItemUnit(item) }}</span>
          </p>
          <div class="label">{{ item.name || item.label ||item.statusPointName }}
            <div class="statusIcon" :class="!item.statusValue || item.statusValue === '0'?'grey':'green'" 
                    v-if="isKBRSVG"></div>
                  </div>
        </div>
      </div>
    </div>
    <div v-else class="nodata">暂无数据</div>
  </div>
</template>
<script>
import {get} from "lodash"

export default {
  props: {
    activeTab: {},
    activeTabContent: {},
    isKBRSVG: Boolean
  },
  data() {
    return {}
  },
  mounted() {

  },
  methods: {
    getTabItemValue(item) {
      if (item.static) {
        const value = this.getValueByPath(item.valuePath)
        return item.valueFormatter ? item.valueFormatter(value) : value
      }
      if( this.isKBRSVG ){
        return item.oneValue
      }
      return item.dictValue
    },
    getTabItemUnit(item) {
      if (item.static) {
        return item.unitFormatter ? item.unitFormatter(this.getValueByPath(item.valuePath)) : item.unit
      }
      return item.refUnit
    },
    getValueByPath(valuePath) {
      return get(this.topPanelData, valuePath)
    }
  }
}

</script>
<style scoped lang="less">
.data-items-wrapper {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  flex: 1;
  align-content: baseline;
  overflow: auto;
}

.protection-content {
  width: calc(25% - 24px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-right: 24px;
  margin-bottom: 1%;
  border: 1px solid var(--border);
  border-radius: 4px;

  div {
    padding: 5px 7px;
    font-size: 13px;
    text-align: center;
  }

  .protection-name {
    flex: 1;
    color: var(--fontColorTitle);
  }

  .protection-value {
    border-left: 1px solid var(--border);
    padding-left: 20px;
    flex: 1;
    height: 100%;
    display: flex;
    align-items: center;
    background-color: var(--backgroundWhole);
    color: var(--fontColorRegular);
    justify-content: center;

  }
}

.largeSize {
  .data-item {
    padding-left: 20px;
    border-left: 1px solid var(--border);

    img {
      width: 56px;
      height: 56px;
    }

    .value-wrapper {

      .label {
        font-size: 14px;
        color: var(--fontColorSecondary);
        margin-bottom: 8px;
      }

      .value {
        font-size: 16px;
        color: var(--fontColorTitle);
      }

      .unit {
        font-size: 14px;
      }
    }
  }

}

.data-item:nth-child(5n + 1) {
  padding: 0;
  border: none;
}

.data-item:nth-child(5n+1) {
  padding: 0;
  border: none;
}

.data-item {
  display: flex;
  align-items: center;
  width: 20%;
  margin-bottom: 18px;

  &.three-col {
    width: 20%;
  }

  img {
    width: 30px;
    height: 30px;
    object-fit: contain;
    margin-right: 15px;
  }

  .value-wrapper {
    margin-right: 10px;

    .label {
      color: var(--fontColorSecondary);
      font-size: 14px;
      position: relative;
      .statusIcon{
        position: absolute;
        right: -18px;
        top: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
      }
      .green{
        background: rgba(0, 216, 195, 0.2);
      }
      .grey{
        background: rgba(184, 197, 204, 0.1);
      }
      .green::after{
        background: rgba(0, 216, 195);
      }
      .grey::after{
        background: rgba(184, 197, 204);
      }
      .statusIcon::after{
        content: '';
        width: 8px;
        height:8px;
        position: absolute;
        top: 3px;
        left: 3px;
        border-radius: 50%;
      }
    }

    .value {
      font-size: 16px;
      font-weight: bold;
      color: var(--fontColorTitle);
      margin-bottom: 8px;
    }

    .unit {
      color: var(--fontColorSecondary);
      font-weight: normal;
      font-size: 12px;
    }
  }
}

.nodata {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  color: #909399;
  font-size: 14px;
}
</style>

<template>
  <!-- <svg-icon icon-class="allIcon"
          :class-name="type.breakerGroup=='activeType'?'asset-icon isactive':'asset-icon'"/> -->
  <div class="equipment-list-container scrollWarrp">
    <ul class="type-list">
      <li v-for="type in largeTypes" :key="type.breakerGroup" class="large-type"
          :class="{'is-active': type.breakerGroup === activeType}"
          @click="changeActiveType(type.breakerGroup)">
        <svg-icon :icon-class="getNodeIcon(type)" :class-name="getNodeIconClassName(type)"/>
        <span class="type-name">{{ type.breakerGroupName }}</span>
        <div class="type-number"><span class="number" :class="{'is-active': type.breakerGroup === activeType}">{{
            type.num
          }}</span></div>
      </li>
    </ul>
  </div>

</template>

<script>
import {DOMAIN_ICON} from "../../../utils/constants"

export default {
  name: "equipmentTypeTree",
  props: {
    largeTypes: {
      type: Array
    },
    activeType: {
      type: String
    },
    title: {
      type: String
    }
  },

  methods: {
    changeActiveType(type) {
      this.$emit("onTypeChange", type)
    },
    getNodeIcon(data) {
      const key = data.breakerGroup
      return DOMAIN_ICON[key] || "allIcon"
    },
    getNodeIconClassName(data) {
      return this.activeType === data.breakerGroup ? "node-icon active" : "node-icon"
    }
  }
}
</script>

<style lang="less" scoped>
.equipment-list-container {
  height: 100%;
  overflow: auto;
}

.list-title {
  font-size: 14px;
  color: var(--themeColor);
  align-items: center;
  display: flex;
  padding-bottom: 8px;
  margin-right: 19px;
  border-bottom: var(--border) solid 1px;

  span {
    font-weight: bold;
  }

  img.breaker-tree {
    width: 30px;
  }
}

.type-list {
  list-style: none;
}

.large-type {
  font-size: 14px;
  color: var(--fontColorTitle);
  margin: 4px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 10px 24px;
  border-radius: 5px;
  justify-content: flex-start;


  .type-left {
    display: flex;
    align-items: center;
  }

  &:hover {
    background: var(--themeColorAlpha10Per);
  }

  &.is-active {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per);
  }
}

.asset-icon {
  width: 14px;
  height: 14px;
  margin-right: 16px;
}

.type-name {
  flex: 0.75;
}

.type-number {
  flex: 0.2;

  .number {

    border-radius: 3px;
    background: var(--infoBtnColor);
    color: var(--fontColorTitle);
    padding: 3px 5px;

    &.is-active {
      background: var(--themeColor);
      color: var(--background1stLvContainer);
    }
  }
}

.node-icon {
  width: 16px;
  height: 16px;
  margin-right: 15px;
  color: var(--fontColorTitle);
  flex-shrink: 0;

  &.active {
    color: var(--themeColor);
  }
}
</style>

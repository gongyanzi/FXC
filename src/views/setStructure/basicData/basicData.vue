<template>
  <div class="basic-data">
    <iw-tree-collapse class="left-collpase">
      <div class="left-wrapper scrollWarrp">
        <div class="type-item" v-for="type in typeList" :key="type.id" :class="{active: type.id === activeType}"
             @click="activeType = type.id">
          <svg-icon :icon-class="type.icon" class-name="type-icon"/>
          <span>{{ type.label }}</span>
        </div>
      </div>
    </iw-tree-collapse>
    <div class="right-wrapper">
      <energy-type-data v-if="activeType === 'energy'"/>
      <room-types v-if="activeType === 'room'"/>
    </div>
  </div>
</template>

<script>
import EnergyTypeData from "./energyTypeData"
import RoomTypes from "./roomTypes"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"

export default {
  name: "basicData",
  components: {
    EnergyTypeData,
    RoomTypes,
    IwTreeCollapse
  },
  data() {
    return {
      typeList: [
        {id: "energy", label: "能源类型与分项", icon: "treeEnergy"},
        {id: "room", label: "房间类型", icon: "tree15"}
      ],
      activeType: "energy"
    }
  }
}
</script>

<style scoped lang="less">
.basic-data {
  display: flex;
  overflow: hidden;
  height: 100%;

  .left-collpase {
    width: 340px;
    flex-shrink: 0;
  }

  .left-wrapper {
    background: var(--background1stLvContainer);
    border-right: 1px solid var(--border);
    padding: 24px 16px;
    width: 100%;
    box-sizing: border-box;
    height: 100%;
    overflow: auto;

    .type-item {
      height: 40px;
      display: flex;
      align-items: center;
      font-size: 16px;
      line-height: 40px;
      color: var(--fontColorTitle);
      padding: 0 16px;
      border-radius: 8px;
      cursor: pointer;

      &.active {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
      }

      &:hover {
        background: var(--themeColorAlpha10Per);
      }

      .type-icon {
        width: 16px;
        height: 16px;
        margin-right: 8px;
      }

    }
  }

  .right-wrapper {
    background: var(--background1stLvContainer);
    border: 1px solid var(--border);
    margin: 16px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    width: 100%;
    padding: 16px;
  }
}

.no-data {
  color: var(--fontColorSecondary);
  font-size: 16px;
  margin: auto;
}
</style>

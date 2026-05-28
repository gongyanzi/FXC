<template>
  <div class="breaker-tree">
    <el-tree :props="treeProps" node-key="domainCode" :data="data" :indent="0">
    <span slot-scope="{ data: domain }" class="custom-tree-node" 
      :class="{'has-child': domain?.cateDomainTreeVoList?.length}">
       <span class="tree-label">
          <div class="svgPosition">
            <!-- <svg-icon :icon-class="domain.icon || getDomainIcon(domain.domainType)" class-name="node-icon"/> -->
            <svg-icon icon-class="tree12" class-name="node-icon"/>
            <span :class="['status-pot', getSpotClass(domain)]"/>
          </div>
          <p class="line"></p>
          <iw-tooltip class="domain-name-tooltip" :class="{online: isOnline(domain)}" 
            :content="domain?.domainName" placement="top-start">
            <span @dblclick.stop="handleDomainNameDoubleClick(domain)" class="domain-name">
              {{ domain?.domainName }}
            </span>
          </iw-tooltip>
         <span class="burdenType" v-if="domain?.burdenType">{{ domain.burdenType }}</span>
         <template v-if="isShowOpenCloseBtn(domain)">
           <span v-if="isLoadDomain(domain)" class="load-open-close"
           :class="openCloseMap[domain?.breakerState?.runningFlag || domain?.onlineSign]?.class">
             <svg-icon icon-class="status-open-close" class-name="load-control"/>
           </span>
           <span v-else class="breaker-open-close-btn" @click.stop="handleOpenClose(domain)"
            :class="openCloseMap[domain?.breakerState?.runningFlag || domain?.onlineSign]?.class">
            <svg-icon :icon-class="openCloseMap[domain?.breakerState?.runningFlag || domain?.onlineSign]?.icon || ''"
              class-name="openClose-icon"></svg-icon>
             {{ openCloseMap[domain?.breakerState?.runningFlag || domain?.onlineSign]?.name }}
           </span>
         </template>
        </span>
      </span>
    </el-tree>
  </div>
</template>

<script>
import {Tree} from "element-ui"
import {getDomainIcon} from "utils/domain"
import IwTooltip from "components/iw/iwTooltip.vue"
import {LOAD_DOMAIN, SUPPORT_MONITOR_DOMAINS, SUPPORT_OPEN_CLOSE_DOMAINS} from "utils/constants"

export default {
  name: "breakerTree",
  components: {
    elTree: Tree,
    IwTooltip
  },
  props: {
    data: Array
  },
  data() {
    return {
      treeProps: {children: "cateDomainTreeVoList"},
      openCloseMap: {
        0: {class: "open", name: "分闸", icon: "on-off-green"},
        1: {class: "close", name: "合闸", icon: "on-off-red"},
        3: {class: "open", name: "全分", icon: "on-off-green"},
        4: {class: "close", name: "常合", icon: "on-off-red"},
        5: {class: "close", name: "备合", icon: "on-off-red"},
        6: {class: "close", name: "S1合", icon: "on-off-red"},
        7: {class: "close", name: "S2合", icon: "on-off-red"},
        8: {class: "close", name: "S2合", icon: "on-off-red"}
      },
      isShowOpenClosedModal: false
    }
  },
  mounted(){},
  methods: {
    handleDomainNameDoubleClick(domain) {
      if (this.isSupportRealtimeMonitor(domain)) {
        this.$router.push({path: "/monitor/ele/monitoring", query: {domainCode: domain?.domainCode}})
      }
    },
    isSupportRealtimeMonitor(domain) {
      return SUPPORT_MONITOR_DOMAINS.includes(domain.domainType)
    },
    isShowOpenCloseBtn(domain) {
      return this.isSupportOpenAndClose(domain) && 
      (domain?.breakerState?.runningFlag || domain?.onlineSign) && this.isOnline(domain)
    },
    getNodeIcon(data) {
      return getDomainIcon(data.domainType)
    },
    getSpotClass(data) {
      return {limit: data?.eventType === 0, electricity: data?.eventType == 1, fault: data?.eventType === 2}
    },
    isSupportOpenAndClose(domain) {
      return SUPPORT_OPEN_CLOSE_DOMAINS.includes(domain.domainType) || this.isLoadDomain(domain)
    },
    isLoadDomain(domain) {
      return LOAD_DOMAIN.includes(domain?.domainType)
    },
    handleOpenClose(domain) {
      this.$emit("onBreakerOpenClose", domain)
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    isOnline(domain) {
      // return (domain?.breakerState?.linkFlag === "1" || domain?.onlineSign == 1)
      return (domain?.isOnLine == 1)
    }
  }
}
</script>

<style scoped lang="less">
@import "./breaekr-tree";

.svgPosition {
  position: relative;
  margin-right: 8px;
  display: flex;

  .node-icon {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    color: var(--fontColorTitle);
  }

  .status-pot {
    position: absolute;
    right: 0;
    top: 0;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;

    &.limit {
      background: #00D8C3;
    }

    &.electricity {
      background: #F2A230;
    }
    
    &.fault {
      background: #D92B38;
    }
  }
}

.tree-label {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  overflow: hidden;

  .domain-name-tooltip {
    font-size: 14px;
    font-weight: 400;
    line-height: 14px;
    color: var(--fontColorDisabled);

    &.online {
      color: var(--themeColor);
    }

    .domain-name {
      line-height: 20px;
    }
  }

  &:has(.breaker-open-close-btn), &:has(.load-open-close) {

    .burdenType {
      margin-right: 8px;
    }
  }

  .burdenType {
    font-size: 14px;
    color: var(--fontColorSecondary);
    line-height: 20px;
    height: 20px;
    border: 2px solid var(--topologyBorder);
    border-radius: 4px;
    padding: 0 6px;
    margin-left: 8px;
  }

  .load-open-close {
    margin: 0 0 0 auto;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 24px;

    &.open {
      background: #00D8C3;
    }

    &.close {
      background: #B8C2CC;
    }

    .load-control {
      width: 12px;
      height: 12px;
      color: #fff;
    }
  }

  .breaker-open-close-btn {
    width: 60px;
    height: 24px;
    font-weight: normal;
    border-radius: 4px;
    font-size: 12px;
    line-height: 12px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    flex-direction: row;
    justify-content: center;
    margin: 0 0 0 auto;
    flex-shrink: 0;

    .openClose-icon {
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }

    &.open {
      color: var(--decideButton);
      border: 1px solid var(--decideButton);
    }

    &.close {
      border: 1px solid var(--error);
      color: var(--error);
    }
  }
}
.line{
  width: 2px;
  height: 16px;
  background: var(--border);
  margin-right: 8px;
}
</style>

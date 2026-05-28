<template>
  <el-dialog :close-on-click-modal="false" class="dialogClass" title="管理监测板块" visible
             width="1200px" @close="$emit('cancel')">

    <div class="filters">
      <el-tabs v-model="activeGroup" class="tabs">
        <el-tab-pane v-for="tab in tabs" :key="tab.name" :label="` ${tab.label} (${cardsGroup[tab.name].length}) `"
                     :name="tab.name"/>
      </el-tabs>
      <el-input v-model="keywords" class="filter-input" clearable placeholder="请输入搜索内容"
                prefix-icon="el-icon-search"/>
    </div>
    <div class="cards-container">
      <div class="selectable-cards scrollWarrp">
        <div v-for="card in cardsGroup[activeGroup]" :key="card.i" class="unselected-card" @click="selectCard(card)">
          <manage-card-item :card="card"/>
        </div>
      </div>
      <div class="selected-cards">
        <span class="title">已选板块（{{ selectedCards.length }}）</span>
        <div ref="selectedWrapper" class="cards-wrapper scrollWarrp">
          <div v-for="card in selectedCards" :key="card.i" class="selected-card-item">
            <manage-card-item :card="card"/>
            <i class="el-icon-error delete-icon" @click="unselectCard(card.i)"/>
          </div>
        </div>
        <div class="btn-group">
          <el-button plain size="medium" @click="$emit('cancel')">取消</el-button>
          <el-button plain size="medium" type="primary" @click="submitToAdd">添加</el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import {Dialog, TabPane, Tabs} from "element-ui"
import {groupBy, find} from "lodash"
import ManageCardItem from "./manageCardItem"

const defaultCardGroup = {
  all: [],
  common: [],
  DY: [],
  ZY: []
}

export default {
  name: "manageCardsModal",
  components: {
    elDialog: Dialog,
    elTabs: Tabs,
    elTabPane: TabPane,
    ManageCardItem
  },
  props: {
    allCards: {
      type: Array
    },
    currentCards: {
      type: Array
    }
  },
  data() {
    return {
      activeGroup: "all",
      selectedCards: [],
      keywords: "",
      tabs: [{label: "全部", name: "all"},
        {label: "通用", name: "common"},
        {label: "低压", name: "DY"},
        {label: "中压", name: "ZY"}],
      cardsGroup: {...defaultCardGroup}
    }
  },
  mounted() {
    this.selectedCards = [...this.currentCards]
    this.groupCards()
  },
  computed: {},
  methods: {
    groupCards() {
      const allCards = this.allCards.filter(card => !find(this.selectedCards, {i: card.i}))
      const groupCards = groupBy(allCards, "type")
      this.cardsGroup = {...defaultCardGroup, ...groupCards, all: allCards}
    },
    submitToAdd() {
      if (!this.selectedCards.length) {
        this.$message.error({message: "请至少选择一张卡片", offset: 70})
      } else {
        this.$emit("submit", this.selectedCards)
      }
    },
    unselectCard(cardId) {
      this.selectedCards = this.selectedCards.filter(card => card.i !== cardId)
      this.groupCards()
    },
    selectCard(card) {
      this.selectedCards.push(card)
      this.groupCards()
      this.$nextTick(() => {
        this.$refs.selectedWrapper.scrollTop = this.$refs.selectedWrapper.scrollHeight
      })
    }
  }
}
</script>

<style lang="less" scoped>
.dialogClass {
  overflow: hidden;
}

/deep/ .el-dialog {

  .el-dialog__header {
    border-bottom: none;
    text-align: left;
    margin-left: 30px;
  }

  .el-dialog__body {
    //padding-bottom: 0;
    padding: 0;
  }
}

.filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #E5EAEF;
  margin: 0 30px;

  /deep/ .el-tabs__nav-wrap:after {
    background: none;
    height: 0;
  }

  /deep/ .el-tabs__nav {
    padding-bottom: 10px;
    padding-right: 20px;
  }

  /deep/ .el-tabs__header {
    margin-bottom: 0;
  }

  /deep/ .el-tabs__item {
    color: #778CA2;
  }

  .filter-input {
    width: 250px !important;
    margin-bottom: 10px;
  }
}

.cards-container {
  display: flex;
  height: 70vh;

  .selectable-cards {
    flex: 2;
    display: flex;
    flex-wrap: wrap;
    overflow-y: scroll;
    padding: 13px 0 13px 23px;

    .unselected-card {
      width: calc((100% - 41px) / 2);
      cursor: pointer;
    }
  }

  .selected-cards {
    flex: 1;
    border-left: 8px solid #F0F3F6;
    display: flex;
    flex-direction: column;

    .title {
      font-size: 16px;
      color: #222222;
      margin: 10px 0 3px 20px;
    }

    .cards-wrapper {
      flex: 1;
      overflow-y: scroll;
      padding: 2px 17px 0 13px;
      display: flex;
      flex-direction: column;
    }

    .btn-group {
      text-align: right;
      padding: 20px 30px 20px 0;
    }
  }
}

.manage-card-item {
  margin: 7px;
}

.selected-card-item {
  position: relative;
  height: 326px;
  flex-shrink: 0;

  .delete-icon {
    position: absolute;
    top: -2px;
    right: -2px;
    font-size: 20px;
    color: #FF3925;
    cursor: pointer;
  }
}
</style>

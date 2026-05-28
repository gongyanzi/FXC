<template>
  <el-dropdown class="dropdown" placement="bottom-start" @command="handleChange">
        <span class="dropdown-title">
          <span class="name">{{ name }}</span>
          <i class="el-icon-caret-bottom"/>
        </span>
    <el-dropdown-menu slot="dropdown" class="center-dropdown">
      <el-dropdown-item v-for="item in options" :key="item.value" :class="{'is-current': selected === item.value}"
                        :command="item.value">
        {{ item.name }}
      </el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script>
import {find} from "lodash"
import {Dropdown, DropdownItem, DropdownMenu} from "element-ui"

export default {
  name: "dropdown",
  props: {
    options: Array, // [{value: '03', name: '气'}]
    selected: String
  },
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem
  },
  computed: {
    name() {
      return find(this.options, ["value", this.selected]).name
    }
  },
  methods: {
    handleChange(command) {
      this.$emit("change", command)
    }
  }
}
</script>

<style lang="less" scoped>
.dropdown-title {
  font-size: 12px;
  color: #FFFFFF;
  cursor: pointer;

  .name {
    text-shadow: 0 0 5px #50e3c2;
  }

  .el-icon-caret-bottom {
    margin-left: 4px;
  }
}
</style>

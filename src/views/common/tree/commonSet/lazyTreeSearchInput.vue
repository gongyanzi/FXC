<template>
  <el-autocomplete v-model="input" :fetch-suggestions="handleSearch" @select="handleSelect" placeholder="请至少输入两个关键字进行搜索"
    suffix-icon="el-icon-search" :maxlength="30" clearable :trigger-on-focus="false" @blur="handleBlur" />
</template>

<script>
import {Autocomplete} from "element-ui"
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"

export default {
  name: "lazyTreeSearchInput",
  components: {
    elAutocomplete: Autocomplete
  },
  props: {
    auth: Boolean, // 搜索结果是否受数据权限影响
    apiUrl: {
      type: String,
      default: "fuzzyQueryDomainList"
    }
  },
  data() {
    return {
      input: "",
      searchResult: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleSearch(queryString, cb) {
      if (queryString?.length <= 1) {
        cb(this.searchResult || [])
      } else {
        this.cancelRequest(api[this.apiUrl].url)
        http(api[this.apiUrl], {auth: this.auth, projectId: this.getStationCode, keyword: queryString})
          .then(res => this.searchResult = res?.map(item => ({...item, value: item.domainName})) || [])
          .catch(() => this.searchResult = [])
          .finally(() => cb(this.searchResult))
      }
    },
    handleSelect(item) {
      this.$emit("select", item)
      this.searchResult = []
      this.input = ""
    },
    handleBlur() {
    }
  }
}
</script>

<style scoped lang="less">

</style>

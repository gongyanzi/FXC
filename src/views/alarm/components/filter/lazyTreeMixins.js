import {mapGetters, mapMutations} from "vuex"
import api from "api"
import http from "http"

export default {
  data() {
    return{
      treeLocateApi: api.operateDomainLocateTree,
      selectTreeLoading: false,
      treeProps: {children: "cateDomainTreeVoList", label: "label"}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadTreeNode(node, resolve) {
      console.log("====loadTreeNode")
      if (node?.data?.cateDomainTreeVoList?.length) {
        resolve(node.data.cateDomainTreeVoList)
      } else {
        let isRootDomain = node?.level === 0
        const domainCode = isRootDomain ? -1 : node?.data?.domainCode
        http(api.loadOperateDomainTreeLazy, {projectId: this.getStationCode, domainCode})
          .then(res => {
            resolve(res || [])
            if (isRootDomain) {
              this.$nextTick(() => {
                const selectTreeRef =  this.$refs.treeSelect?.[0] || this.$refs.treeSelect
                selectTreeRef?.expandTreeNode?.(res?.[0]?.domainCode)
              })
            }
          })
          .catch(() => resolve([]))
      }
    },
    searchTree(query, resolve) {
      if (query?.length <= 1) {
        resolve?.([])
      } else {
        this.selectTreeLoading = true
        this.cancelRequest(api.operateDomainLazySearch.url)
        http(api.operateDomainLazySearch, {auth: true, projectId: this.getStationCode, keyword: query})
          .then(res => resolve?.(res || []))
          .catch(() => resolve?.([]))
          .finally(() => this.selectTreeLoading = false)
      }
    }
  }
}

import http from "http"

export default {
  props: {
    domain: {}
  },
  methods: {
    handleUnbind(item, callback, queryType) {
      this.isOperating = true
      if (item) {
        this.handleBatchUnbind([item], callback, "解绑设备成功", queryType)
      } else {
        this.isOperating = false
      }
    },
    handleBatchUnbind(breakers, callback, successMsg = "批量解绑设备成功", queryType) {
      if (breakers?.length) {
        http(this.apiMap?.batchUnbind, {
          relationIds: breakers.map(({id}) => id).join(","),
          queryType: queryType
        })
          .then(() => {
            this.$message({type: "success", message: successMsg})
            if (callback) {
              callback()
            }
          }).finally(() => {
            this.isOperating = false
          })
      } else {
        this.isOperating = false
      }
    },
    handleBind(breaker, callback, queryType) {
      if (breaker) {
        this.handleBatchBind([breaker], callback, "绑定设备成功", queryType)
      } else {
        this.isOperating = false
      }
    },
    handleBatchBind(breakers, callback, successMsg = "批量绑定设备成功", queryType) {
      if (breakers?.length) {
        const relations = breakers.map(breaker => ({...breaker, domainCode: this.domain.domainCode}))
        let data = {}
        if (queryType) {
          data = {
            relations: relations,
            queryType: queryType
          }
        } else {
          data = relations
        }
        http(this.apiMap?.bathBind, data)
          .then(() => {
            this.$message({type: "success", message: successMsg})
            if (callback) {
              console.log("call callback")
              callback()
            }
          }).finally(() => {
            this.isOperating = false
          })
      } else {
        this.isOperating = false
      }
    }
  }
}

<template>
  <div class="warrp">
    <div class="tabs">
      <slot name="tabs">
      </slot>
    </div>
    <div class="search_box">
      <div class="search">
        <slot name="search"></slot>
      </div>
      <div class="created">
        <slot name="created"></slot>
      </div>
    </div>
    <div class="warrp_content">
      <div class="table-container">
        <slot name="table"></slot>
      </div>
      <slot name="pagination"></slot>
    </div>
  </div>
</template>
<script>
export default {
}
</script>
<style lang="less" scoped>
.butted {
  margin-bottom: 10px;
}

.warrp {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  .search_box {
    width: 100%;
    // padding-left: 10px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    // margin: 10px;

    .search {
      // flex: 0.9;
      width: 100%;
      .no_margin {
        margin-bottom: 8px !important;
      }

      /deep/ .el-form-item {
        margin-bottom: 0;
      }
    }

    .created {
      // flex: 0.1;
      display: flex;
      justify-content: center;
      /deep/.el-button{
        vertical-align: middle;
        padding: 12px 17px;
        img{
          width: 12px;
          margin-right: 5px;
          vertical-align: middle;
        }
      }
    }
  }

  .warrp_content {
    margin-top: 24px;
    border-radius: 0 0 8px 8px;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .table-container {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border-radius: 16px;
    }

    /deep/ .el-table {
      margin-bottom: 24px;
    }
  }
}
</style>

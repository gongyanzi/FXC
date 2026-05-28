<template>
  <div class="form_container">
    <custom-form></custom-form>
  </div>
</template>
<script>
import customForm from "./customForm/index.vue"
export default{
  components: {
    customForm
  }
}
</script>
<style scoped lang="less">
  .form_container{
    padding: 16px;
    height: 100%;
  }
</style>

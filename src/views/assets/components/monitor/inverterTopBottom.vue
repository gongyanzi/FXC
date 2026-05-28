<template>
  <div class="inverter-content">
    <p class="top-title">
      控制面板
    </p>
    <div class="btn-content">
      <div class="btn-content-item" @click="handleControl(item)" v-for="item in btnList" :key="item.name">
        <svg-icon :icon-class="item.icon" class-name="name-icon"></svg-icon>
        {{item.name}}
      </div>
    </div>
  </div>
</template>

<script>
export default{
  name: "inverterTopBottom",
  data() {
    return {
      btnList: [
        {name: "正转", icon: "inverter-zz", key: "3"},
        {name: "反转", icon: "inverter-fz", key: "4"},
        {name: "停机", icon: "inverter-tj", key: "7"},
        {name: "正转点动", icon: "inverter-zzdd", key: "5"},
        {name: "反转点动", icon: "inverter-fzdd", key: "6"},
        {name: "点动停止", icon: "inverter-ddtz", key: "10"},
        {name: "故障复位", icon: "inverter-gzfw", key: "9"},
        {name: "参数设置", icon: "inverter-cssz", key: ""},
        {name: "自由停机", icon: "inverter-zytj", key: "8"}
      ]
    }
  },
  methods: {
    handleControl(item){
      if(item.key == ""){
        this.$emit("showSetControl")
      }else{
        this.$emit("singleControl", item)
      }
    }
  }
}

</script>

<style lang="less" scoped>
.inverter-content{
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 271px;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  border: 2px solid var(--border);
  padding: 24px;
  margin-left: 15px;
  
  .top-title{
    font-size: 16px;
    font-weight: 600;
    color: var(--fontColorTitle);
    line-height: 16px;
    padding-bottom: 20px;
  }
  .btn-content{
    display: flex;
    flex-wrap: wrap;
    &-item{
      width: 32%;
      height: 57px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(180deg, var(--border) 0%, var(--background1stLvContainer) 100%);
      box-shadow: 0px -2px 2px 0px var(--energyProgressBg), 0px 2px 3px 0px var(--background1stLvContainer),
        inset -10px -6px 3px 0px var(--energyProgressBg), inset 10px 6px 3px 0px var(--background1stLvContainer);
      border-radius: 8px;
      border: 1px solid var(--energyProgressBg);
      margin-right: 2%;
      margin-bottom: 2%;
      cursor: pointer;
      &:nth-child(3n){
        margin-right: 0;
      }

      .name-icon{
        width: 18px;
        height: 18px;
        margin-right: 7px;
      }
    }
  }
}
</style>

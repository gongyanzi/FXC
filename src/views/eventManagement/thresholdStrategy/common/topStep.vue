<template>
  <div class="step-content">
    <div class="step-content-item" v-for="(item,index) in list" :key="index" @click="handleActive(index)">
      <!-- <svg-icon :icon-class="getIconName(index)" :class-name="getIconClass(index)"></svg-icon> -->
      <div v-if="index > 0" :class="['step-bg-line',(index+1)==active&&'active',(index+1)<active&&'success']"></div>
      <div class="item-content">
        <div v-if="(index+1)>=active" :class="['step-icon',(index+1)==active&&'active',(index+1)<active&&'success']" >
          <div :class="['step-icon__inner',(index+1)==active&&'active',(index+1)<active&&'success']">
            {{index+1}}
          </div>
        </div>
        <svg-icon v-else icon-class="stepSuccess" class-name="stepSuccess"></svg-icon>
        <div :class="['text',(index+1)==active&&'active']">{{item.name}}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "topSteps",
  props: {
    active: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      list: [
        {
          name: "基本信息"
        },
        {
          name: "选择监控对象"
        },
        {
          name: "设置报警阈值"
        },
        {
          name: "配置完成"
        }
      ]
    }
  },
  methods: {
    getIconName(index){
      return index == 1 || index == 2 ? "step2" : index == 0 ? "step1" : "step3"
    },
    getIconClass(index){
      return (index + 1) != this.active ? "step-bg-icon" : "step-bg-icon active"
    },
    handleActive(val){
      this.$emit("setActive", val)
    }
  }
}
</script>

<style SvgIcon lang="less" scoped>
.step-content{
  width: 100%;
  display: flex;
  align-items: center;
  
  &-item{
    // flex: 1;
    width: 360px;
    display: flex;
    align-items: center;
    height: 72px;
    .step-bg-icon{
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      color: var(--background1stLvContainer);
      &.active{
        color: var(--themeColor);
      }
    }
    .step-bg-line{
      width: 340px;
      height: 2px;
      margin-left: 14px;
      // background: var(--border);
      border: 1px dashed var(--border);

      &.active{
        // background: var(--themeColor);
        border: 1px dashed var(--border);
      }
      &.success{
        // background: var(--themeColor);
        border: 1px dashed var(--border);
      }
    }
    .item-content{
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: right;
      z-index: 1;
      .step-icon{
        z-index: 1;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        width: 32px;
        height: 32px;
        line-height: 32px;
        font-size: 20px;
        box-sizing: border-box;
        transition: .15s ease-out;
        border-radius: 50%;
        border: 1px solid var(--themeColor);
        &.active{
          background: var(--background1stLvContainer);
        }
        &.success{
          background: var(--background1stLvContainer);
          border: none;
        }
        &__inner{
          color:var(--themeColor);
          .success-icon{
            font-size: 22px;
          }
          &.active{
            color: var(--themeColor);
          }
          &.success{
            color: var(--themeColor);
            width: 32px;
            height: 32px;
            line-height: 32px;
            border-radius: 50%;
            text-align: center;
            border: 1px solid var(--themeColor);
          }
        }
      }

      .text{
        margin-left: 10px;
        font-size: 20px;
        color: var(--fontColorTitle);
        &.active{
          color: var(--themeColor);
        }
      }
    }
  }
}
.step-content-item{
  cursor: pointer
}
.step-content-item:last-child{
  .item-content{
    width: 58%;
  }
}
.stepSuccess{
  width: 32px;
  height: 32px;
}
</style>

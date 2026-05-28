<template>
  <div class="listBox" style="height:100%;width:100%">
    <div v-for="(item, index) in listData" :key="index" class="listOne">
      <div>{{ item.name }}</div>
      <div>
        <img :src="$loadImg('/icon/' + item.icon)">
        <span class="marks">{{ analysisData[item.key] }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {

  data() {
    return {
      listData: [
        {
          name: "检测次数",
          icon: "smartIcon1.png",
          key: "机械特性总次数"
        },
        {
          name: "分闸时间",
          icon: "smartIcon2.png",
          key: "分闸时间"
        },
        {
          name: "分闸电流",
          icon: "smartIcon3.png",
          key: "分闸峰值电流"
        },
        {
          name: "分闸速度",
          icon: "smartIcon4.png",
          key: "分闸速度"
        },
        {
          name: "开距",
          icon: "smartIcon5.png",
          key: "分闸触头开距"
        },
        {
          name: "录波序号",
          icon: "smartIcon6.png",
          key: "机械特性录波序号"
        },
        {
          name: "合闸时间",
          icon: "smartIcon7.png",
          key: "合闸时间"
        },
        {
          name: "合闸电流",
          icon: "smartIcon8.png",
          key: "合闸峰值电流"
        },
        {
          name: "合闸速度",
          icon: "smartIcon9.png",
          key: "合闸速度"
        },
        {
          name: "开距",
          icon: "smartIcon10.png",
          key: "触头开距"
        }
      ]
    }
  },
  mounted() {
  },
  components: {},
  props: {
    analysisData: {
      type: Object
    }
  },
  watch: {},
  methods: {}
}
</script>
<style lang="less" scoped>
.listBox {
  margin: 30px 20px;
}

.listOne {
  display: inline-block;
  width: 20%;
  margin-bottom: 30px;
  line-height: 4rem;
  vertical-align: middle;

  > div {
    color: #778CA2;
    font-size: 1.4rem;
  }

  img {
    width: 30px;
    vertical-align: middle;
  }
}

.marks {
  font-weight: bold;
  color: #222;
  font-size: 1.8rem;
  margin-left: 5px;
  vertical-align: middle
}
</style>

<template>
    <div class="screenBox">
        <div class="tops">
            <div class="t-left" @click="clickRoute">
                <div class="titles">
                    <img src="../../../assets/dark/center//route.png" alt="">
                    驾驶舱
                </div>
                <div class="eng">COCKPIT</div>
            </div>
            <img  class="t-right" src="../../../assets/dark/center/screen1.png" />
        </div>
        <img class="segmentate" src="../../../assets/dark/center/segmentate.png" alt="">
        <div class="energyCost">
            <div class="energys">{{cockpitData?.totalEnergy??"--"}}{{cockpitData?.totalEnergyUnit??""}}
                <span>总能耗（当月）</span>
            </div>
            <div class="energys energys1">{{cockpitData?.totalCharge??"--"}}
                <span>总费用（当月）</span>
            </div>
        </div>
        <div class="carbonEmission">
            <div class="carbon">
                <span class="title">当月累计碳排放量</span>
                <span class="number">
                    {{cockpitData?.carbonEmission??"--"}}
                    {{cockpitData?.emissionTotalUnit??""}}
                </span>
            </div>
            <div class="carbon carbon1">
                <span class="title">当月累计碳减排量</span>
                <span class="number">
                    {{cockpitData?.carbonReduction??"--"}}
                    {{cockpitData?.reduceEmissionTotalUnit??''}}
                </span>
            </div>
        </div>
    </div>
</template>
<script>
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default{
  data(){
    return {
      cockpitData: {},
      
      timer: null
    }
  },
  created(){
    this.getCockpit()
    this.timer = setInterval(()=>{
      this.getCockpit()
    }, 300000)
  },
  destroyed(){
    clearInterval(this.timer)
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    getCockpit(){
      http(api.cockpitData, {projectId: this.getStationCode}).then(res=>{
        this.cockpitData = res
      })
    },
    clickRoute(){
      this.$emit("clickRout", "/homeCenter")
    }
  }
}
</script>
<style lang="less" scoped>
.screenBox{
    width: 100%;
    height:  calc(100% - 80px);
    background: url("../../../assets/dark/center/screenBox.png") no-repeat;
    background-size: 100% 100%;
    padding: 35px 45px;
    .tops{
        width: 100%;
        height: 160px;
        display: flex;
        justify-content: space-between;
        position: relative;
        .t-left{
            margin-top: 40px;
            cursor: pointer;
            .titles{
                width: 261px;
                height: 60px;
                line-height: 60px;
                background: url(../../../assets//dark/center/titleBg.png) no-repeat;
                background-size: 100% 100%;
                font-size: 32px;
                color: #fff;
                img{
                    width: 50px;
                    height: 50px;
                    vertical-align: middle;
                    margin-left: -10px;
                }
            }
            .eng{
                font-size: 12px;
                color: var(--fontColorSecondary);
                margin: 25px 0 0 55px;
            }
        }
        .t-right{
      width: 150px;
      height: 150px;
            position: absolute;
            right: 0;
        }
    }
    .segmentate{
        width: 100%;
        height: 5px;
    }
    .energyCost{
        display: flex;
        justify-content: space-between;
        margin-top: 10px;
        .energys{
            width: 176px;
            height: 176px;
            background: url(../../../assets/dark/center/cockpit1.png) no-repeat;
            background-size: 100% 100%;
            font-size: 20px;
            // padding-left: 20%;
            text-align: center;
            line-height: 170px;
            color: #fff;
            font-style: italic;
            position: relative;
            span{
                display: inline-block;
                width: 100px;
                font-size: 14px;
                position: absolute;
                bottom: -60px;
                left: 50px;
                color: var(--fontColorSecondary);
            }
        }
         .energys1{
            background: url(../../../assets/dark/center/cockpit2.png) no-repeat;
        }
    }
    .carbonEmission{
        display: flex;
        flex-direction: column;
        margin-top: 10px;
        .carbon{
            width: 100%;
            max-width: 346px;
            height: 74px; 
            background: url(../../../assets/dark/center/cockpit3.png) no-repeat;
            background-size: 100% 100%;
            margin-top: 30px;
            line-height: 74px;
            position: relative;
            .title{
                font-size: 14px;
                color: var(--fontColorSecondary);
                padding-left: 80px;
            }
            .number{
                font-size: 22px;
                color: #fff;
                position: absolute;
                right: 0;
            }
        }
        .carbon1{
            background: url(../../../assets/dark/center/cockpit4.png) no-repeat;
        }
    }
}
</style>

<template>
  <div class="theme-dropdown">
    <iw-drawer title="参数设置" :visible.sync="isShoweDrawer" :size="400">
      <div class="drawer-container">
        <el-form  label-position="top" inline :model="modelData" class="saveForm"  ref="modelData">
          <el-form-item
            v-for="(item, index) in formData"
            :key="index+item.pointCode" 
            :prop="'_'+item.pointCode"
            :rules="{required:true,message:'请输入'+item.pointAlias,trigger:'blur'}"
            :label="getItemLabel(item)">
            <el-select clearable v-if="item.pointValueType=='select'"
              v-model.trim="modelData[item.value]" placeholder="请输入">
              <el-option
                v-for="ite in item.iotDictVOS"
                :key="ite.code"
                :label="ite.name"
                :value="ite.code">
              </el-option>
            </el-select>
            <el-input v-else :type="item.pointValueType" placeholder="请输入"
              maxlength="30" v-model.trim="modelData[item.value]"></el-input>
          </el-form-item>
          <!-- <el-form-item label="设定频率(Hz)" prop="_2001">
            <el-input v-model.trim="modelData._2001" :step="0.01"
                  :oninput="inputLimit" type="number" placeholder="请输入" :maxlength="30"></el-input>
          </el-form-item> -->
        </el-form>
      </div>
      <template slot="footer">
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </iw-drawer>
  </div>
</template>

<script>
import IwDrawer from "../../../../components/iw/iwDrawer"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {has} from "lodash"

export default {
  name: "inverterSetModel",
  inject: ["domain"],
  components: {
    IwDrawer
  },
  data() {
    return {
      specOptions: [
        {
          label: "转矩控制",
          value: "4"
        },
        {
          label: "速度控制",
          value: "0"
        }
      ],
      isShoweDrawer: false,
      formData: [],
      modelData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    inputLimit() {
      // eslint-disable-next-line no-useless-escape,max-len
      let text = "if(!/^[0-9\.]+$/.test(value))value='';if(value.indexOf('.')>0){value=value.slice(0,value.indexOf('.')+3)};if((value[0] == 0 && value[1] > 0) || value == '00')value=value.slice(1)"
      return text
    }
  },
  created(){
    this.getFormData()
  },
  methods: {
    getItemLabel(item){
      return item.pointAlias + (item.pointUnit ? "(" + item.pointUnit + ")" : "")
    },
    getFormData(){
      http(api.queryParameterSettingsPointInfo, {breakerCode: this.domain.breakerCode,
        projectId: this.getStationCode}).then(res => {
        const modelRes = res
        modelRes.forEach((item)=>{
          this.$set(this.modelData, "_" + item.pointCode, "")
          item.value = "_" + item.pointCode
        })
        this.formData = modelRes
      })
    },
    initSetting() {
      http(api.getBreakerBPQPointInfo, {breakerCode: this.domain.breakerCode}).then(res=>{
        res.map(item => {
          const hasPro = has(this.modelData, "_" + item.pointCode)
          if(hasPro){
            this.modelData["_" + item.pointCode] = item.numValue
          }
        })
      })
    },
    submitForm(){
      this.$refs["modelData"].validate((valid) => {
        if (valid) {
          this.handleConfirm()
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    handleConfirm() {
      let keyArr = []
      for( let item in this.modelData ){
        keyArr.push(item)
      }
      let pointValueList = []
      keyArr.forEach(item => {
        let data = {
          pointCode: item.slice(1),
          numValue: this.modelData[item]
        }
        pointValueList.push(data)
      })
      let data = {
        breakerCode: this.domain.breakerCode,
        pointValueList: pointValueList
      }
      http(api.modifyAndIssuedValueToDataCenter, data).then( () => {
        this.$message.success("操作成功")
        this.closeDrawer()
        this.$emit("setBpqParameter")
      } )
      // const {theme, themeColor: systemColor, navColor: navigationColor} = this
      // http(api.modifyTheme, {theme, systemColor, navigationColor})
      // .then(() => {
      // })

    },
    resetData(){
      for(let item in this.modelData){
        this.modelData[item] = "" 
      }
    },
    closeDrawer() {
      this.resetData()
      this.isShoweDrawer = false
    },
    showDrawer() {
      this.initSetting()
      this.isShoweDrawer = true
      this.$nextTick(()=>{
        this.$refs["modelData"].resetFields()
      })
    },
    changeTheme(theme) {
      this.theme = theme
    },
    changeThemeColor(color) {
      this.themeColor = color
    },
    changeNavColor(color) {
      this.navColor = color
    }
  }
}
</script>

<style scoped lang="less">
.theme-dropdown {
  //height: 35px;
  //width: 30px;
  //margin-top: 5px;
  //border-radius: 3px;
  //display: inline-flex;
  //align-items: center;
  //justify-content: center;
  //cursor: pointer;
}

.theme-dropdown:hover {
  // background: rgba(255, 255, 255, 0.2);
}

/deep/ .el-drawer__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .drawer-footer {
    text-align: center;
  }
}

.el-button--primary {
    color: #FFF;
    background-color: var(--themeColor);
    border-color: var(--themeColorHover)
}
.saveForm {
  display: flex;
  flex-wrap: wrap;

  // border: 1px solid red;
  .el-form-item {
    width: 40%;
    margin-bottom: 10px;
    margin-right: 9%;

    &__label{
      font-weight: bold;
    }

    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }
  }
}
</style>


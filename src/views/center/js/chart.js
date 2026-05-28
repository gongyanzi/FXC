import {get} from "lodash"
import {formatUiValue} from "../../../utils"
import {getCommonAxisX} from "../../../components/charts/chart"
import {getHomeCenterAxisYWithUnit} from "view/homeCenter/js/chart"

export const getCenterTooltip = (unit, trigger = "axis",
  textColor = "#fff",
  axisLineColor = document.documentElement.style.getPropertyValue("--fontColorRegular")) => {
  return ({
    trigger,
    extraCssText: "z-index:1000; padding:5px 15px",
    textStyle: {
      fontSize: 12,
      color: textColor
    },
    axisPointer: {
      lineStyle: {
        color: axisLineColor
      }
    },
    appendToBody: false,
    confine: true,
    borderColor: "rgba(0,0,0,0.5)",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderWidth: 1,
    formatter: function (params) {
      let relVal = "<div style='text-align:left; position: relative;'>"
      if (!params.length && trigger === "item") {
        const label = params.name ? params.name + " : " : ""
        relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color: " + params.color + ";'></span>" + label + params.value + unit + "<br>"
      } else {
        let name = ""
        let tooltipTitle = get(params, "[0].data.tooltipTitle")
        if (tooltipTitle) {
          name = tooltipTitle
        } else {
          name = get(params, "[0].name")
        }
        if (name) {
          relVal += `<span></span>${name}<br/>`
        }
        for (let i = 0, l = params.length; i < l; i++) {
          let param = params[i]
          let markColor = param.color
          if (markColor && markColor.colorStops) {
            const colorStops = markColor.colorStops
            const colorObj = colorStops[Math.floor(colorStops.length / 2)]
            markColor = colorObj ? colorObj.color : ""
          }
          const label = param.seriesName ? (param.seriesName + " : ") : ""
          const data = param.data instanceof Object ? (param.data.tooltipValue ? param.data.tooltipValue : param.data.value) : param.data
          relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color: " + markColor + ";'></span>" + label + formatUiValue(data) + unit + "<br>"
        }
      }
      relVal += "</div>"
      return relVal
    }
  })
}

export const getCenterAxisY = (name, position = "left") => {
  const axis = getHomeCenterAxisYWithUnit(name, position)
  axis.splitLine.show = true
  axis.axisLabel.color = "rgba(216,240,255,0.6)"
  axis.nameTextStyle.color = "rgba(216,240,255,0.6)"
  axis.axisLine.show = false
  axis.splitLine.lineStyle.color = document.documentElement.style.getPropertyValue("--centerPageChartSplitLine")
  axis.splitLine.lineStyle.type = "dashed"
  return axis
}

export const getCenterAxisX = (data, showSplitLine) => {
  const xAxis = getCommonAxisX(data, showSplitLine)
  xAxis.axisLabel.margin = 12
  xAxis.axisLabel.color = "rgba(216,240,255,0.8)"
  xAxis.axisLine.show = false
  xAxis.axisLine.lineStyle.color = document.documentElement.style.getPropertyValue("--centerPageChartAxis")
  xAxis.axisPointer.type = "shadow"
  return xAxis
}

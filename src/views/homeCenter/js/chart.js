import {getCommonAxisX, getCommonAxisY, getCommonAxisYWithUnit} from "../../../components/charts/chart"

export const getHomeCenterAxisY = (name) => {
  const axisY = getCommonAxisY(name, [0, 8, 0, -25], true)
  axisY.axisLine.show = false
  axisY.splitLine.lineStyle.type = "dashed"
  return axisY
}

export const getHomeCenterAxisYWithUnit = (unit, position = "left") => {
  const axisY = getCommonAxisYWithUnit(unit, position)
  axisY.splitLine.show = true
  axisY.axisLine.show = false
  axisY.splitLine.lineStyle.type = "dashed"
  return axisY
}

export const getHomeCenterAxisX = (data) => {
  const xAxis = getCommonAxisX(data, false)
  xAxis.axisLabel.margin = 12
  xAxis.axisLine.show = false
  xAxis.axisPointer.type = "shadow"
  return xAxis
}

export const getNoThemeCommonAxisX = (data, showSplitLine, boundaryGap = ["10%", "10%"], type = "category") => {
  return {
    type: type,
    data: data,
    axisLine: {
      lineStyle: {
        color: "#3F4D5F"
      }
    },
    boundaryGap,
    axisLabel: {
      color: "#3F4D5F",
      width: 70,
      overflow: "break"
      
    },
    axisTick: {
      show: false
    },
    axisPointer: {
      show: true,
      shadowStyle: {
        color: "rgba(255, 255, 255, 0.05)"
      },
      label: {
        show: false
      },
      lineStyle: {
        type: "solid",
        width: 2,
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [{offset: 0, color: "rgba(200,210,220,0)"},
            {offset: 0.52, color: "#A7B7C7"},
            {offset: 1, color: "rgba(167,183,199,0)"}]
        }
      }
    },
    splitLine: {
      show: showSplitLine,
      lineStyle: {
        type: "dashed",
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops:
            [{offset: 0, color: "rgba(229, 234, 239, 0.07)"},
              {offset: 1, color: document.documentElement.style.getPropertyValue("--border")}]
        }
      }
    }
  }
}

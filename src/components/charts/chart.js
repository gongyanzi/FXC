import {get, map, isObject, isNil} from "lodash"
import {formatUiValue} from "utils"
import Vue from "vue"
import {isNumber} from "utils/rules"
import {toThousands} from "utils/numberUtils"

export const getCommonTooltip = (unit, trigger = "axis",
  textColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  axisLineColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  borderColor = document.documentElement.style.getPropertyValue("--border"), backColor) => {
  return ({
    trigger,
    hideDelay: 10,
    extraCssText: "z-index:1000; padding:5px 15px;box-shadow: 0 0 3px var(--boxShadow)",
    textStyle: {
      fontSize: 12,
      color: textColor
    },
    appendToBody: false,
    confine: true,
    axisPointer: {
      lineStyle: {
        color: axisLineColor
      }
    },
    backgroundColor: backColor ? backColor : document.documentElement.style.getPropertyValue("--background1stLvContainer"),
    borderColor: borderColor,
    borderWidth: 1,
    formatter: function (params) {
      if(params?.data?.isHide){
        return ""
      }
      let relVal = "<div style='text-align:left; position: relative;'>"
      if (!params.length && trigger === "item") {
        const label = params.name ? params.name + " : " : ""
        const data = params.data instanceof Object ? (params.data.tooltipValue ? params.data.tooltipValue : params.data.value) : params.data
        relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color: " + params.color + ";'></span>" + label + data + unit + "<br>"
      } else if(params.length && trigger === "item"){
        return ""
      } else {
        let name = ""
        let tooltipTitle = get(params, "[0].data.tooltipTitle")
        if (tooltipTitle) {
          name = tooltipTitle
        } else {
          name = get(params, "[0].name")
        }
        if (name) {
          relVal += `<span>${name}</span><br/>`
        }
        for (let i = 0, l = params.length; i < l; i++) {
          // console.log(params[i], "aea")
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

// eslint-disable-next-line no-unused-vars
export const getCommonAxisY = (name, nameTextPadding = [0, 8, 0, -25], showSplitLine, align = "right", axisLine = true, color, border) => (
  {
    type: "value",
    name: name,
    nameLocation: "end",
    nameTextStyle: {
      align: align,
      fontSize: 12,
      color: color ? color : document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      padding: nameTextPadding
    },
    axisLine: {
      show: axisLine,
      lineStyle: {
        color: border || document.documentElement.style.getPropertyValue("--border")
      }
    },
    axisLabel: {
      color: color ? color : document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      fontSize: 12,
      formatter: function (value) {
        if (typeof value === "number" && value % 1 !== 0) {
          // return value.toFixed(1) // 保留两位小数
          return value // 保留两位小数
        } else{
          return value
        }
      }
      // width: 45,
      // overflow: 'break'
    },
    axisTick: {
      show: false
    },
    splitNumber: 4,
    splitLine: {
      show: showSplitLine,
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--border"),
        type: "dashed"
      }
    }
  }
)
// eslint-disable-next-line no-unused-vars
export const getTranscveseCommonAxisY = (unit, data, nameTextPadding = [0, 8, 0, -25], showSplitLine, align = "right") => (
  {
    name: unit,
    data: data,
    inverse: true,
    nameLocation: "end",
    nameTextStyle: {
      align: align,
      fontSize: 12,
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      padding: nameTextPadding
    },
    axisLine: {
      show: false,
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--border")
      }
    },
    axisLabel: {
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      fontSize: 12
      // width: 40,
      // overflow: "break"
    },
    axisTick: {
      show: false
    },
    splitNumber: 5,
    splitLine: {
      show: showSplitLine,
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--border"),
        type: "dashed"
      }
    }
  }
)

// 适配单位长度的Y轴，适配前提：grid containLabel: true
export const getCommonAxisYWithUnit = (unit, position = "left") => {
  const isLeft = position === "left"
  const nameTextPadding = isLeft ? [0, 8, 0, -25] : [0, -20, 0, 8]
  const axisY = getCommonAxisY(unit, nameTextPadding, false)
  axisY.axisLabel.formatter = (value) => {
    if (value == 0) {
      return isLeft ? `{unit|${unit}}{value|${value}}` : `{value|${value}}{unit|${unit}}`
    }
    return isNumber(value) ? toThousands(value) : value
  }
  axisY.axisLabel.rich = {
    unit: {
      color: "transparent",
      padding: isLeft ? [0, -4, 0, 0] : [0, 0, 0, -4]
    }
  }
  return {...axisY, position}
}

export const getCommonAxisX = (data, showSplitLine, boundaryGap = ["10%", "10%"], type = "category") => (
  {
    type: type,
    data: data,
    axisLine: {
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--border")
      }
    },
    boundaryGap,
    axisLabel: {
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      width: 70,
      overflow: "break"
      
    },
    axisTick: {
      show: false
    },
    axisPointer: {
      show: true,
      shadowStyle: {
        color: document.documentElement.style.getPropertyValue("--shadowPointerColor")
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
)
export const getTranscveseCommonAxisX = (data, showSplitLine, boundaryGap = ["0", "10%"], interval) => (
  {
    axisLine: {
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--border")
      }
    },
    boundaryGap,
    axisLabel: {
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      width: 40,
      formatter(value, index){
        if(interval){
          if(index % interval === 0){
            return value
          }else{
            return ""
          }
        }else{
          return value
        }
        
      }
      // overflow: "break"
    },
    axisTick: {
      show: false
    },
    axisPointer: {
      show: true,
      shadowStyle: {
        color: document.documentElement.style.getPropertyValue("--shadowPointerColor")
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
            {offset: 0.52, color: "rgba(167,183,199,0.5"},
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
            [{offset: 0, color: "rgba(127, 131, 139, 0.07)"},
              {offset: 1, color: "rgba(49,59,74,1)"}]
        }
      }
    }
  }
)
export const getTranscveseDataZoom = () => ( 
  {
    type: "slider",
    backgroundColor: "transparent",
    brushSelect: false,
    width: 7,
    maxValueSpan: 4,
    yAxisIndex: [0],
    startValue: 0, //滚动条的起始位置
    endValue: 4, //滚动条的截止位置（按比例分割你的柱状图x轴长度）
    height: "90%", // 组件高度
    left: "96%", // 左边的距离
    handleSize: 0,
    handleStyle: {
      color: "transparent",
      borderColor: "transparent",
      borderWidth: 0,
      opacity: 0
    },
    fillerColor: "transparent",
    borderColor: "transparent",
    showDetail: false,
    realtime: true,
    dataBackground: {
      areaStyle: {
        opacity: 0,
        color: "transparent"
      },
      lineStyle: {
        color: "transparent"
      }
    }

  }
)
export const downloadCanvasAsImg = (canvas, filename) => {
  if (canvas) {
    let url = canvas.toDataURL("image/png")
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", filename)
    link.click()
  }
}

export const isSinglePoint = (preValue, value, latterValue) => !isNil(value) && isNil(preValue) && isNil(latterValue)

export const getLineSeries = (name, data, color, symbol = "circle", z, symbolSize = "5") => ({
  type: "line",
  name,
  showSymbol: true,
  data: data?.map((item, i) => {
    const dataObj = isObject(item) ? item : {value: item}
    const value = dataObj.value
    const preValue = isObject(data?.[i - 1]) ? data?.[i - 1]?.value : data?.[i - 1]
    const latterValue = isObject(data?.[i + 1]) ? data?.[i + 1]?.value : data?.[i + 1]
    const isSingle = isSinglePoint(preValue, value, latterValue)
    const itemStyle = isSingle ? {} : {opacity: 0}
    return {...dataObj, symbolSize, itemStyle, emphasis: {itemStyle: {opacity: 1}}}
  }) || [],
  symbol,
  symbolSize,
  showAllSymbol: true,
  itemStyle: {
    normal: {
      color: color,
      borderColor: "#fff",
      borderWidth: 1,
      lineStyle: {
        color: color
      }
    }
  },
  z
}
)
export const getGradientLineSeries = (name, data, colorStart, mainColor, colorStop) => ({
  type: "line",
  showSymbol: data && data.length === 1,
  name,
  data,
  smooth: true,
  itemStyle: {
    normal: {
      color: mainColor,
      lineStyle: {
        width: 2,
        color: {
          type: "linear",
          x: 0,
          y: 1,
          x2: 1,
          y2: 1,
          colorStops: [
            {offset: 0, color: colorStart},
            {offset: 0.25, color: mainColor},
            {offset: 0.5, color: mainColor},
            {offset: 0.75, color: mainColor},
            {offset: 1, color: colorStop}
          ],
          globalCoord: true
        }
      },
      areaStyle: {
        opacity: 0.4,
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            {
              offset: 0,
              color: mainColor
            },
            {
              offset: 0.5,
              color: colorStop
            },
            {
              offset: 1,
              color: "rgba(0,0,0,0)"
            }
          ],
          globalCoord: true
        }
      }
    }
  }
}
)

export const getDataZoom = (end = 100, bottom, color) => (
  [
    {
      type: "slider",
      show: true,
      start: 0,
      xAxisIndex: 0,
      end,
      height: 16,
      bottom: bottom ? bottom : 10,
      backgroundColor: "rgba(235, 235, 235, 0.4)",
      borderColor: color?.border || document.documentElement.style.getPropertyValue("--border"),
      fillerColor: color?.bg || document.documentElement.style.getPropertyValue("--background2ndLvContainer"),
      labelFormatter: function (value, param) {
        const [date, time] = param.split(" ")
        return date ?? "" + "\n" + time ?? ""
      },
      textStyle: {
        color: "#C1C8D4",
        overflow: "break"
      },
      dataBackground: {
        lineStyle: {
          color: color?.border || document.documentElement.style.getPropertyValue("--border")
        },
        areaStyle: {
          color: color?.border || document.documentElement.style.getPropertyValue("--border")
        }
      },
      selectedDataBackground: {
        lineStyle: {
          color: "grey"
        },
        areaStyle: {
          color: color?.border || document.documentElement.style.getPropertyValue("--border")
        }
      },
      moveHandleSize: 0,
      handleSize: "32px",
      handleStyle: {
        borderColor: color?.border || document.documentElement.style.getPropertyValue("--border"),
        color: color?.border || document.documentElement.style.getPropertyValue("--border"),
        borderWidth: 2
      }
    },
    {
      type: "inside",
      show: true,
      start: 0,
      xAxisIndex: 0,
      end
    }
  ]
)

export const getToolTipMarkPoint = (labelColor) => (
  {
    symbol: "path://M896 128H128A85.426667 85.426667 0 0 0 42.666667 213.333333v512a85.426667 85.426667 0 0 0 85.333333 85.333334h247.166667l121.746666 121.753333a21.333333 21.333333 0 0 0 30.173334 0L648.833333 810.666667H896a85.426667 85.426667 0 0 0 85.333333-85.333334V213.333333a85.426667 85.426667 0 0 0-85.333333-85.333333z",
    symbolSize: [36, 36],
    symbolOffset: [0, "-70%"],
    data: [{name: "最大值", type: "max"}, {name: "最小值", type: "min"}, {name: "point", type: "max"}],
    itemStyle: {
      borderWidth: 1,
      borderColor: document.documentElement.style.getPropertyValue("--border"),
      color: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
      shadowColor: document.documentElement.style.getPropertyValue("--border"),
      shadowBlur: 2,
      shadowOffsetY: 2
    },
    label: {
      color: labelColor,
      backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
      padding: 2
    }
  }
)

export const getToolTipMarkPointNew = (labelColor, symbolSize = [66, 36], symbolOffset = [0, "-70%"], unit) => (
  {
    symbol: "path://M896 128H128A85.426667 85.426667 0 0 0 42.666667 213.333333v512a85.426667 85.426667 0 0 0 85.333333 85.333334h247.166667l121.746666 121.753333a21.333333 21.333333 0 0 0 30.173334 0L648.833333 810.666667H896a85.426667 85.426667 0 0 0 85.333333-85.333334V213.333333a85.426667 85.426667 0 0 0-85.333333-85.333333z",
    symbolSize: symbolSize,
    symbolOffset,
    data: [{name: "最大值", type: "max"}, {name: "最小值", type: "min"}],
    itemStyle: {
      borderWidth: 1,
      borderColor: document.documentElement.style.getPropertyValue("--border"),
      color: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
      shadowColor: document.documentElement.style.getPropertyValue("--border"),
      shadowBlur: 2,
      shadowOffsetY: 2
    },
    label: {
      color: labelColor,
      backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
      padding: 4,
      formatter: function (params) {
        let text = params.name == "最大值" ? "Max:" : params.name == "最小值" ? "Min:" : ""
        text += " " + params.data.value + (unit ?? "")
        return text
      }
    }
  }
)

export const getCircleMarkPointSeries = (name, data, color, z) => ({
  type: "line",
  name,
  showSymbol: false,
  data,
  tooltip: {show: false},
  lineStyle: {
    color: "transparent"
  },
  markPoint: {
    symbol: "circle",
    symbolSize: 6,
    data: [{name: "最大值", type: "max"}, {name: "最小值", type: "min"}],
    itemStyle: {
      color
    },
    label: {
      show: false
    }
  },
  z
})

export const defaultLegendsOption = () => ({
  icon: "roundRect",
  right: 30,
  // top: 0,
  itemHeight: 6,
  itemWidth: 18,
  itemGap: 20,
  itemStyle: {
    borderWidth: 0
  },
  textStyle: {
    color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
    rich: {
      label: {
        color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
        fontSize: 14,
        lineHeight: 20
      },
      normalValue: {
        fontSize: 14,
        lineHeight: 20,
        color: "#8ddb77",
        fontWeight: "bold"
      },
      warningValue: {
        fontSize: 14,
        lineHeight: 20,
        color: "#e19f53",
        fontWeight: "bold"
      }
    }
  }
}
)

export const renderRectShadow = (params, api, width, offsetX) => {
  const location = api.coord([api.value(0), api.value(1)])
  const coor = api.coord([api.value(0), 0])
  let height = Math.min(60, coor[1] - location[1])
  return {
    type: "RectShadow",
    shape: {
      api,
      x: location[0] + offsetX,
      y: coor[1],
      width: width,
      height
    },
    style: {
      fill: {
        type: "linear",
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          {offset: 1, color: "rgba(115, 110, 115, 0.2)"},
          {offset: 0, color: "rgba(171, 219, 255, 0)"}
        ]
      }
    },
    z2: -1
  }
}

export const registerCubeShape = (echarts, symbolWidth = 22, symbolHeight = 10) => {
  const halfWith = symbolWidth / 2
  const halfHeight = symbolHeight / 2
  const CubeLeft = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0
    },
    buildPath: function (ctx, shape) {
      const xAxisPoint = shape.xAxisPoint
      const c0 = [shape.x, shape.y + halfHeight]
      const c1 = [shape.x - halfWith, shape.y]
      const c2 = [xAxisPoint[0] - halfWith, xAxisPoint[1]]
      const c3 = [xAxisPoint[0], xAxisPoint[1] + halfHeight]
      ctx
        .moveTo(c0[0], c0[1])
        .lineTo(c1[0], c1[1])
        .lineTo(c2[0], c2[1])
        .lineTo(c3[0], c3[1])
        .closePath()
    }
  })
  const CubeRight = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0
    },
    buildPath: function (ctx, shape) {
      const xAxisPoint = shape.xAxisPoint
      const c1 = [shape.x - 0.1, shape.y + halfHeight]
      const c2 = [xAxisPoint[0] - 0.1, xAxisPoint[1] + halfHeight]
      const c3 = [xAxisPoint[0] + halfWith, xAxisPoint[1]]
      const c4 = [shape.x + halfWith, shape.y]
      ctx
        .moveTo(c1[0], c1[1])
        .lineTo(c2[0], c2[1])
        .lineTo(c3[0], c3[1])
        .lineTo(c4[0], c4[1])
        .closePath()
    }
  })
  const CubeTop = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0
    },
    buildPath: function (ctx, shape) {
      const c1 = [shape.x, shape.y + 0.1 + halfHeight]
      const c2 = [shape.x + halfWith, shape.y + 0.1]
      const c3 = [shape.x, shape.y - halfHeight + 0.1]
      const c4 = [shape.x - halfWith, shape.y + 0.1]
      ctx
        .moveTo(c1[0], c1[1])
        .lineTo(c2[0], c2[1])
        .lineTo(c3[0], c3[1])
        .lineTo(c4[0], c4[1])
        .closePath()
    }
  })
  const RectShadow = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0
    },
    buildPath: function (ctx, shape) {
      const halfWidth = shape.width / 2
      const offset = shape.height * 0.6
      const c0 = [shape.x - halfWidth + offset, shape.y - shape.height]
      const c1 = [shape.x + halfWidth + offset, shape.y - shape.height]
      const c2 = [shape.x + halfWidth, shape.y]
      const c3 = [shape.x - halfWidth, shape.y]
      ctx
        .moveTo(c0[0], c0[1])
        .lineTo(c1[0], c1[1])
        .lineTo(c2[0], c2[1])
        .lineTo(c3[0], c3[1])
        .closePath()
    }
  })

  echarts.graphic.registerShape("RectShadow", RectShadow)
  echarts.graphic.registerShape("CubeLeft", CubeLeft)
  echarts.graphic.registerShape("CubeRight", CubeRight)
  echarts.graphic.registerShape("CubeTop", CubeTop)
}

export const getCubeBar = (name, data, colors, index, midIndex, width, drawShadow, barGap = 0) => {
  const offsetX = ((index - midIndex) * width) + (index * barGap)
  const colorBySeries = colors[0] instanceof Array
  return {
    type: "custom",
    name,
    renderItem: (params, api) => {
      const barColors = colorBySeries ? colors[params.dataIndex] : colors
      const [colorLeftStart, colorLeftEnd, colorRightStart, colorRightEnd, colorTop] = barColors
      const [topX, topY] = api.coord([api.value(0), api.value(1)])
      const [bottomX, bottomY] = api.coord([api.value(0), 0])
      const children = []
      drawShadow && api.value(1) && children.push(renderRectShadow(params, api, width, offsetX))
      children.push({
        type: "CubeLeft",
        shape: {
          api,
          xValue: api.value(0),
          yValue: api.value(1),
          x: topX + offsetX,
          y: topY,
          xAxisPoint: [bottomX + offsetX, bottomY]
        },
        style: {
          fill: new Vue.prototype.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: colorLeftStart},
            {offset: 1, color: colorLeftEnd}
          ])
        }
      })
      children.push({
        type: "CubeRight",
        shape: {
          api,
          xValue: api.value(0),
          yValue: api.value(1),
          x: topX + offsetX,
          y: topY,
          xAxisPoint: [bottomX + offsetX, bottomY]
        },
        style: {
          fill: new Vue.prototype.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: colorRightStart},
            {offset: 1, color: colorRightEnd}
          ])
        }
      })
      api.value(1) && children.push({
        type: "CubeTop",
        shape: {
          api,
          xValue: api.value(0),
          yValue: api.value(1),
          x: topX + offsetX,
          y: topY,
          xAxisPoint: [bottomX + offsetX, bottomY]
        },
        style: {
          fill: new Vue.prototype.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: colorTop},
            {offset: 1, color: colorTop}
          ])
        }
      }
      )
      return {type: "group", children}
    },
    data: map(data, (valueItem, i) => {
      const barColors = colorBySeries ? colors[i] : colors
      const color = barColors.length > 3 ? barColors[2] : barColors[0]
      const value = valueItem instanceof Object ? valueItem : {value: valueItem}
      return {
        ...value,
        itemStyle: {
          color
        }
      }
    })
  }
}

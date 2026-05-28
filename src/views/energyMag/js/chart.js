export const other = (bottom, isShowLegend = true) => ({
  backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
  tooltip: {
    trigger: "axis",
    axisPointer: {
      type: "cross",
      crossStyle: {
        color: "#999"
      }
    }
  },
  grid: {
    top: "60",
    left: "80",
    right: "80",
    bottom: bottom
  },
  toolbox: {
    feature: {
      saveAsImage: {show: false}
    },
    top: "15",
    right: "10"
  },
  legend: {
    show: isShowLegend,
    top: "10",
    right: "50",
    icon: "roundRect",

    textStyle: {
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
    },
    itemHeight: 6,
    itemWidth: 18,
    itemGap: 20
  }

})
export const grids = (bottom, left) => ({
  grid: {
    top: "60",
    left: left,
    right: left,
    bottom: bottom
  }

})
export const legenda = () => ({

  legend: {
    top: "10",
    right: "50",
    width: "90%",
    icon: "roundRect",
    type: "scroll",
    pageIconColor: "#ccc",
    pageIconInactiveColor: "#ccc",
    textStyle: {
      color: "#747A7F"
    },
    itemHeight: 6,
    itemWidth: 18,
    itemGap: 20
  }

})

export const getDataZoom = () => (
  [
    {
      type: "slider",
      show: true,
      start: 0,
      xAxisIndex: 0,
      end: 100,
      height: 16,
      bottom: 10,
      backgroundColor: "rgba(235, 235, 235, 0.4)",
      borderColor: document.documentElement.style.getPropertyValue("--border"),
      fillerColor: document.documentElement.style.getPropertyValue("--background2ndLvContainer"),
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
          color: document.documentElement.style.getPropertyValue("--border")
        },
        areaStyle: {
          color: document.documentElement.style.getPropertyValue("--border")
        }
      },
      selectedDataBackground: {
        lineStyle: {
          color: "grey"
        },
        areaStyle: {
          color: document.documentElement.style.getPropertyValue("--border")
        }
      },
      moveHandleSize: 0,
      handleSize: "32px",
      handleStyle: {
        borderColor: document.documentElement.style.getPropertyValue("--border"),
        color: document.documentElement.style.getPropertyValue("--border"),
        borderWidth: 2
      }
    },
    {
      type: "inside",
      show: true,
      start: 0,
      xAxisIndex: 0,
      end: 35
    }
  ]
)

export const getCommonTooltip = (
  unit, trigger = "axis",
  textColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  axisLineColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  borderColor = document.documentElement.style.getPropertyValue("--border")
) => {
  return ({
    trigger,
    hideDelay: 10,
    extraCssText: "z-index:1000; padding:5px 15px;box-shadow: 0 0 3px var(--boxShadow)",
    textStyle: {
      fontSize: 12,
      color: textColor
    },
    axisPointer: {
      lineStyle: {
        color: axisLineColor
      }
    },
    backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
    borderColor: borderColor,
    borderWidth: 1,
    formatter: function (params) {
      let relVal = "<div style='text-align:left; position: relative;'>" + params[0].axisValue + "<br>"
      for (let i = 0, l = params.length; i < l; i++) {
        let units = ""
        let names = ""
        if (params[i].seriesName.length > 0) {
          names = params[i].seriesName.substring(params[i].seriesName.length - 4)
        }
        if (params[i].seriesName == "同比" || params[i].seriesName == "环比" || names == "不平衡度") {
          units = "%"
        } else {
          units = unit
        }
        let markColor = params[i].color
        if (markColor && markColor.colorStops) {
          const colorStops = markColor.colorStops
          const colorObj = colorStops[Math.floor(colorStops.length / 2)]
          markColor = colorObj ? colorObj.color : ""
        }
        const label = params[i].seriesName ? (params[i].seriesName + " : ") : ""
        relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px;border-radius: 5px;background-color: " + markColor + ";'></span>" + label + (params[i].data || "--") + units + "<br>"

      }
      relVal += "</div>"
      return relVal
    }
  })
}
export const getCommonTooltip2 = (
  unit, trigger = "axis",
  textColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  axisLineColor = document.documentElement.style.getPropertyValue("--fontColorRegular"),
  borderColor = "#3ecbb4"
) => {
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
    backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
    borderColor: borderColor,
    borderWidth: 1,
    formatter: function (params) {
      let relVal = "<div style='text-align:left; position: relative;'>" + params[0].axisValue + "<br>"
      for (let i = 0, l = params.length; i < l; i++) {
        let units = ""
        let names = ""
        if (params[i].seriesName.length > 0) {
          names = params[i].seriesName.substring(params[i].seriesName.length - 4)
        }
        if (params[i].seriesName == "同比" || params[i].seriesName == "环比" || names == "不平衡度") {
          units = "%"
        } else {
          units = unit
        }
        let markColor = params[i].color
        if (markColor && markColor.colorStops) {
          const colorStops = markColor.colorStops
          const colorObj = colorStops[Math.floor(colorStops.length / 2)]
          markColor = colorObj ? colorObj.color : ""
        }
        const label = params[i].seriesName ? (params[i].seriesName + " : ") : ""
        relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color: " + markColor + ";'></span>" + label + (params[i].data || "--") + units + "<br>"

      }
      relVal += "</div>"
      return relVal
    },
    position: (point) => {
      // 固定在顶部
      return [point[0], "10%"]
    }
  })
}
export const getCommonAxisY = (name, max, min) => (
  {
    type: "value",
    name: name,
    nameLocation: "end",
    nameTextStyle: {
      align: "center",
      width: 30,
      fontSize: 12,
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
      padding: [0, 0, 0, -25]
    },
    max: max,
    min: min,
    minInterval: 1,
    axisLine: {
      show: false,
      lineStyle: {
        color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
      }
    },
    axisLabel: {
      width: 50,
      overflow: "break",
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
    },
    splitLine: {
      show: false
    }
  }
)

export const getCommonAxisX = (data, type = "category") => (
  [
    {
      type,
      data: data,
      axisPointer: {
        type: "shadow"
      },
      axisLine: {
        show: false,
        lineStyle: {
          color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
        }
      },
      axisLabel: {
        color: document.documentElement.style.getPropertyValue("--fontColorSecondary")


      },
      splitLine: {
        show: true,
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
  ]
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

export const getSeries = (name, data, type, color, index = 0) => (
  {
    name: name,
    type: type,
    yAxisIndex: index,
    barWidth: "40%",
    tooltip: {
      valueFormatter: function (value) {
        return value
      }
    },
    label: {
      show: true,
      position: "top",
      rotate: 30,
      offset: [0, -10],
      // distance:10,
      color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
    },
    itemStyle: {
      normal: {
        color: color,
        barBorderRadius: 5
      }
    },
    data: data
  }
)
export const getLineSeries = (name, data, type, color) => (
  {
    name: name,
    type: type,
    yAxisIndex: 1,
    smooth: true,
    tooltip: {
      valueFormatter: function (value) {
        return value
      }
    },
    lineStyle: {
      color: color,
      width: 2,
      type: "dashed"
    },
    itemStyle: {
      normal: {
        color: color,
        type: "dashed"

      }
    },
    data: data
  }
)
export const getLineSeries2 = (name, data, type, color, smooth, postion) => (
  {
    name: name,
    type: type,
    yAxisIndex: postion,
    showSymbol: false,
    smooth: smooth,
    tooltip: {
      valueFormatter: function (value) {
        return value
      }
    },
    lineStyle: {
      color: color,
      width: 2
    },
    itemStyle: {
      normal: {
        color: color

      }
    },
    data: data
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

export const getGradientLineTHREESeries = (name, data, type, color, postion, rangeData) => (
  {
    name: name,
    type: type,
    yAxisIndex: postion,
    showSymbol: false,
    tooltip: {
      valueFormatter: function (value) {
        return value
      }
    },
    lineStyle: {
      color: color,
      width: 2
      //  type: 'dashed'
    },
    itemStyle: {
      normal: {
        color: color
        //  type: 'dashed'

      }

    },

    markPoint: {
      symbol: "path://M896 128H128A85.426667 85.426667 0 0 0 42.666667 213.333333v512a85.426667 85.426667 0 0 0 85.333333 85.333334h247.166667l121.746666 121.753333a21.333333 21.333333 0 0 0 30.173334 0L648.833333 810.666667H896a85.426667 85.426667 0 0 0 85.333333-85.333334V213.333333a85.426667 85.426667 0 0 0-85.333333-85.333333z",
      symbolSize: [36, 36],
      symbolOffset: [0, "-70%"],
      data: [{name: "最大值", type: "max"}, {name: "最小值", type: "min"}, {name: "point", type: "max"}],
      itemStyle: {
        borderWidth: 1,
        borderColor: document.documentElement.style.getPropertyValue("--border"),
        color: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
        shadowColor: document.documentElement.style.getPropertyValue("--border"),
        shadowBlur: 7,
        shadowOffsetY: 3
      },
      label: {color: color}
    },
    markLine: {
      label: {color: color, position: "end", distance: 40},
      symbol: "none",
      lineStyle: {
        color: {
          type: "linear",
          x: 0,
          y: 1,
          x2: 1,
          y2: 1,
          colorStops: [
            {offset: 0, color: "#fff"},
            {offset: 0.5, color: color},
            {offset: 1, color: "#fff"}
          ],
          globalCoord: true
        },
        type: "dotted", width: 2
      },
      data: rangeData
    },
    data: data
  }

)


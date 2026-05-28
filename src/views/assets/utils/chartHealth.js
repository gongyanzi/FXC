export const other = (bottom, icon) => ({
  grid: {
    top: "65",
    left: "70",
    right: "70",
    bottom: bottom
  },
  legend: {
    top: "5",
    right: "0",
    icon: icon,
    textStyle: {
      color: "#747A7F"
    },
    itemHeight: 6,
    itemWidth: 18,
    itemGap: 20
  }

})
export const dataZoom =
    [
      {
        type: "slider",
        show: true,
        start: 0,
        xAxisIndex: 0,
        end: 100,
        height: 16,
        bottom: 0,
        backgroundColor: "rgba(235, 235, 235, 0.4)",
        borderColor: "rgba(235, 235, 235, 1)",
        fillerColor: "rgba(219, 219, 219, 0.7)",
        dataBackground: {
          lineStyle: {
            color: "rgba(219, 219, 219, 1)"
          },
          areaStyle: {
            color: "rgba(219, 219, 219, 1)"
          }
        },
        selectedDataBackground: {
          lineStyle: {
            color: "grey"
          },
          areaStyle: {
            color: "rgba(219, 219, 219, 1)"
          }
        },
        moveHandleSize: 0,
        handleSize: "32px",
        handleStyle: {
          borderColor: "rgba(219, 219, 219, 0.7)",
          borderWidth: 2
        }
      },
      {
        type: "inside",
        show: true,
        start: 0,
        xAxisIndex: 0,
        end: 100
      }
    ]
export const getCommonTooltip = (units, trigger = "axis", textColor = "#334681", axisLineColor = "#334681", borderColor = "#387DFF") => {
  return ({
    trigger,
    hideDelay: 10,
    extraCssText: "z-index:1000; padding:5px 15px;box-shadow: 0 0 3px var(--boxShadow)",
    appendToBody: false,
    confine: true,
    textStyle: {
      fontSize: 12,
      color: textColor
    },
    axisPointer: {
      lineStyle: {
        color: axisLineColor
      }
    },
    backgroundColor: "rgba(255,255,255,0.8)",
    borderColor: borderColor,
    borderWidth: 1,
    formatter: function (params) {
      let relVal = "<div style='text-align:left; position: relative;'>" + params[0].axisValue + "<br>"
      for (let i = 0, l = params.length; i < l; i++) {
        let unit = units[params[i].seriesIndex] || ""
        let markColor = params[i].color
        if (markColor && markColor.colorStops) {
          const colorStops = markColor.colorStops
          const colorObj = colorStops[Math.floor(colorStops.length / 2)]
          markColor = colorObj ? colorObj.color : ""
        }
        const label = params[i].seriesName ? (params[i].seriesName + " : ") : ""
        relVal += "<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color: " + markColor + ";'></span>" + label + (params[i].data || "--") + unit + "<br>"
      }
      relVal += "</div>"
      return relVal
    }
  })
}
export const getCommonAxisY2 = (name) => (
  {
    type: "value",
    name: name.name + "/" + name.unit,
    //  gridIndex :index,
    alignTicks: true,
    axisLine: {
      show: false,
      lineStyle: {
        color: "#A6B6C6"
      }
    },
    axisLabel: {
      color: "#A6B6C6",
      width: 60,
      overflow: "break"
    },
    splitLine: {
      show: false
    }
  }
)
export const getCommonAxisX = (data) => (
  [
    {
      type: "category",
      data: data,
      axisPointer: {
        type: "shadow"
      },

      axisLine: {
        show: false,
        lineStyle: {
          color: "#A6B6C6"
        }
      },
      axisLabel: {
        color: "#A6B6C6",
        textStyle: {
          fontSize: 11
        }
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
                            [{offset: 0, color: "rgba(229, 234, 239, 0.07)"}, {
                              offset: 1,
                              color: "rgba(229, 234, 239, 1)"
                            }]
          }
        }
      }
    }
  ]
)
export const getGradientLineSeries2 = (name, data, colorStart, index) => ({
  type: "line",
  showSymbol: false,
  name,
  data,
  smooth: true,
  yAxisIndex: index,
  itemStyle: {
    normal: {
      color: {
        type: "linear",
        x: 0,
        y: 1,
        x2: 1,
        y2: 1,
        colorStops: [
          {offset: 0, color: colorStart},
          {offset: 0.5, color: colorStart},
          {offset: 1, color: colorStart}
        ],
        globalCoord: true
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
              color: colorStart
            },
            {
              offset: 0.3,
              color: colorStart
            },
            {
              offset: 1,
              color: "rgba(255,255,255,0)"
            }
          ],
          globalCoord: true
        }
      }
    }
  }
}
)

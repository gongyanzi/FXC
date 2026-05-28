export const CARD_IDS = {
  BUSBAR_VIBRATE: "vibration_bus",
  BUSBAR_TEMP: "temperature_bus",
  CHART_DETAIL: "chartDetail",
  THREE_PHASES: "threePhasesBasic"
}

export const CARDS_MAP = {
  temperature: {component: "NormalCard", icon: "environmentCard1"},
  humidity: {component: "NormalCard", icon: "environmentCard2"},
  smoke: {component: "NormalCard", icon: "environmentCard3"},
  water: {component: "NormalCard", icon: "environmentCard4"},
  dust: {component: "NormalCard", icon: "environmentCard5"},
  access: {component: "AccessCard", icon: "environmentCard6"},
  [CARD_IDS.BUSBAR_VIBRATE]: {component: "BusbarCard", icon: "environmentCard1"},
  [CARD_IDS.BUSBAR_TEMP]: {component: "BusbarCard", icon: "environmentCard1"},
  [CARD_IDS.CHART_DETAIL]: {component: "DetailChartCard"},
  "temperature_transformer": {component: "ThreePhaseCard"},
  "temperature_loop": {component: "ThreePhaseCard"}
}

export const mockResJson =
    `{
        "temperature": {
            "sensorType": "01",
            "sensorTypeName": "温湿度传感器",
            "refKey": "温度",
            "refValue": null,
            "status": 1,
            "maxValue": "82",
            "minValue": "80",
            "refUnit": "℃"
        },
        "humidity": {
            "sensorType": "01",
            "sensorTypeName": "温湿度传感器",
            "refKey": "湿度",
            "refValue": null,
            "status": 1,
            "maxValue": "42",
            "minValue": "38",
            "refUnit": "%"
        },
        "smoke": {
            "sensorType": "03",
            "sensorTypeName": "烟雾传感器",
            "refKey": "烟雾",
            "refValue": "有烟",
            "status": 1
        },
        "water": {
            "sensorType": "02",
            "sensorTypeName": "水浸传感器",
            "refKey": "水浸",
            "refValue": "有水",
            "status": 1
        },
        "dust": {
            "sensorType": "05",
            "sensorTypeName": "粉尘传感器",
            "refKey": "粉尘PM2.5",
            "refValue": "有粉尘",
            "status": 0
        },
        "access": {
            "sensorType": "04",
            "sensorTypeName": "门禁传感器",
            "refKey": "门禁",
            "refValue": null,
            "status": 0,
            "doorList": [
                {
                    "doorName": "1#门禁",
                    "doorStatus": "关"
                },
                {
                    "doorName": "2#门禁",
                    "doorStatus": "关"
                },
                {
                    "doorName": "3#门禁",
                    "doorStatus": "关"
                },
                {
                    "doorName": "4#门禁",
                    "doorStatus": "开"
                }
            ]
        },
        "temperature_bus": {
            "sensorType": "00",
            "sensorTypeName": "温度传感器",
            "refKey": "母排温度",
            "refValue": null,
            "status": 0,
            "temperatureList": [
                {
                    "temperatureName": "A相",
                    "temperatureValue": "56",
                    "temperatureUnit": "℃"
                },
                {
                    "temperatureName": "B相",
                    "temperatureValue": "67",
                    "temperatureUnit": "℃"
                },
                {
                    "temperatureName": "C相",
                    "temperatureValue": "56",
                    "temperatureUnit": "℃"
                }
            ]
        },
        "vibration_bus": {
            "sensorType": "06",
            "sensorTypeName": "振动传感器",
            "refKey": "母排振动",
            "refValue": null,
            "status": 1,
            "x": "56",
            "y": "67",
            "z": "223"
        }
    }`


export const mockDetailRes = `
{
    "breakerSensorLists": [
      {
        "breakerCode": "B92f23c74",
        "breakerName": "温湿度传感器01",
        "sensorProbe": null,
        "monitoringPoint": null
      }
    ],
    "curveOutput": {
      "warningLine": {
        "minValue": 10,
        "maxValue": 10
      },
      "xlist": [
        "00:00",
        "01:00",
        "02:00",
        "03:00",
        "04:00",
        "05:00",
        "06:00",
        "07:00",
        "08:00",
        "09:00",
        "10:00",
        "11:00",
        "12:00",
        "13:00",
        "14:00",
        "15:00",
        "16:00",
        "17:00",
        "18:00",
        "19:00",
        "20:00",
        "21:00",
        "22:00",
        "23:00"
      ],
      "ylists": [
        [
          99.1,
          93.1,
          94.1,
          92.1,
          89.1,
          78.0,
          90.0,
          93.0,
          96.0,
          89.0,
          73.0,
          0.0,
          76.0,
          79.0,
          77.0,
          83.0,
          85.0,
          88.0,
          68.0,
          73.0,
          72.0,
          0.0,
          0.0,
          0.0
        ],
        [
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0,
          0.0
        ]
      ],
      "ynameList": [
        "温度",
        "湿度"
      ]
    }
  }
`

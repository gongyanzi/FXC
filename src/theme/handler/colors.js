export const NAV_BGS = [
  "#00161A", "#0A3333", "#0A1F33", "#0A0A33", "#293033", "#525F66", "#262F40"
]

export const THEME_COLORS = [
  "#00D8C3", "#0080FF", "#002BFF", "#29CC7A", "#5252CC", "#D92B38", "#FF9933"
]

const BACKGROUNDS = {
  white: {
    "--backgroundWhole": "#F2F4F5",
    "--background1stLvContainer": "#FFFFFF",
    "--background2ndLvContainer": "#FAFAFA",
    "--background3stLvContainer": "#ECF1F4",
    "--border": "#E6EDF0",
    "--borderTransparent10": "rgba(230, 237, 240,.2)",
    "--lineBorder": "#C3CED9",
    "--topologyBorder": "#E6EDF0",
    "--backgroundTransparent50": "rgba(255,255,255,0.5)",
    "--backgroundTransparent40": "rgba(255,255,255,0.4)",
    "--backgroundTransparent30": "rgba(255,255,255,0.3)",
    "--backgroundTransparent20": "rgba(255,255,255,0.2)",
    "--backgroundTransparent10": "rgba(255,255,255,0.1)",
    "--backgroundTransparent0": "rgba(255,255,255,0)",
    "--backgroundotherTransparent40": "rgba(0,0,0,0.4)",
    "--backgroundotherTransparent50": "rgba(0,0,0,0.5)",
    "--backgroundotherTransparent80": "rgba(255,255,255,.8)",
    "--backgroundotherTransparent90": "rgba(255,255,255,.9)",
    "--promptBackground20": "rgba(0, 22, 26, 0.2)",
    "--promptBackground5": "rgba(0, 22, 26, 0.05)",
    "--boxShadow": "rgba(0, 0, 0, 0.1)",
    "--shadowPointerColor": "rgba(150,150,150,0.08)",
    "--microgridsXAxisSplitLine": "rgb(227, 231, 236)",
    "--lightingBorder": "#DCE2E6",
    "--overviewBg1": "rgba(255,255,255,0)",
    "--overviewBg2": "rgba(255,255,255,0.5)",
    "--energyTableBg": "rgba(130, 145, 153,0.06)",
    "--energyProgressBg": "rgba(0, 22, 26, 0.1)",
    "--headerDropdown": "#FFFFFF",
    "--cardLayoutBg": "rgba(255,255,255,0.8)",
    "--infowindowBg": "rgba(255,255,255,0.8)",
    "centerTableHeadStart": "rgba(130,140,153,0)",
    "centerTableHeadEnd": "rgba(130,140,153,0.1)",
    "timeSwitchBg": "#FAFAFA",
    "--eleWhiteStyl": "#FFFFFF",
    "--eleTableBodyStyl": "#FFFFFF",
    "--btnBorder": "1px solid #DAE0E6;"
  },
  dark: {
    "--backgroundWhole": "#141518",
    "--background1stLvContainer": "#1E1F25",
    "--background2ndLvContainer": "#282C38",
    "--background3stLvContainer": "#282C38",
    "--border": "#303440",
    "--borderTransparent10": "rgba(48, 52, 64,.2)",
    "--lineBorder": "#303440",
    "--topologyBorder": "rgba(255,255,255,0.1)",
    "--backgroundTransparent50": "rgba(0,0,0,0.5)",
    "--backgroundTransparent40": "rgba(255,255,255,0.06)",
    "--backgroundTransparent30": "rgba(0,0,0,0.3)",
    "--backgroundTransparent20": "rgba(0,0,0,0.2)",
    "--backgroundTransparent10": "rgba(0,0,0,0.1)",
    "--backgroundTransparent0": "rgba(0,0,0,0)",
    "--backgroundotherTransparent40": "rgba(255,255,255,0.4)",
    "--backgroundotherTransparent80": "rgba(0,0,0,.8)",
    "--backgroundotherTransparent90": "rgba(30, 31, 37,.9)",
    "--promptBackground20": "rgba(255,255,255, 0.2)",
    "--promptBackground5": "rgba(255,255,255, 0.05)",
    "--boxShadow": "rgba(255, 255, 255, 0.05)",
    "--shadowPointerColor": "rgba(255, 255, 255, 0.05)",
    "--microgridsXAxisSplitLine": "rgba(63, 77, 95, 0.61)",
    "--lightingBorder": "#282C38",
    "--overviewBg1": "rgba(255,255,255,0)",
    "--overviewBg2": "rgba(255,255,255,0.06)",
    "--energyTableBg": "rgba(255, 255, 255, 0.04)",
    "--energyProgressBg": "rgba(130, 145, 153, 0.1)",
    "--headerDropdown": "#2D373C",
    "--cardLayoutBg": "rgba(18,22,31,0.4)",
    "--infowindowBg": "rgba(34,38,46,0.8)",
    "centerTableHeadStart": "rgba(255,255,255,0)",
    "centerTableHeadEnd": "rgba(255,255,255,0.1)",
    "timeSwitchBg": "rgba(255,255,255,0.1)",
    "--eleWhiteStyl": "rgba(255,255,255,0.08)",
    "--eleTableBodyStyl": "rgb(34, 45, 55)",
    "--btnBorder": "1px solid rgba(255,255,255,0.1)"
  }
}

const FONTS = {
  white: {
    "--fontColorTitle": "#00161A",
    "--fontColorRegular": "#525F66",
    "--fontColorSecondary": "#829199",
    "--fontColorDisabled": "#B8C5CC",
    "--overviewSvgFont": "#B8C5CC"
  },
  dark: {
    "--fontColorTitle": "rgba(255, 255, 255, 0.9)",
    "--fontColorRegular": "rgba(255, 255, 255, 0.7)",
    "--fontColorSecondary": "rgba(255, 255, 255, 0.5)",
    "--fontColorDisabled": "rgba(255, 255, 255, 0.3)",
    "--overviewSvgFont": "#FFFFFF"
  }
}

const NAV = {
  [NAV_BGS[0]]: {
    "--backgroundNav": NAV_BGS[0]
  },
  [NAV_BGS[1]]: {
    "--backgroundNav": NAV_BGS[1]
  },
  [NAV_BGS[2]]: {
    "--backgroundNav": NAV_BGS[2]
  },
  [NAV_BGS[3]]: {
    "--backgroundNav": NAV_BGS[3]
  },
  [NAV_BGS[4]]: {
    "--backgroundNav": NAV_BGS[4]
  },
  [NAV_BGS[5]]: {
    "--backgroundNav": NAV_BGS[5]
  },
  [NAV_BGS[6]]: {
    "--backgroundNav": NAV_BGS[6]
  }
}

const THEME_COLOR = {
  [THEME_COLORS[0]]: {
    "--themeColorHover": "#2EE6CC",
    "--themeColor": "#00D8C3",
    "--themeColorActive": "#00B5A9",
    "--themeColorDisabled": "#B4F7E8",
    "--themeColorAlpha0Per": "rgba(0, 216, 195, 0)",
    "--themeColorAlpha5Per": "rgba(0, 216, 195, 0.05)",
    "--themeColorAlpha10Per": "rgba(0, 216, 195, 0.1)",
    "--themeColorAlpha20Per": "rgba(0, 216, 195, 0.2)",
    "--themeColorAlpha50Per": "rgba(0, 216, 195, 0.5)",
    "--themeColorAlpha70Per": "rgba(0, 216, 195, 0.7)",
    "--themeColorAlpha100Per": "rgba(0, 216, 195, 1)"
  },
  [THEME_COLORS[1]]: {
    "--themeColorHover": "#2E9EFF",
    "--themeColor": "#0080FF",
    "--themeColorActive": "#0062D2",
    "--themeColorDisabled": "#BAE6FF",
    "--themeColorAlpha0Per": "rgba(0, 128, 255, 0)",
    "--themeColorAlpha5Per": "rgba(0, 128, 255, 0.05)",
    "--themeColorAlpha10Per": "rgba(0, 128, 255, 0.1)",
    "--themeColorAlpha20Per": "rgba(0, 128, 255, 0.2)",
    "--themeColorAlpha50Per": "rgba(0, 128, 255, 0.5)",
    "--themeColorAlpha70Per": "rgba(0, 128, 255, 0.7)",
    "--themeColorAlpha100Per": "rgba(0, 128, 255, 1)"
  },
  [THEME_COLORS[2]]: {
    "--themeColorHover": "#2E58FF",
    "--themeColor": "#002BFF",
    "--themeColorActive": "#001CD2",
    "--themeColorDisabled": "#BACEFF",
    "--themeColorAlpha0Per": "rgba(0, 43, 255, 0)",
    "--themeColorAlpha5Per": "rgba(0, 43, 255, 0.05)",
    "--themeColorAlpha10Per": "rgba(0, 43, 255, 0.1)",
    "--themeColorAlpha20Per": "rgba(0, 43, 255, 0.2)",
    "--themeColorAlpha50Per": "rgba(0, 43, 255, 0.5)",
    "--themeColorAlpha70Per": "rgba(0, 43, 255, 0.7)",
    "--themeColorAlpha100Per": "rgba(0, 43, 255, 1)"
  },
  [THEME_COLORS[3]]: {
    "--themeColorHover": "#49D68B",
    "--themeColor": "#29CC7A",
    "--themeColorActive": "#1AAC68",
    "--themeColorDisabled": "#BCF5D1",
    "--themeColorAlpha0Per": "rgba(41, 204, 122, 0)",
    "--themeColorAlpha5Per": "rgba(41, 204, 122, 0.05)",
    "--themeColorAlpha10Per": "rgba(41, 204, 122, 0.1)",
    "--themeColorAlpha20Per": "rgba(41, 204, 122, 0.2)",
    "--themeColorAlpha50Per": "rgba(41, 204, 122, 0.5)",
    "--themeColorAlpha70Per": "rgba(41, 204, 122, 0.7)",
    "--themeColorAlpha100Per": "rgba(41, 204, 122, 1)"
  },
  [THEME_COLORS[4]]: {
    "--themeColorHover": "#6C6FD6",
    "--themeColor": "#5252CC",
    "--themeColorActive": "#3834AC",
    "--themeColorDisabled": "#C6CCF5",
    "--themeColorAlpha0Per": "rgba(82, 82, 204, 0)",
    "--themeColorAlpha5Per": "rgba(82, 82, 204, 0.05)",
    "--themeColorAlpha10Per": "rgba(82, 82, 204, 0.1)",
    "--themeColorAlpha20Per": "rgba(82, 82, 204, 0.2)",
    "--themeColorAlpha50Per": "rgba(82, 82, 204, 0.5)",
    "--themeColorAlpha70Per": "rgba(82, 82, 204, 0.7)",
    "--themeColorAlpha100Per": "rgba(82, 82, 204, 1)"
  },
  [THEME_COLORS[5]]: {
    "--themeColorHover": "#E14C51",
    "--themeColor": "#D92B38",
    "--themeColorActive": "#B61B2B",
    "--themeColorDisabled": "#F7C2BE",
    "--themeColorAlpha0Per": "rgba(217, 43, 56, 0)",
    "--themeColorAlpha5Per": "rgba(217, 43, 56, 0.05)",
    "--themeColorAlpha10Per": "rgba(217, 43, 56, 0.1)",
    "--themeColorAlpha20Per": "rgba(217, 43, 56, 0.2)",
    "--themeColorAlpha50Per": "rgba(217, 43, 56, 0.5)",
    "--themeColorAlpha70Per": "rgba(217, 43, 56, 0.7)",
    "--themeColorAlpha100Per": "rgba(217, 43, 56, 1)"
  },
  [THEME_COLORS[6]]: {
    "--themeColorHover": "#FFB157",
    "--themeColor": "#FF9933",
    "--themeColorActive": "#D27320",
    "--themeColorDisabled": "#FFE9C4",
    "--themeColorAlpha0Per": "rgba(255, 153, 51, 0)",
    "--themeColorAlpha5Per": "rgba(255, 153, 51, 0.05)",
    "--themeColorAlpha10Per": "rgba(255, 153, 51, 0.1)",
    "--themeColorAlpha20Per": "rgba(255, 153, 51, 0.2)",
    "--themeColorAlpha50Per": "rgba(255, 153, 51,  0.5)",
    "--themeColorAlpha70Per": "rgba(255, 153, 51, 0.7)",
    "--themeColorAlpha100Per": "rgba(255, 153, 51, 1)"
  }
}

const OTHERS = {
  "--error": "#D92B38",
  "--errorHover": "#E14C51",
  "--errorActive": "#B61B2B",
  "--errorDisabled": "#F7C2BE",
  "--errorAlpha06Per": "rgba(217, 43, 56, 0.06)",
  "--errorAlpha10Per": "rgba(217, 43, 56, 0.1)",
  "--errorAlpha20Per": "rgba(217, 43, 56, 0.2)",
  "--errorAlpha30Per": "rgba(217, 43, 56, 0.3)",
  "--errorAlpha50Per": "rgba(217, 43, 56, 0.5)",
  "--warn": "#F2A230",
  "--warnHover": "#F5B753",
  "--warnActive": "#C97C1E",
  "--warnDisabled": "#FCECC2",
  "--warnAlpha10Per": "rgba(242, 162, 48, 0.1)",
  "--warnAlpha20Per": "rgba(242, 162, 48, 0.2)",
  "--warnAlpha30Per": "rgba(242, 162, 48, 0.3)",
  "--warnAlpha50Per": "rgba(242, 162, 48, 0.5)",
  "--earlyWarnColor": "#00CC00",
  "--earlyWarnColorPer": "rgba(0, 204, 0, 0.1)",
  "--decideButton": "#00D8C3",
  "--decideButtonAlpha10Per": "rgba(0, 216, 195, 0.1)",
  "--decideButtonAlpha20Per": "rgba(0, 216, 195, 0.2)",
  "--decideButtonAlpha50Per": "rgba(0, 216, 195, 0.5)",
  "--decideButtonAlpha70Per": "rgba(0, 216, 195, 0.7)",
  "--defaultButtonAlpha10Per": "rgba(138,145,153, 0.1)",
  "--defaultButtonAlpha20Per": "rgba(138,145,153, 0.2)",
  "--originFonts": "#f2a230",
  "--originFontsPer": "rgba(242, 162, 48, 0.1)",
  "--elstepText": "#C2CACC",
  "--checkboxBorder": "#DAE2E6",
  "--photoBgRight": "rgba(145, 148, 153, 0.15)",
  "--photoBgLeft": "rgba(145, 148, 153, 0.05)",
  "--photoBgLeft1": "rgba(145, 148, 153, 0.03)",
  "--desReal": "#33BBFF",
  "--desRealBlue": "#002BFF",
  "--minNumber": "#00AAFF",
  "--blue": "#3399FF",
  "--blue10Per": "rgba(51, 153, 255, 0.1)"
}

const BUTTON = {
  white: {
    "--infoBtnColor": "#F2F4F5",
    "--infoBtnColorHover": "#FAFAFA",
    "--infoBtnColorActive": "#E8EAEB",
    "--infoBtnColorDisabled": "#F2F4F5"
  },
  dark: {
    "--infoBtnColor": "rgba(255, 255, 255, 0.1)",
    "--infoBtnColorHover": "rgba(255, 255, 255, 0.06)",
    "--infoBtnColorActive": "rgba(255, 255, 255, 0.15)",
    "--infoBtnColorDisabled": "rgba(255, 255, 255, 0.1)"
  }
}

const CENTER = {
  white: {
    "--centerPageChartLabel": "rgba(216, 240, 255, 0.80)",
    "--centerPageChartAxis": "rgba(176, 215, 255, 0.40)",
    "--centerPageChartSplitLine": "rgba(176, 215, 255, 0.25)"
  },
  dark: {
    "--centerPageChartLabel": "rgba(216, 240, 255, 0.80)",
    "--centerPageChartAxis": "rgba(176, 215, 255, 0.40)",
    "--centerPageChartSplitLine": "rgba(176, 215, 255, 0.25)"
  }
}

export const PROPERTIES = {
  BACKGROUNDS,
  FONTS,
  NAV,
  THEME_COLOR,
  BUTTON,
  OTHERS,
  CENTER
}

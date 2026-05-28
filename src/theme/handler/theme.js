import cssVars from "css-vars-ponyfill"
import {PROPERTIES} from "./colors"

export const changeTheme = (theme, themeColor, navBg) => {
  const backgrounds = PROPERTIES.BACKGROUNDS[theme]
  const fonts = PROPERTIES.FONTS[theme]
  const navBgProp = PROPERTIES.NAV[navBg]
  const themeColorProp = PROPERTIES.THEME_COLOR[themeColor]
  const buttonColor = PROPERTIES.BUTTON[theme]
  const centerColor = PROPERTIES.CENTER[theme]
  const colors = {
    ...backgrounds,
    ...fonts,
    ...navBgProp,
    ...themeColorProp,
    ...buttonColor,
    ...centerColor,
    ...PROPERTIES.OTHERS
  }
  for (const key in colors) {
    document.documentElement.style.setProperty(key, colors[key])
  }
  cssVars({
    watch: true, // 当添加，删除或修改其<link>或<style>元素的禁用或href属性时，ponyfill将自行调用
    variables: colors, // variables 自定义属性名/值对的集合
    onlyLegacy: false // false  默认将css变量编译为浏览器识别的css样式  true 当浏览器不支持css变量的时候将css变量编译为识别的css
  })
}

export const getColorVar = (name) => document.documentElement.style.getPropertyValue(name)

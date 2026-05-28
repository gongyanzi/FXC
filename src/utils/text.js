const measureTextWidth = () => {
  let canvas
  return (text, font = "12px sans-serif") => {
    if (!canvas) {
      canvas = document.createElement("canvas")
    }
    const ctx = canvas.getContext("2d")
    ctx.font = font
    return ctx.measureText(text).width
  }
}

export const hasChinese = (str) => /.*[\u4e00-\u9fa5]+.*$/.test(str)

export const getTextWidth = measureTextWidth()

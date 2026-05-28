import {domToCanvas, domToPng} from "modern-screenshot"
import JsPDF from "jspdf"

export const screenshotDomToPng = (node, fileName, options) => {
  if (node) {
    return domToPng(node, options || {})
      .then(res => {
        const link = document.createElement("a")
        link.href = res
        link.setAttribute("download", fileName)
        link.click()
      }).catch(error => console.log("screenshotDomToPng error", error))
  }
}

export const screenShotDomToPdf = (node, fileName, options) => {
  return  domToCanvas(node, options || {})
    .then(canvas => {
      let contentWidth = canvas.width
      let contentHeight = canvas.height
      let pageHeight = contentWidth / 592.28 * 841.89
      let leftHeight = contentHeight
      let position = 0
      let imgWidth = 595.28
      let imgHeight = 592.28 / contentWidth * contentHeight
      let pageData = canvas.toDataURL("image/jpeg", 1.0)
      let PDF = new JsPDF("", "pt", "a4")
      if (leftHeight < pageHeight) {
        PDF.addImage(pageData, "JPEG", 0, 0, imgWidth, imgHeight)
      } else {
        while (leftHeight > 0) {
          PDF.addImage(pageData, "JPEG", 0, position, imgWidth, imgHeight)
          leftHeight -= pageHeight
          position -= 841.89
          if (leftHeight > 0) {
            PDF.addPage()
          }
        }
      }
      PDF.save(fileName + ".pdf")
    })
}

export const screenCanvasToImg = (canvas, filename) => {
  if (canvas) {
    let url = canvas.toDataURL("image/png")
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", filename)
    link.click()
  }
}


/**
 * 字符串 html反转义
 * @param htmlString 含html转义字符的字符串
 * @returns {string|string} 反转义后的字符串
 */
export const htmlEntitiesDecode = (htmlString) => {
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlString, "text/html")
  return doc.body.textContent || ""
}

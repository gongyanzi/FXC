import $FileSaver from "file-saver"
import {forEach} from "lodash"
import $XLSX from "xlsx"

export function exportToExcel(name) {
  const table = document.getElementById("hidden-table")
  const tds = table.querySelectorAll(".el-table__footer td")
  console.log(table, tds)
  forEach(tds, td => {
    td.setAttribute("rowspan", 1)
  })
  let table_book = $XLSX.utils.table_to_book(table, {raw: true, cellStyles: true})
  let table_write = $XLSX.write(table_book, {
    bookType: "xlsx",
    bookSST: true,
    type: "array"
  })
  try {
    $FileSaver.saveAs(
      new Blob([table_write], {type: "application/octet-stream"}),
      name + ".xlsx"
    )
  } catch (e) {
    if (typeof console !== "undefined") {
      console.log(e, table_write)
    }
  }
  return table_write
}

export function exportAsExcel(filename, tableDom) {
  const tds = tableDom.querySelectorAll(".el-table__footer td")
  forEach(tds, td => {
    td.setAttribute("rowspan", 1)
  })
  let table_book = $XLSX.utils.table_to_book(tableDom, {raw: true, cellStyles: true})
  let table_write = $XLSX.write(table_book, {
    bookType: "xlsx",
    bookSST: true,
    type: "array"
  })
  try {
    $FileSaver.saveAs(
      new Blob([table_write], {type: "application/octet-stream"}),
      filename + ".xlsx"
    )
  } catch (e) {
    if (typeof console !== "undefined") {
      console.log(e, table_write)
    }
  }
  return table_write
}

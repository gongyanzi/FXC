// e.g. 02-01 -> 2023-01-01
export const getDateByMonthDate = (monthDate) => {
  if (monthDate) {
    const today = new Date()
    const thisYear = today.getFullYear()
    const thisYearDate = thisYear + "-" + monthDate
    const lastYearDate = (thisYear - 1) + "-" + monthDate
    return new Date(thisYearDate).getTime() > today.getTime() ? lastYearDate : thisYearDate
  }
  return monthDate
}

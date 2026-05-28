//邮箱
export function checkEmailRule(rule, value, callback) {
  let reg = /^[A-Za-z0-9\u4e00-\u9fa5]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
  if (value == "") {
    callback(new Error("请输入邮箱"))
  } else if (!reg.test(value)) {
    callback(new Error("输入的邮箱格式不正确"))
  } else {
    callback()
  }
}

//邮箱非必填
export function checkEmailRules(rule, value, callback) {
  let reg = /^[A-Za-z0-9\u4e00-\u9fa5]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
  if (!value) {
    callback()
  } else if (!reg.test(value)) {
    callback(new Error("输入的邮箱格式不正确"))
  } else {
    callback()
  }
}

export const checkNotRequiredEmailRule = (rule, value, callback) => {
  let reg = /^[A-Za-z0-9\u4e00-\u9fa5]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
  if (!value || reg.test(value)) {
    callback()
  } else {
    callback(new Error("输入的邮箱格式不正确"))
  }
}

// 匹配手机号
export function checkPhone(rule, value, callback) {
  const phoneReg = /^1[3456789]\d{9}$/
  if (!value) {
    return callback(new Error("电话号码不能为空"))
    // alert('电话号码不能为空')
  }
  setTimeout(() => {
    if (!Number.isInteger(+value)) {
      callback(new Error("请输入数字值"))
    } else {
      if (phoneReg.test(value)) {
        callback()
      } else {
        callback(new Error("电话号码格式不正确"))
      }
    }
  }, 100)
}

//大小写英文和数字下划线
export function benAndNumber(rule, value, callback) {
  let reg = /^[a-zA-Z0-9-\-*_/]*$/
  if (!value) {
    callback()
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("不可输入特殊字符"))
    }
  }, 100)
}

//大小写英文和数字
export function englishAndNumber(rule, value, callback) {
  let reg = /^[a-zA-Z0-9]*$/
  if (!value) {
    callback()
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入大小写英文和数字"))
    }
  }, 100)
}

// 正整数数字1-100
export function intAndNumber(rule, value, callback) {
  // 关键：值为空时直接通过校验（非必填）
  if (!value) {
    callback()
  }
  let reg = /^(100|[1-9][0-9]?)$/
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-100之间的正整数"))
    }
  }, 100)
}
// 1-10正整数数字
export function oneToTen(rule, value, callback) {
  let reg = /^(10|[1-9])$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-10之间的正整数"))
    }
  }, 100)
}

// 1-24正整数数字
export function oneToTwentyFour(rule, value, callback) {
  let reg = /^(2[0-4]|[1-9]|1[0-9])$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-24之间的正整数"))
    }
  }, 100)
}

// 0-180正整数数字
export function zeroToEighteenHundred(rule, value, callback) {
  // 匹配0-180之间的正整数
  let reg = /^(0|([1-9]\d?)|1[0-7]\d|180)$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入0-180之间的正整数"))
    }
  }, 100)
}


// 1-3600正整数数字
export function threeThousandToSixHundred(rule, value, callback) {
  let reg = /^([1-9]\d{0,2}|[1-2]\d{3}|3[0-5]\d{2}|3600)$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-3600之间的正整数"))
    }
  }, 100)
}

// 1-168正整数数字
export function oneToHundredSixtyEight(rule, value, callback) {
  const reg = /^(?:[1-9]\d?|1[0-5]\d|16[0-8])$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-3600之间的正整数"))
    }
  }, 100)
}

// 1-3正整数数字
export function oneToThree(rule, value, callback) {
  const reg = /^[1-3]$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-3600之间的正整数"))
    }
  }, 100)
}

// 30-900正整数数字
export function thirtyTonineHundred(rule, value, callback) {
  const reg = /^(?:[3-9]\d|1\d{2}|[2-8]\d{2}|900)$/
  if (!value) {
    callback()
  }
  if (!/^\d+$/.test(value)) {
    return callback(new Error("只能输入数字"))
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入1-3600之间的正整数"))
    }
  }, 100)
}

//数字和下划线
export function numberAndUnderline(rule, value, callback) {
  let reg = /^[0-9_]*$/
  if (!value) {
    callback()
  }
  setTimeout(() => {
    if (reg.test(value)) {
      callback()
    } else {
      callback(new Error("请输入数字和下划线"))
    }
  }, 100)
}

const SPECIAL_CHAR = "!@#$%^&*\\-+_=."

// 大小写英文数字和特殊字符8位
export const PWD_REGEX = new RegExp(
  "^(?![a-zA-Z]+$)"
    + "(?![A-Z0-9]+$)"
    + `(?![A-Z${SPECIAL_CHAR}]+$)`
    + "(?![a-z0-9]+$)"
    + `(?![a-z${SPECIAL_CHAR}]+$)`
    + `(?![0-9${SPECIAL_CHAR}]+$)`
    + `[a-zA-Z0-9${SPECIAL_CHAR}]{8,30}$`
)

export function checkLogin2(rule, value, callback) {
  if (!value) {
    callback()
  }
  setTimeout(() => {
    if (PWD_REGEX.test(value)) {
      callback()
    } else {
      callback(new Error("您输入的账号或密码错误，请重新输入"))
    }
  }, 100)
}

// 大小写英文数字和特殊字符8位
export function checkLogin3(rule, value, callback) {
  if (!value) {
    return callback(new Error("密码不能为空"))
  }
  setTimeout(() => {
    if (PWD_REGEX.test(value)) {
      callback()
    } else {
      callback(new Error("请输入8位以上数字，大小写英文，特殊字符四选三"))
    }
  }, 100)
}

export function checkLogin4(rule, value, callback) {
  if (!value) {
    callback()
  }
  setTimeout(() => {
    if (PWD_REGEX.test(value) && !(/\s/g.test(value))) {
      callback()
    } else {
      callback(new Error("请输入8位以上数字，大小写英文，特殊字符四选三，不允许输入空格"))
    }
  }, 100)
}

export function notab(rule, value, callback) {
  let reg = value.split(" ").join("").length
  if (value == "" || value == " ") {
    callback(new Error("请输入名称"))
  } else if (!reg) {
    callback(new Error("请输入正确内容"))
  } else {
    callback()
  }
}

export function isNumber(value) {
  return !isNaN(parseFloat(value)) && isFinite(value)
}

/**
 * 判断是否合法经度
 * @param long 经度
 * @returns {*|boolean} 是否合法
 */
export const isValidLong = long => isNumber(long) && long <= 180 && long >= -180

/**
 * 判断是否合法纬度
 * @param lat 纬度
 * @returns {*|boolean} 是否合法
 */
export const isValidLat = lat => isNumber(lat) && lat >= -90 && lat <= 90

// 正数正则
export const REGEX_POSITIVE_NUMBER = /^((0.\d{1,8})|([1-9]+\d*.\d{1,8})|([1-9]+\d*)|0)$/

// 整数正则
export const REGEX_INT = /^-?[1-9]\d*$/

// 正整数正则
export const REGEX_POSITIVE_INT = /^[1-9]\d*$/

export const REGEX_POSITIVE_INT_AND_0 = /^[0-9]\d*$/

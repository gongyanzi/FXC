export const DEFAULT_CONTACT_LABEL = {
  firstContactPerson: "业主",
  secondContactPerson: "物业",
  thirdContactPerson: "网络化人员"
}
/**
 * 获取消防系统初始表单
 * @param form 详情表单
 * @returns 消防系统初始表单
 */
export const getInitFireForm = (form) => {
  const {
    firstContactPerson, enableFirst, firstMsgSwitch, firstSwitch,
    secondContactPerson, enableSecond, secondMsgSwitch, secondSwitch,
    thirdContactPerson, enableThird, thirdMsgSwitch, thirdSwitch,
    securityPolicy
  } = form || {}
  return {
    // 第一责任人标签
    firstContactPerson,
    // 是否启用第一责任人 1：启用，0：禁用
    enableFirst,
    // 第一责任人短信开关 1：启用，0：禁用
    firstMsgSwitch,
    // 第一责任人电话开关 1：启用，0：禁用
    firstSwitch,
    // 第二责任人标签
    secondContactPerson,
    // 是否启用第二责任人 1：启用，0：禁用
    enableSecond,
    // 第二责任人短信开关 1：启用，0：禁用
    secondMsgSwitch,
    // 第二责任人电话开关 1：启用，0：禁用
    secondSwitch,
    // 第三责任人标签
    thirdContactPerson,
    // 是否启用第三责任人标签 1：启用，0：禁用
    enableThird,
    // 第三责任人短信开关 1：启用，0：禁用
    thirdMsgSwitch,
    // 第三责任人电话开关 1：启用，0：禁用
    thirdSwitch,
    // 禁止电动自行车充电 1：启用，0：禁用
    securityPolicy
  }
}

/**
 * 获取政教系统初始表单
 * @param form 详情表单
 * @returns 政教系统初始表单
 */
export const getInitEducationForm = (form) => {
  const {
    enableElectricSafety, resetCount, smsDelay, phoneDelay,
    userDelay, autoDelay, forcedOutage
  } = form || {}
  return {
    // 启用安全用电 1：启用，0：禁用
    enableElectricSafety,
    // 默认送电次数 （次）
    resetCount,
    // 短信发送延时 （秒）
    smsDelay,
    // 电话拨打延时 （秒）
    phoneDelay,
    // 人员查看（断电）延时 （秒）
    userDelay,
    // 自动恢复送电延时 （秒）
    autoDelay,
    // 是否强制断电  1：是，0：否
    forcedOutage
  }
}

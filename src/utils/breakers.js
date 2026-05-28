import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "./constants"

export const isRoom = domainType => domainType === DOMAIN_CATEGORY.ROOM.type

export const isDownTown = domainType => domainType === DOMAIN_CATEGORY.DOWN_TOWN.type
export const isDistributionRoom = breakerType => breakerType === DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type
export const isCabinet = breakerType => breakerType === EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type
export const isLoop = breakerType => breakerType === EQUIPMENT_TYPE.LOOP.type
export const isTransformer = breakerType => breakerType === EQUIPMENT_TYPE.TRANSFORMER.type
// 判断是否塑壳
export const isNdm = breakerType => breakerType === EQUIPMENT_TYPE.NDM.type
// 判断是否小断
export const isNdb = breakerType => breakerType === EQUIPMENT_TYPE.NDB.type
// 判断是否框架
export const isNdw = breakerType => breakerType === EQUIPMENT_TYPE.NDW.type
// 判断是否双电源
export const isNdq = breakerType => breakerType === EQUIPMENT_TYPE.NDQ.type
// 判断是否仪表
export const isDb = breakerType => breakerType === EQUIPMENT_TYPE.DB.type
// 判断是否低压断路器
export const isDYDLQ = breakerType => breakerType === EQUIPMENT_TYPE.DYDLQ.type
// 判断是否综保
export const isIntegratedProtector = breakerType => breakerType === EQUIPMENT_TYPE.ZHJDBHQ.type
// 判断是否传感器
export const isSensor = breakerType => breakerType === EQUIPMENT_TYPE.SENSOR.type
// 判断是否中压断路器
export const isMiddlePowerCircuit = breakerType => breakerType === EQUIPMENT_TYPE.ZYDLQ.type
export const isSXT = breakerType => breakerType === EQUIPMENT_TYPE.SXT.type//判断摄像头
//判断逆变器
export const isGs = breakerType => breakerType === EQUIPMENT_TYPE.GS.type
export const isProject = domainType => domainType === DOMAIN_CATEGORY.PROJECT.type
export const isBuilding = domainType => domainType === DOMAIN_CATEGORY.BUILDING.type
export const isFloor = domainType => domainType === DOMAIN_CATEGORY.FLOOR.type
export const isXsx = domainType => domainType === EQUIPMENT_TYPE.XSX.type
export const isDJ = domainType => domainType === EQUIPMENT_TYPE.DJ.type
export const isKBRSVG = domainType => domainType === EQUIPMENT_TYPE.KBRSVG.type
export const isZm = domainType => domainType === EQUIPMENT_TYPE.ZM.type
export const isKt = domainType => domainType === EQUIPMENT_TYPE.KT.type
export const isBpq = domainType => domainType === EQUIPMENT_TYPE.BPQ.type
export const isCDZ = domainType => domainType === EQUIPMENT_TYPE.CDZ.type

// 判断是否直流屏
export const isDirectScreen = (breakerType, protocol) => 
  breakerType === EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type &&
  protocol === EQUIPMENT_TYPE.GZDW.type

export const isEquipment = breakerType => isSensor(breakerType) || isMiddlePowerCircuit(breakerType)
    || isNdm(breakerType) || isNdb(breakerType) || isNdw(breakerType) || isDb(breakerType) || isNdq(breakerType)
    || isIntegratedProtector(breakerType) || isTransformer(breakerType) || isDYDLQ(breakerType) || isKBRSVG(breakerType)

// 判断是否低压断路器
export const isLowBreaker = breakerType => isNdm(breakerType) || isNdb(breakerType) || isNdw(breakerType)

// 判断是否断路器
export const isBreaker = breakerType => isMiddlePowerCircuit(breakerType) || isLowBreaker(breakerType)
//判断是否为负载 
export const isLoad = domainType => isZm(domainType) || isKt(domainType) || isCDZ(domainType)
// 判断是否带通讯 
export const isCommunicationFlag = breakerType => isBpq(breakerType) || isDJ(breakerType)
//isGs(breakerType) || isLowBreaker(breakerType) || isZm(breakerType) || isKt(breakerType)

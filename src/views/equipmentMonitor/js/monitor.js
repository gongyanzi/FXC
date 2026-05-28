import {EQUIPMENT_TYPE} from "./constants"


export const BREAKER_COMPONENT = {
  [EQUIPMENT_TYPE.NDB.type]: "circuitBreaker",
  [EQUIPMENT_TYPE.NDM.type]: "circuitBreaker",
  [EQUIPMENT_TYPE.DB.type]: "circuitBreaker",
  [EQUIPMENT_TYPE.EM.type]: "circuitBreaker",
  [EQUIPMENT_TYPE.EF.type]: "circuitBreaker"
}

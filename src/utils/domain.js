import {DOMAIN_ICON} from "./constants"

export const getDomainIcon = (domainType) => {
  return DOMAIN_ICON[domainType] || "allIcon"
}

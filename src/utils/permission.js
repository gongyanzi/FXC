// import store from "../store"
// import {forEach, some} from "lodash"
// import Vue from "vue"

// const permission = Vue.directive("permission", {
//   inserted: function (el, binding, vnode){
//     Vue.prototype.isSelectedMenu(store.state.login.selectmenu, vnode.context.$route.path, binding, el)
//   }
// })
// Vue.prototype.isSelectedMenu = function (menu, currentUrl, binding, el) {
//   if(menu.routeUrl === currentUrl){
//     if(!some(menu.children, {menuId: binding.value})){
//       el.parentNode.removeChild(el)
//     }
//   }else{
//     forEach(menu.children, sub => Vue.prototype.isSelectedMenu(sub, currentUrl, binding, el))
//   }
// }
// export {permission}


// 递归检查是否有权限（查找button数组中是否包含目标menuId）
export function checkPermission(menuData, targetMenuId) {
  // 如果是数组，遍历每个元素递归检查
  if (Array.isArray(menuData)) {
    for (const menu of menuData) {
      if (checkPermission(menu, targetMenuId)) {
        return true
      }
    }
    return false
  }

  // 如果是单个菜单对象，先检查自身的button数组
  if (menuData && menuData.button && Array.isArray(menuData.button)) {
    const found = menuData.button.find(btn => btn.menuId === targetMenuId)
    if (found) {
      return true
    }
  }

  // 递归检查子菜单（children）
  if (menuData && menuData.children && Array.isArray(menuData.children) && menuData.children.length > 0) {
    return checkPermission(menuData.children, targetMenuId)
  }

  return false
}
// 权限指令 - 用于控制按钮显示隐藏
export default {
  install(Vue) {
    // 注册全局指令 v-permission
    Vue.directive("permission", {
      // 绑定元素插入父节点时调用
      inserted(el, binding, vnode) {

        // 获取指令参数（获取button传入的menuId）
        const requiredMenuId = binding.value

        // 未传入menuId时默认隐藏
        if (!requiredMenuId) {
          // 如果没有传入menuId，默认隐藏
          el.style.display = "none"
          return
        }
        
        // 从Vue实例中获取权限菜单数据,这里假设权限数据存储在$store的state中
        const permissionData = vnode.context.$store.state.login.exactCurrentMenu
        
        // 查找是否有权限
        const hasPermission = checkPermission(permissionData, requiredMenuId)
        
        // 没有权限则隐藏元素
        if (!hasPermission) {
          el.style.display = "none"
          // 移除元素以防占用空间
          // el.parentNode && el.parentNode.removeChild(el);
        }
      }
    })
  }
}   

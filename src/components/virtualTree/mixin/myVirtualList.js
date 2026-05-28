import Vue from "vue"
import VirtualList from "vue-virtual-scroll-list"
import {Item, Slot} from "vue-virtual-scroll-list/src/item"
import {findIndex} from "lodash"

const EVENT_TYPE = {
  ITEM: "item_resize",
  SLOT: "slot_resize"
}
const SLOT_TYPE = {
  HEADER: "thead", // string value also use for aria role attribute
  FOOTER: "tfoot"
}

const myVirtualList = Vue.extend({
  name: "my-virtual-list",
  extends: VirtualList,
  render(h) {
    let {slots, extraRender} = this.getRenderSlots(h)
    const {header, footer} = this.$slots
    const {padFront, padBehind} = this.range
    const {
      isHorizontal,
      pageMode,
      rootTag,
      wrapTag,
      wrapClass,
      wrapStyle,
      headerTag,
      headerClass,
      headerStyle,
      footerTag,
      footerClass,
      footerStyle
    } = this
    let nodeHeight = padFront / this.range.start
    let extraPadding = extraRender * (this.range.start ? nodeHeight : 0)
    const paddingTop = padFront - extraPadding
    const paddingBottom = ((slots.length - extraRender + this.range.start) >= this.dataSources?.length) ? 0 : padBehind
    const padding = isHorizontal ? `0px ${padBehind}px 0px ${padFront}px` : `${paddingTop}px 0px ${paddingBottom}px`
    const paddingStyle = {padding}
    const wrapperStyle = wrapStyle ? Object.assign({}, wrapStyle, paddingStyle) : paddingStyle

    return h(rootTag, {
      ref: "root",
      on: {
        "&scroll": !pageMode && this.onScroll
      }
    }, [
      // header slot
      header ? h(Slot, {
        class: headerClass,
        style: headerStyle,
        props: {
          tag: headerTag,
          event: EVENT_TYPE.SLOT,
          uniqueKey: SLOT_TYPE.HEADER
        }
      }, header) : null,

      // main list
      h(wrapTag, {
        class: wrapClass,
        attrs: {
          role: "group"
        },
        style: wrapperStyle
      }, slots),

      // footer slot
      footer ? h(Slot, {
        class: footerClass,
        style: footerStyle,
        props: {
          tag: footerTag,
          event: EVENT_TYPE.SLOT,
          uniqueKey: SLOT_TYPE.FOOTER
        }
      }, footer) : null,

      // an empty element use to scroll to bottom
      h("div", {
        ref: "shepherd",
        style: {
          width: isHorizontal ? "0px" : "100%",
          height: isHorizontal ? "100%" : "0px"
        }
      })
    ])
  },
  methods: {
    getRenderSlots(h) {
      const slots = []
      const {start, end} = this.range
      const {dataSources} = this
      const slotComponent = this.$scopedSlots && this.$scopedSlots.item
      const renderItems = []
      let extraRender = 0 // 为了连线而额外绘制的在渲染区域上方的节点的数量

      if (start > 0) {
        for (let i = start - 1; i >= 0; i--) {
          const dataSource = dataSources[i] || {}
          if (dataSource.expanded && dataSource.childNodes?.length) {
            const lastChild = dataSource.childNodes[dataSource.childNodes.length - 1]
            const lastChildIndex = findIndex(dataSources, item => item === lastChild)
            if (lastChildIndex >= start) {
              const dom = this.createListItemDom(i, dataSource, h, slotComponent)
              dom && slots.unshift(dom)
              renderItems.unshift(dataSource)
              extraRender++
            }
          }
        }
      }
      for (let index = start; index <= end; index++) {
        const dataSource = dataSources[index]
        const dom = this.createListItemDom(index, dataSource, h, slotComponent)
        dom && slots.push(dom)
        renderItems.push(dataSource)
      }
      this.$emit("afterRender", renderItems, start, end, extraRender)
      return {slots, extraRender}
    },
    createListItemDom(index, dataSource, h, slotComponent) {
      if (dataSource) {
        const {
          dataKey,
          itemClass,
          itemTag,
          itemStyle,
          isHorizontal,
          extraProps,
          dataComponent,
          itemScopedSlots
        } = this
        const uniqueKey = typeof dataKey === "function" ? dataKey(dataSource) : dataSource[dataKey]
        if (typeof uniqueKey === "string" || typeof uniqueKey === "number") {
          return h(Item, {
            props: {
              index,
              tag: itemTag,
              event: EVENT_TYPE.ITEM,
              horizontal: isHorizontal,
              uniqueKey: uniqueKey,
              source: dataSource,
              extraProps: extraProps,
              component: dataComponent,
              slotComponent: slotComponent,
              scopedSlots: itemScopedSlots
            },
            style: itemStyle,
            class: `${itemClass}${this.itemClassAdd ? " " + this.itemClassAdd(index) : ""}`
          })
        } else {
          console.warn(`Cannot get the data-key '${dataKey}' from data-sources.`)
        }
      } else {
        console.warn(`Cannot get the index '${index}' from data-sources.`)
      }
    }
  }
})

export default myVirtualList

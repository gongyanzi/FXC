import Vue from "vue"
import Connect from "./node.vue"
import {isProject} from "utils/breakers"

export default function registerConnect (lf, clickPlus, selectNode) {
  lf.register("connect", ({HtmlNode, HtmlNodeModel}) => {
    class ConnectNode extends HtmlNode {
   
      setHtml(rootEl) {
        const {properties} = this.props.model
        let model = this.props.model
        const el = document.createElement("div")
        rootEl.innerHTML = ""
        rootEl.appendChild(el)
        const Profile = Vue.extend({
          render: function (h) {
            return h(Connect, {
              props: {
                name: properties.name,
                model: model,
                lf: lf
              },
              on: {
                "select-button": (e) => {
                  clickPlus(e, model)
                },

                "select-tree": (val) => {
                  selectNode(val)
                }
              }
            })
          }
        })
        new Profile().$mount(el)
      }
    }
    class ConnectNodeModel extends HtmlNodeModel {
      initNodeData(data) {
        if (data.text) {
          data.text.value = data.properties.value
          data.text.editable = false
        }
        super.initNodeData(data)
        const isProjectDomain = isProject(data.properties?.domainType)
        let width = isProjectDomain ? 200 : 170
        let height = isProjectDomain ? 72 : 64
        this.width = width
        this.height = height
        this.anchorsOffset = [
          [width / 2, 0],
          [0, height / 2],
          [-width / 2, 0],
          [0, -height / 2]
        ]
      }
    }
    return {
      view: ConnectNode,
      model: ConnectNodeModel
    }
  })
}

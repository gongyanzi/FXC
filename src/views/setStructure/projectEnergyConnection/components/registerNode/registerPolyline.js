import {CurvedEdge, CurvedEdgeModel} from "@logicflow/extension"
export default function registerPolyline (lf) {
  lf.register("polyline", () => {
    class myCurvedEdge extends CurvedEdge {}
    class myCurvedEdgeModel extends CurvedEdgeModel {
      initEdgeData(data) {
        super.initEdgeData(data)
        this.radius = 5
      }
      getEdgeStyle() {
        const style = super.getEdgeStyle()
        style.strokeWidth = 2
        style.stroke = "var(--fontColorDisabled)"
        return style
      }
      getArrowStyle() {
        const style = super.getArrowStyle()
        style.stroke = "var(--fontColorDisabled)"
        style.verticalLength = 0
        style.offset = 0
        return style
      }
      setAttributes() {
        this.isAnimation = false
      }
    }
    return {
      view: myCurvedEdge,
      model: myCurvedEdgeModel
    }
  })
}

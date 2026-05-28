import Vue from "vue"
import loding from "components/extendComponent/loding/index.js"
import vkinput from "components/extendComponent/input/vkinput.vue"
import warrpTemp from "components/warrpTemp/warrpTemp.vue"
import warrpTempZY from "components/warrpTemp/warrpTempZY.vue"
import warrpTempLR from "components/warrpTemp/warrpTempLR.vue"
import {GridItem, GridLayout} from "vue-grid-layout"
import {
  Alert,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  ButtonGroup,
  Checkbox,
  CheckboxButton,
  CheckboxGroup,
  Col,
  Drawer,
  Form,
  FormItem,
  Icon,
  Input,
  InputNumber,
  Message,
  MessageBox,
  Notification,
  Option,
  OptionGroup,
  Pagination,
  Radio,
  RadioButton,
  RadioGroup,
  Row,
  Select,
  Switch,
  Tooltip
} from "element-ui"
import VueDraggable from "vuedraggable"

Vue.component("VueDraggable", VueDraggable)

export default {
  loding,
  vkinput,
  warrpTemp,
  warrpTempZY,
  warrpTempLR
}

Vue.use(Drawer)
Vue.use(Pagination)
// Vue.use(Dropdown);
// Vue.use(DropdownMenu);
// Vue.use(DropdownItem);
// Vue.use(Menu);
// Vue.use(Submenu);
// Vue.use(MenuItem);
// Vue.use(MenuItemGroup);
Vue.use(Input)
Vue.use(InputNumber)
Vue.use(Radio)
Vue.use(RadioGroup)
Vue.use(RadioButton)
Vue.use(Checkbox)
Vue.use(CheckboxButton)
Vue.use(CheckboxGroup)
Vue.use(Switch)
Vue.use(Select)
Vue.use(Option)
Vue.use(OptionGroup)
Vue.use(Button)
Vue.use(ButtonGroup)
// Vue.use(DatePicker);
// Vue.use(TimeSelect);
// Vue.use(TimePicker);
Vue.use(Breadcrumb)
Vue.use(BreadcrumbItem)
Vue.use(Form)
Vue.use(FormItem)
// Vue.use(Tabs);
// Vue.use(TabPane);
// Vue.use(Tag);
// Vue.use(Tree);
Vue.use(Alert)
// Vue.use(Slider);
Vue.use(Icon)
Vue.use(Row)
Vue.use(Col)
Vue.use(Tooltip)
// Vue.use(Upload);

Vue.use(GridItem)
Vue.use(GridLayout)
Vue.prototype.$msgbox = MessageBox
Vue.prototype.$alert = MessageBox.alert
Vue.prototype.$confirm = MessageBox.confirm
Vue.prototype.$prompt = MessageBox.prompt
Vue.prototype.$notify = Notification
Vue.prototype.$message = Message

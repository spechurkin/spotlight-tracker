import { MODULE_ID } from "./constants.js";

export function addSpotlightSceneControl(controls, { title, visible, open }) {
  if (!visible || !Array.isArray(controls)) return null;
  const group = controls.find((control) => control.name === "token") ?? controls[0];
  if (!Array.isArray(group?.tools) || group.tools.some((tool) => tool.name === `${MODULE_ID}-open`)) return null;
  const tool = { name: `${MODULE_ID}-open`, title, icon: "fas fa-person-rays", button: true, visible: true, onClick: open };
  group.tools.push(tool);
  return tool;
}

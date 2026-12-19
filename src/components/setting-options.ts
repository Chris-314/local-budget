import type { NamedSetting } from "../models/settings";

export function settingOptions(settings: readonly NamedSetting[]) {
  return settings.map(setting => ({ value: setting.value, label: setting.label }));
}

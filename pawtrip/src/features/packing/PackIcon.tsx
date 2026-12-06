import { Icon, type IconName } from '@/components/ui/Icon';

const KINDS: [IconName, RegExp][] = [
  ['pack-dog', /狗|宠|犬|dog|pet|puppy/i],
  ['pack-docs', /证|件|文件|票|doc|passport|id\b|paper|ticket|travel/i],
  ['pack-health', /药|医|健康|急救|health|medic|first.?aid|pharm/i],
  ['pack-electronics', /电|数码|充|设备|electr|tech|gadget|charg|device|camera/i],
  ['pack-toiletries', /洗|护肤|护理|个护|卫生|化妆|toilet|hygiene|bath|skin|care|beauty/i],
  ['pack-clothes', /衣|服|鞋|袜|帽|穿|cloth|wear|shoe|apparel|outfit/i],
  ['pack-food', /食|吃|饮|餐|零食|水果|food|snack|drink|meal|water/i],
  ['pack-outdoors', /户外|露营|运动|徒步|装备|outdoor|camp|hike|sport|gear/i],
];

/** The icon of a packing category: matched by its name (any language), the suitcase for everything else. */
export function packIconName(category: string): IconName {
  return KINDS.find(([, re]) => re.test(category))?.[0] ?? 'pack-other';
}

export function PackIcon({ category, size = 28 }: { category: string; size?: number }) {
  return <Icon name={packIconName(category)} size={size} />;
}

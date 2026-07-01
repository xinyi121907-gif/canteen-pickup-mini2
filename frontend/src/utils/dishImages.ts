const DEFAULT_DISH_IMAGE = '/images/dishes/default.jpg';

const DISH_IMAGE_MAP: Record<string, string> = {
  '牛肉面': '/images/dishes/beef-noodle.jpg',
  '蛋炒饭': '/images/dishes/egg-fried-rice.jpg',
  '扬州炒饭': '/images/dishes/yangzhou-rice.jpg',
  '手工水饺': '/images/dishes/dumpling.jpg',

  '宫保鸡丁': '/images/dishes/gongbaojiding.jpg',
  '鱼香肉丝': '/images/dishes/yuxiangrousi.jpg',
  '回锅肉': '/images/dishes/huiguorou.jpg',
  '清炒时蔬': '/images/dishes/stir-fried-veg.jpg',
  '包菜炒肉': '/images/dishes/baocaichaorou.jpg',
  '小炒牛肉': '/images/dishes/xiaochaoniurou.jpg',
  '东坡肉': '/images/dishes/dongporou.jpg',
  '松鼠鱼': '/images/dishes/songshuyu.jpg',
  '清蒸鲈鱼': '/images/dishes/qingzhengluyu.jpg',
  '臭鳜鱼': '/images/dishes/chouguiyu.jpg',
  '烤鸭': '/images/dishes/kaoya.jpg',
  '酸菜鱼': '/images/dishes/suancaiyu.jpg',
  '辣子鸡': '/images/dishes/laziji.jpg',
  '毛血旺': '/images/dishes/maoxuewang.jpg',
  '烤鱼': '/images/dishes/kaoyu.jpg',
  '炸土豆片': '/images/dishes/zhatudoupian.jpg',
  '牛蛙': '/images/dishes/niuwa.jpg',
  '水煮肉片': '/images/dishes/shuizhuroupian.jpg',

  '鸡扒饭': '/images/dishes/jipafan.jpg',
  '猪扒饭': '/images/dishes/zhupafan.jpg',
  '炒面': '/images/dishes/chaomian.jpg',
  '四川凉拌面': '/images/dishes/sichuanliangbanmian.jpg',
  '意大利面': '/images/dishes/yidailimian.jpg',
  '寿司': '/images/dishes/shousi.jpg',
  '菠萝包': '/images/dishes/boluobao.jpg',
  '桥头排骨': '/images/dishes/qiaotoupaigu.jpg',
  '炸鸡': '/images/dishes/zhaji.jpg',

  '冰可乐': '/images/dishes/cola.jpg',
  '柠檬水': '/images/dishes/lemonade.jpg',
  '牛奶': '/images/dishes/niunai.jpg',
  '奶茶': '/images/dishes/naicha.jpg',
  '酸奶': '/images/dishes/suannai.jpg',

  '芒果布丁': '/images/dishes/mangguobuding.jpg',
  '抹茶蛋糕': '/images/dishes/mochadangao.jpg',
  '榴莲飘香': '/images/dishes/liulianpiaoxiang.jpg',
  '榴莲班戟': '/images/dishes/liulianbanji.jpg',
  '芒果班戟': '/images/dishes/mangguobanji.jpg',
};

export function resolveDishImage(dish: {
  name: string;
  image?: string | null;
  imageUrl?: string | null;
}): string {
  return DISH_IMAGE_MAP[dish.name] || dish.image || dish.imageUrl || DEFAULT_DISH_IMAGE;
}

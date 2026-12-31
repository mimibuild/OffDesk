# OffDesk · 人不在工位 🌏

**把这一年，装进一颗可以在指尖转动的手绘地球。**

Spin a hand-drawn globe, land in a city and flip through your illustrated journal. A static website that works offline.

<p align="center">
  <img src="docs/globe.png" width="31%" alt="手绘地球和城市地标">
  <img src="docs/scene.png" width="31%" alt="青岛的帆船与月份切换">
  <img src="docs/comic.png" width="31%" alt="北京的自行车漫画">
</p>

示例《周日明信片》里，有人在北京借了辆铃不响的自行车，后来又跑到青岛，追着一艘小帆船画画。五座城市、六篇手记，都是虚构的。你可以把它们换成自己的出差记录、旅行故事或朋友间的回忆。

## 先转一转

1. 在 GitHub 点 **Code → Download ZIP**，解压整个文件夹。
2. 双击 `index.html`。无需安装依赖、登录账号或申请 API Key。
3. 拖动地球，点城市地标或底部月份。试试 **7 月**，左右切换两篇青岛手记。
4. 点 **看漫画** 逐格展开，或点 **随机降落**。左侧播放键按日期回放，最后一站有尾声。

电脑上也可以使用方向键、加减键和 Esc。阅读进度只保存在当前浏览器，清空浏览器存储会移除已读标记。

## 写自己的第一篇

打开 [journal.js](journal.js)，保留文件结构，修改标题、年份、地图中心和城市。把 `entries` 方括号里的示例换成这条，保存后刷新网页。

```js
{
  key: 'first', city: 'qd', date: '2026-06-07',
  title: '六点的海', scene: 'boat',
  note: ['闹钟响过三次，总算爬起来了。', '到海边才发现，卖早饭的叔叔来得更早。'],
  panels: ['赶早看海。', '有人比我更早。']
}
```

- `key` 是这篇手记的唯一编号。用字母、数字、下划线或短横线。改了标题也可以保持编号不变。
- `city` 对应 `cities` 里的键。城市用 `['城市名', 经度, 纬度, '图标', 水平偏移, 垂直偏移]` 表示，偏移可省略。新城市可以用通用图标 `hamlet`。只有写过手记的城市才会出现。
- `date` 与 `year` 保持同年。时间轴和总数由数据生成。同一天的手记按填写顺序展示。路线只表示先后顺序。
- `scene` 可选 `cyclist`、`hiker`、`boat`、`flight`、`fishing`、`grove`、`snowy`、`pathTrain` 等。更多图案见 [art.js](art.js)。
- `note` 每项是一段正文，`panels` 是上下两格的短句。`intro` 用在目录，`ending` 至少写两句。
- 直接打开某一站可在地址末尾加 `#stop-first`。对应漫画为 `#comic-first`，全年回放为 `#replay`。

## 换成自己的插画

把图片放入 `assets/`，文件名使用英文、数字、短横线或下划线。给手记增加以下可选字段，注意字段间的逗号。

```js
sticker: 'assets/boat.png',
comic: 'assets/boat-page.webp'
```

推荐用横向透明 PNG 做地图和正文贴片。漫画请用上下两格、分界线在正中的方形整页，画内文字随图提供。两句 `panels` 仍用于无障碍说明。省略图片字段即可使用内置矢量场景。

[插画 Skill](skills/offdesk-illustration/SKILL.md) 包含画风、构图与验收方法。可选用 Node.js 在仓库根目录运行 `node skills/offdesk-illustration/scripts/brief.cjs trip`，只输出提示词。网站本身没有接入在线生图服务。

## 分享与开发

把整个目录放在静态网站根目录或子目录即可。**发布前检查手记、图片和文件元数据。** 数据直接写在网页文件里，任何能访问网页的人都可以读取。只在本机使用时，无需上传任何东西。

使用 Node.js 20 或更高版本运行 `node tests/config.cjs` 验证示例配置。浏览器回归测试需要 Playwright 和 Chrome，运行 `node tests/browser.cjs`。测试针对随附示例，换成自己的故事后，示例断言也需要同步修改。

## 许可与致谢

模板代码和自制示例按 [MIT](LICENSE) 许可发布。第三方组件沿用各自许可，分发时请保留相应声明。

- D3 Array、D3 Geo、GeographicLib、TopoJSON Client 和 world-atlas 的声明见 [lib/credits.txt](lib/credits.txt)。
- 海岸线来自 [world-atlas](https://github.com/topojson/world-atlas) 与 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)，本项目将两档精度的数据封装为本地脚本。
- 字体 [Gaegu](gaegu-license.txt) 和 [站酷快乐体](kuaile-license.txt) 使用 SIL Open Font License 1.1。

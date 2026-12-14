# dsh-eva-theme

[![npm version](https://img.shields.io/npm/v/dsh-eva-theme.svg)](https://www.npmjs.com/package/dsh-eva-theme)

新世纪福音战士风格的 DeepSeek Harness 桌面版皮肤。深色为 **Original**（EVA-UI 1995 放送质感的橙黑），浅色为 **Sync**（DeepSeek 鲸鱼蓝配白）。整机换肤只走宿主主题令牌，不替换、不重排任何宿主组件。

- 适用：DeepSeek Harness Desktop（`dsh` ≥ 0.2.2-rc.3）
- 技术：React 客户端插件；视觉语言与令牌来自 [Evangelion UI](https://www.ff.bio/ui/evangelion)（MIT）
- 许可：MIT（字体为 OFL，见 `THIRD_PARTY_NOTICES.md`）

## 两套配色

| | Original（深色） | Sync（浅色） |
|---|---|---|
| 地面 | `#060405` 近黑 | `#f4f7fe` 冷白 |
| 面板 | `#0b0607` / `#12090a` | `#ffffff` / `#eef3ff` |
| 主色 | `#f08724` 琥珀 | `#4D6BFE` 鲸鱼蓝 |
| 告警 | `#e31c18` 朱红 | `#d92d20` |
| 正常 | `#5ee39b` 冰薄荷 | `#0f9d6b` |
| 正文 | `#f4e8dc` 米白 | `#0b1226` 墨蓝 |
| 圆角 | 2–8px（直角化） | 2–8px（直角化） |

两套配色都绑定宿主的「浅色 / 深色」偏好：`外观 → 深色` 得到 Original，`外观 → 浅色` 得到 Sync，`外观 → 跟随系统` 随系统切换。因此所选方案会被宿主持久化，并与系统主题保持一致。

## 截图

| 深色 · Original | 浅色 · Sync |
|---|---|
| ![深色主题 Original：橙黑界面、EVA 战术状态条与六角场空状态](docs/screenshots/Dark.png) | ![浅色主题 Sync：鲸蓝白界面与同一套装饰](docs/screenshots/Light.png) |

## 功能

1. **整机换肤**：通过 `ctx.theme.overrideTokens` 覆盖约 150 个 `--dsw-*` 令牌，并把输入框描边换成亮橙（深色）/ 亮蓝（浅色）加同色柔光（背景、边框、文字、按钮、菜单、代码块、diff、滚动条、状态色、侧边栏等），并把圆角令牌整体收紧为 EVA 式的直角几何。
2. **战术状态条**（输入框下方）：`EVA-01 / ORIGINAL` 或 `EVA-00 / SYNC` 标识、同调率条、活動限界 5 分钟倒计时与三枚六角指示。纯装饰，`aria-hidden`，可在设置中关闭。
3. **扫描线纹理**：全屏 1px CRT 细纹 + 边缘暗角，深色更明显，挂在 `html::after` 上且 `pointer-events: none`，尊重 `prefers-reduced-motion`。
4. **六角场空状态**：空白会话时在视口中央叠一层 HUD（六角栅格、旋转虚线准星、四角括号、`六角場 / HEX FIELD` 标签），`pointer-events: none`，不影响会话布局与滚动。
5. **设置行**：`设置 › 通用 › EVA 皮肤`，两张配色卡片（`01 ORIGINAL / 初号機`、`00 SYNC / 零号機`，点击即把宿主偏好固定为该方案；偏好为「跟随系统」时行内会提示）、皮肤总开关、三项装饰开关，全部即时生效并持久化。

关闭总开关会立刻移除令牌层与全部 `data-eva-*` 属性，界面逐像素还原宿主样式。

## 安装

**从 npm 获取（推荐）**：打开 Harness 的 **插件** 页面，选择 **添加插件**，填入包名

```
dsh-eva-theme
```

**从本地目录获取**：

1. 克隆仓库并安装依赖：

   ```sh
   git clone https://github.com/aliasmaya/dsh-eva-theme.git
   cd dsh-eva-theme
   pnpm install   # Host 半部分依赖 @deepseek-ai/schemastery
   ```

2. 在 **插件** 页面选择 **添加插件**，指向该目录。
3. 启用后界面即时换肤；战术状态条与六角场在会话中显示。

安装后在 `设置 › 通用` 找到「EVA 皮肤」行；「深色 / 浅色」仍在 `设置 › 通用 › 外观` 中切换。

## 选项

| 选项 | 默认 | 说明 |
|---|---|---|
| 启用皮肤 | 开 | 总开关；关闭即还原宿主样式 |
| 战术状态条 | 开 | 输入框下方的同步率 / 活动限界条 |
| 扫描线纹理 | 开 | 全屏 CRT 细纹与暗角 |
| 六角场空状态 | 开 | 空白会话的 HUD 背景纹理 |

选项保存在插件配置中（随 profile 持久化），不需要重启。

## 字体

显示字体使用 EVA-UI 指定的 **Barlow Condensed**、**Share Tech Mono**、**Shippori Mincho B1**，通过 Google Fonts 在线加载（`display=swap`）。无网络或加载失败时静默回退到系统窄体 / 等宽 / 明朝体。正文与代码字体不使用这些字体，以保证中英文长文阅读与代码对齐。

## 已知限制

- 扫描线与六角场是**视觉纹理**而非信息：不会拦截鼠标事件，也不参与无障碍树。
- 战术状态条中的同调率与活動限界是装饰性数值，不反映真实会话指标。
- **本皮肤会覆盖同一批主题令牌，请与其它换肤 / 主题构建插件（例如 `dsh-hero-theme`）二选一启用**：两个插件都通过 `ctx.theme.overrideTokens` 叠加令牌层，后注册的一层会覆盖前一层，混用会出现配色互相抢优先级。
- 第三方插件若自行注入样式或覆盖同一批主题令牌，可能出现视觉叠加；本插件只覆盖 `--dsw-*` 令牌与自己的 `dsh-eva-*` 类名。
- 浅色方案的对比度按 WCAG AA 正文标准取值，但个别宿主组件若写死浅色，仍可能与本皮肤不协调。

## 致谢与商标

设计语言、配色令牌与排版参考 [Evangelion UI](https://www.ff.bio/ui/evangelion)（作者 [@spaces_sc](https://x.com/spaces_sc)，MIT）。本插件与《新世纪福音战士》版权方无关联，未使用 NERV、GAINAX、khara 的任何官方素材；图标与预览图为原创几何图形。

## English

An Evangelion-inspired skin for DeepSeek Harness Desktop. Dark is the EVA-UI **Original** amber-on-black palette; light is a **DeepSeek whale blue on white** palette. Both are bound to the host light/dark preference, so the standard Appearance switch and `system` following keep working. Adds an optional tactical status bar under the composer, a scanline texture and a hex-field empty state. MIT licensed; see `THIRD_PARTY_NOTICES.md` for font and design-language attribution.

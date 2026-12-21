# Research: 配置页面 UI 对齐 DSH 原生风格

## 1. 宿主容器与 `plugins.row.config` 槽位契约

- **Decision**: 移除配置页顶部的自定义 `<h2>` 主标题、总说明段落与 `maxWidth: 1200` 外层包装，顶层直接以 `<SettingsForm>` 渲染内容区，继承宿主 `RowDetail` 提供的页头、`960px` 最大宽度与页面留白。
- **Rationale**: 宿主 `@deepseek-ai/dsh-client-ui-plugin-manager` 的 `RowDetail` 已在 `plugins.row.config` 槽位上方渲染插件图标、标题、包名与描述，并为配置区块提供 `max-width: 960px` 与 `32px` 区块间距。官方内置配置页（如 Shell、Web Search、Agent Loop）均不重复绘制页头。
- **Alternatives Considered**:
  - 保留页面子标题「分组管理」：多一层重复层级且拉长首屏垂直占用，拒绝。

## 2. 宿主组件复用与版本核对（`@deepseek-ai/dsh-client-ui-primitives` `0.3.0-rc.1`）

- **Decision**: 直接复用锁定版本 `0.3.0-rc.1` 的 `@deepseek-ai/dsh-client-ui-primitives/client` 导出的 `Button`、`Tag`、`Switch`、`Tooltip`、`Menu`、`SettingsForm`、`SettingsValueField` 及产品图标（`IconPlusOutlineRegular`、`IconSparkleRegular`、`IconSearchOutlineRegular`、`IconCloseCircleFillRegular`、`IconChevronDownOutlineRegular`、`IconTrashOutlineRegular`、`IconFolderOpenOutlineRegular`、`IconWarningOutlineRegular`、`IconRefreshOutlineRegular`、`IconDragHandleOutlineRegular`）。
- **Rationale**: 符合宪章原则 VI「优先引用 DSH 自带的前端组件与 CSS」，且 `@deepseek-ai/dsh-client-ui-primitives/client` 属于 `tsdown.config.ts` 的 `PLATFORM_MODULES`，运行时复用宿主实例，不增加打包体积。已在 worktree 安装锁定依赖并核对各组件 Props 签名与样式模块。
- **Alternatives Considered**:
  - 全部手工复制组件源码到本仓库：违背宪章原则 VI 优先复用原生组件的原则，且引入冗余维护成本。
  - 对筛选输入框使用无右侧插槽的 `<Input>`：无法原生在框内右侧放置清除图标按钮，因此筛选框复用 `<Input>` 的精确 CSS token 与尺寸规范（`32px` 高、`--dsw-radius-md`、`0.5px solid --dsw-alias-border-l4`、`--dsw-alias-bg-layer-1`、聚焦变蓝边），并在框内嵌前置搜索图标与后置清除图标按钮。

## 3. 明暗主题表面层与圆角、字阶规范

- **Decision**:
  - 卡片容器采用 `--dsw-alias-settings-card-fill` 背景、`0.5px solid var(--dsw-alias-settings-card-stroke)` 描边与 `--dsw-radius-xl`（`20px`）圆角。
  - 配置选项面板与次级模块底色采用 `--dsw-alias-bg-module-platform` 与 `--dsw-radius-lg`（`16px`）圆角。
  - 技能条目采用 `--dsw-alias-bg-module-platform` 背景、`0.5px solid var(--dsw-alias-border-l3)` 描边与 `--dsw-radius-sm`（`8px`）圆角；内部移动触发器透明底，悬停或展开时切至 `--dsw-alias-interactive-bg-hover`。
  - 拖拽目标放置高亮采用 `--dsw-alias-state-business-primary` 边框与 `color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent)` 柔和蓝底。
  - 全页标题与强调字重统一为 `500`，次级提示与空态文字采用 `--dsw-alias-label-tertiary`。
- **Rationale**: DSH 浅色模式下 `--dsw-alias-bg-base` 与 `--dsw-alias-bg-layer-1/2/3` 同为纯白，只有切换至宿主语义表面 token（`settings-card-*`、`bg-module-platform`）才能在浅色和深色主题下都获得清晰、自然的视觉层次。
- **Alternatives Considered**:
  - 继续使用 `--dsw-alias-bg-layer-1/2`：在浅色主题下各层全白塌陷，无法对齐宿主视觉，拒绝。

## 4. 状态横幅、行内校验、焦点环与滚动条

- **Decision**:
  - 页面级错误横幅采用 `--dsw-alias-interactive-bg-hover-danger` 柔底、`color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent)` 边框、前置 `IconWarningOutlineRegular` 图标与 `--dsw-alias-label-primary` 正文。
  - 页面级警告横幅采用 `--dsw-alias-state-warn-tertiary` 柔底、前置琥珀色 `IconWarningOutlineRegular` 图标与 `--dsw-alias-label-secondary` 正文。
  - 字段级校验错误采用无边框、无背景的 `12px` `--dsw-alias-state-error-primary` 纯文字，紧贴对应输入框下方。
  - 键盘焦点环复用宿主变量 `var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary))`；输入框聚焦仅切换边框色为 `--dsw-alias-state-business-primary`。
  - 全部 `:hover` 规则包裹在 `@media (hover: hover)` 内。
  - 成员列表滚动容器移除硬编码 8px 粗滚动条，改为声明 `--dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2)` 与 `--dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2)` 继承宿主 5px 细滚动条。
- **Rationale**: 严格对齐宿主 `PluginManagerPage`、`DiscoverSection`、`fields.module.css` 与 `ui-theme` 的焦点和滚动条契约。
- **Alternatives Considered**:
  - 保留手写 8px 滚动条与黑白焦点环：在宿主界面内显得粗糙突兀，拒绝。

## 5. 样式组织方式

- **Decision**: 将组件级样式统一整理为作用域限定的 CSS 样式表文本（作用域前缀 `[data-skill-folder-page]`，类名统一 `sf-*` 前缀），通过组件内 `<style data-skill-folder-styles>` 随组件挂载和卸载管理，消除大量难以表达伪类、媒体查询和状态属性的零散内联对象。
- **Rationale**: 遵循 DSH 前端插件规范（组件卸载自动清理样式，不向 `document.head` 泄露全局样式），可完整支持 `@media (hover: hover)`、`:focus-visible`、`:focus-within`、`[aria-invalid='true']`、`[data-over='true']`、`::-webkit-search-cancel-button` 等原生交互状态，且无需改动 `tsdown` 构建管线。
- **Alternatives Considered**:
  - 引入独立 CSS 文件与构建期 CSS 注入插件：会改变 `dist/client.js` 打包格式并引入额外构建复杂度，不必要。
  - 继续使用大段内联 `CSSProperties` 对象：无法优雅表达悬停隔离与状态伪类，维护困难，拒绝。

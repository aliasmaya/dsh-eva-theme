/**
 * dsh-eva-theme — Client half.
 *
 * A skin, not a second UI: every surface the Host already renders is restyled
 * through `ctx.theme.overrideTokens`, so the app keeps its layout, behaviour,
 * accessibility and light/dark semantics. The two EVA palettes are bound to
 * the Host's own light/dark preference — Original (amber on near-black) for
 * dark, Sync (DeepSeek whale blue on white) for light — which means the
 * standard Appearance switch, `system` following and persistence keep working.
 *
 * Additions stay inside documented extension points:
 *   - `settings.general.item`      the skin's options row
 *   - `conversation.composer.dock` the tactical status bar
 *   - `conversation.hero.frame`    the hex-field empty state (HOC layer)
 *
 * Design language: EVA-UI (https://www.ff.bio/ui/evangelion, MIT) — squared
 * corners, amber hairlines, condensed display type, mono readouts, halation,
 * and the 1995 telop/kanji counterpoint.
 */
window.__ModuleLoader__.load({
  id: 'dsh-eva-theme',
  factory(require) {
    const React = require('react')
    const el = React.createElement
    const { useEffect, useSyncExternalStore } = React

    /** Loader row id and ConfigForms key. */
    const ENTRY_ID = 'dsh-eva-theme'
    /** Token-override layer identity (one layer per source). */
    const OVERRIDE_SOURCE = 'dsh-eva-theme'
    /** Locale namespace for the settings row copy. */
    const LOCALE_NS = 'dsh.eva-theme'

    /** Fonts the EVA-UI design language asks for; a failed load falls back. */
    const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700'
      + '&family=Share+Tech+Mono&family=Shippori+Mincho+B1:wght@700;800&display=swap'

    /** Defaults mirrored by the Host Config schema. */
    const DEFAULT_OPTIONS = Object.freeze({
      enabled: true,
      statusBar: true,
      scanlines: true,
      hexField: true,
    })

    /** Settings-row copy (also registered as the locale dictionaries). */
    const TEXT = {
      zh: {
        title: 'EVA 皮肤',
        desc: '新世纪福音战士主题：深色为 Original 橙黑，浅色为 Sync 鲸蓝。配色跟随宿主明暗方案，可在「设置 › 通用 › 外观」中切换。',
        'cards.aria': 'EVA 配色方案',
        'card.dark.sub': '深色 · 橙黑 · 原版放送',
        'card.light.sub': '浅色 · 鲸蓝 · 白昼同步',
        active: 'ACTIVE',
        standby: 'STANDBY',
        'toggle.enabled': '启用皮肤',
        'toggle.statusBar': '战术状态条',
        'toggle.statusBar.hint': '输入框下方：同步率与活动限界',
        'toggle.scanlines': '扫描线纹理',
        'toggle.scanlines.hint': '全屏 CRT 细纹与暗角',
        'toggle.hexField': '六角场空状态',
        'toggle.hexField.hint': '空白会话的 HUD 背景',
        system: '当前跟随系统外观；点击卡片可固定为深色或浅色。',
        'save.failed': '保存失败，已恢复上次设置。',
        foot: '配色继承宿主的浅色 / 深色偏好；关闭皮肤会立即还原全部样式。',
      },
      en: {
        title: 'EVA skin',
        desc: 'Evangelion skin: Original amber-on-black in dark, Sync whale-blue-on-white in light. Colours follow the host light/dark preference (Settings › General › Appearance).',
        'cards.aria': 'EVA colour scheme',
        'card.dark.sub': 'Dark · amber / black · broadcast',
        'card.light.sub': 'Light · whale blue / white · sync',
        active: 'ACTIVE',
        standby: 'STANDBY',
        'toggle.enabled': 'Enable skin',
        'toggle.statusBar': 'Tactical status bar',
        'toggle.statusBar.hint': 'Sync ratio and activity limit below the composer',
        'toggle.scanlines': 'Scanline texture',
        'toggle.scanlines.hint': 'Full-screen CRT lines and vignette',
        'toggle.hexField': 'Hex field empty state',
        'toggle.hexField.hint': 'HUD backdrop on a blank conversation',
        system: 'Following the system appearance; pick a card to pin dark or light.',
        'save.failed': 'Could not save; the previous settings were restored.',
        foot: 'Colours follow the host light/dark preference. Turning the skin off restores every style immediately.',
      },
    }

    /**
     * Alias-layer tokens, one value per Host colour scheme.
     *
     * Both EVA palettes are full replacements for the Host alias layer, so the
     * whole application (sidebar, composer, menus, code blocks, diffs, charts,
     * toasts) picks them up without touching a single component.
     */
    const p = (dark, light) => ({ dark, light })
    const TOKENS = Object.freeze({
      // Ground and surfaces
      '--dsw-alias-bg-base': p('#060405', '#f4f7fe'),
      '--dsw-alias-bg-document-preview': p('#0a0607', '#ffffff'),
      '--dsw-alias-bg-document-selection': p('rgba(240, 135, 36, 0.22)', 'rgba(77, 107, 254, 0.16)'),
      '--dsw-alias-bg-layer-1': p('#0b0607', '#ffffff'),
      '--dsw-alias-bg-layer-2': p('#12090a', '#ffffff'),
      '--dsw-alias-bg-layer-3': p('#1a0e0a', '#eef3ff'),
      '--dsw-alias-bg-mask-1': p('rgba(4, 2, 3, 0.55)', 'rgba(11, 18, 38, 0.28)'),
      '--dsw-alias-bg-mask-2': p('rgba(4, 2, 3, 0.32)', 'rgba(11, 18, 38, 0.12)'),
      '--dsw-alias-bg-mask-3': p('rgba(4, 2, 3, 0.66)', 'rgba(11, 18, 38, 0.5)'),
      '--dsw-alias-bg-mask-photo': p('rgba(3, 2, 3, 0.9)', 'rgba(11, 18, 38, 0.9)'),
      '--dsw-alias-bg-mask-drop': p('rgba(10, 6, 7, 0.72)', 'rgba(255, 255, 255, 0.7)'),
      '--dsw-alias-bg-module-platform': p('#0b0607', '#eef2fc'),
      '--dsw-alias-bg-multi-select': p('#1a0e0a', '#e8efff'),
      '--dsw-alias-bg-overlay': p('#0e0809', '#ffffff'),
      '--dsw-alias-bg-skeleton': p('rgba(240, 135, 36, 0.08)', 'rgba(77, 107, 254, 0.07)'),

      // Hairlines
      '--dsw-alias-border-inverted2': p('rgba(240, 135, 36, 0.18)', 'rgba(255, 255, 255, 0)'),
      '--dsw-alias-border-inverted': p('rgba(240, 135, 36, 0.12)', 'rgba(255, 255, 255, 0)'),
      '--dsw-alias-border-l1': p('rgba(240, 135, 36, 0.14)', 'rgba(11, 18, 38, 0.07)'),
      '--dsw-alias-border-l2-darkmode-thin': p('rgba(240, 135, 36, 0.16)', 'rgba(11, 18, 38, 0.09)'),
      '--dsw-alias-border-l2': p('rgba(240, 135, 36, 0.26)', 'rgba(77, 107, 254, 0.18)'),
      '--dsw-alias-border-l3': p('rgba(240, 135, 36, 0.36)', 'rgba(77, 107, 254, 0.3)'),
      '--dsw-alias-border-l4': p('rgba(240, 135, 36, 0.46)', 'rgba(77, 107, 254, 0.42)'),
      '--dsw-alias-border-selected': p('#f08724', '#4d6bfe'),

      // Brand
      '--dsw-alias-brand-primary': p('#f08724', '#4d6bfe'),
      '--dsw-alias-brand-primary-invert': p('#060405', '#ffffff'),
      '--dsw-alias-brand-primary-new-colorprimary-new-color': p('#f08724', '#4d6bfe'),
      '--dsw-alias-brand-text': p('#f4e8dc', '#0b1226'),
      '--dsw-font-family-brand': p(
        "'Barlow Condensed', 'Helvetica Neue', Arial, sans-serif",
        "'Barlow Condensed', 'Helvetica Neue', Arial, sans-serif",
      ),

      // Buttons
      '--dsw-alias-button-contrast-fill': p('#f4e8dc', '#0b1226'),
      '--dsw-alias-button-elevated-fill': p('#12090a', '#ffffff'),
      '--dsw-alias-button-floating-fill': p('#12090a', '#ffffff'),
      '--dsw-alias-button-floating-hover': p('#1a0e0a', '#eef3ff'),
      '--dsw-alias-button-ghost-active-border': p('#f08724', '#4d6bfe'),
      '--dsw-alias-button-ghost-active-fill': p('rgba(240, 135, 36, 0.14)', 'rgba(77, 107, 254, 0.1)'),
      '--dsw-alias-button-ghost-active-hover': p('rgba(240, 135, 36, 0.2)', 'rgba(77, 107, 254, 0.16)'),
      '--dsw-alias-button-info-fill': p('#4c96ff', '#4d6bfe'),
      '--dsw-alias-button-info-hover': p('#6aa8ff', '#3f5bf0'),
      '--dsw-alias-button-primary-dimmed': p('rgba(240, 135, 36, 0.22)', 'rgba(77, 107, 254, 0.14)'),
      '--dsw-alias-button-primary-fill': p('#f08724', '#4460f4'),
      '--dsw-alias-button-primary-hover': p('#ff9d3f', '#3f5bf0'),
      '--dsw-alias-button-tool-bar-fill-invisible': p('rgba(10, 6, 7, 0.4)', 'rgba(11, 18, 38, 0.05)'),
      '--dsw-alias-button-tool-bar-fill': p('rgba(240, 135, 36, 0.14)', 'rgba(77, 107, 254, 0.1)'),
      '--dsw-alias-button-tool-bar-hover': p('rgba(240, 135, 36, 0.22)', 'rgba(77, 107, 254, 0.16)'),

      // Cards and charts
      '--dsw-alias-card-fill': p('#0d0708', '#ffffff'),
      '--dsw-alias-card-fill-hover': p('#150b09', '#f5f8ff'),
      '--dsw-alias-card-tile-fill': p('rgba(240, 135, 36, 0.06)', 'rgba(77, 107, 254, 0.05)'),
      '--dsw-alias-chart-messages': p('#f08724', '#4d6bfe'),
      '--dsw-alias-chart-system': p('#6f7d92', '#8b98b0'),
      '--dsw-alias-chart-tools': p('#5ee39b', '#b45309'),

      // Hover cards
      '--dsw-alias-hovercard-bg': p('#12090a', '#ffffff'),
      '--dsw-alias-hovercard-label-primary': p('#f4e8dc', '#0b1226'),
      '--dsw-alias-hovercard-label-secondary': p('rgba(244, 232, 220, 0.72)', '#47536b'),
      '--dsw-alias-hovercard-label-tertiary': p('rgba(244, 232, 220, 0.5)', '#68748c'),
      '--dsw-alias-hovercard-state-done': p('#c4b5fd', '#6d28d9'),
      '--dsw-alias-hovercard-state-error': p('#ff5340', '#d92d20'),

      // Illustrations
      '--dsw-alias-illustration-background': p('#0b0607', '#eef2fc'),
      '--dsw-alias-illustration-backing': p('#1a0e0a', '#dbe4f7'),
      '--dsw-alias-illustration-detail': p('#6b4a33', '#8fa2c9'),
      '--dsw-alias-illustration-inset': p('#150b09', '#e4ebfa'),
      '--dsw-alias-illustration-shadow': p('#12090a', '#dce5f8'),
      '--dsw-alias-illustration-surface': p('#140a08', '#e9effb'),

      // Interaction
      '--dsw-alias-interactive-bg-active': p('rgba(240, 135, 36, 0.18)', 'rgba(77, 107, 254, 0.12)'),
      '--dsw-alias-interactive-bg-hover-accent': p('rgba(240, 135, 36, 0.26)', 'rgba(77, 107, 254, 0.16)'),
      '--dsw-alias-interactive-bg-hover-danger': p('rgba(227, 28, 24, 0.16)', 'rgba(217, 45, 32, 0.08)'),
      '--dsw-alias-interactive-bg-hover-solid': p('rgba(240, 135, 36, 0.1)', '#eef2fc'),
      '--dsw-alias-interactive-bg-hover': p('rgba(240, 135, 36, 0.07)', 'rgba(77, 107, 254, 0.06)'),

      // JSON trees
      '--dsw-alias-json-tree-hover': p('rgba(240, 135, 36, 0.08)', 'rgba(11, 18, 38, 0.04)'),
      '--dsw-alias-json-tree-icon': p('#9a7d63', '#68748c'),
      '--dsw-alias-json-tree-keyword': p('#4c96ff', '#1c46c8'),
      '--dsw-alias-json-tree-number': p('#4c96ff', '#1c46c8'),
      '--dsw-alias-json-tree-property': p('#f08724', '#8a3d00'),
      '--dsw-alias-json-tree-punctuation': p('#f4e8dc', '#0b1226'),
      '--dsw-alias-json-tree-string': p('#5ee39b', '#0a7d52'),

      // Labels
      '--dsw-alias-label-caption': p('rgba(244, 232, 220, 0.45)', '#7d89a1'),
      '--dsw-alias-label-deep-diving': p('#f08724', '#2f4bdd'),
      '--dsw-alias-label-deep-diving-shimmer': p('rgba(240, 135, 36, 0.35)', 'rgba(77, 107, 254, 0.2)'),
      '--dsw-alias-label-dimmed': p('rgba(244, 232, 220, 0.3)', '#a7b1c6'),
      '--dsw-alias-label-on-color': p('#ffffff', '#ffffff'),
      '--dsw-alias-label-primary-bluish': p('#f4e8dc', '#0b1226'),
      '--dsw-alias-label-primary-dimmed': p('rgba(244, 232, 220, 0.82)', '#2b3752'),
      '--dsw-alias-label-primary-foreground': p('#060405', '#ffffff'),
      '--dsw-alias-label-primary-inverted': p('#12090a', '#ffffff'),
      '--dsw-alias-label-primary': p('#f4e8dc', '#0b1226'),
      '--dsw-alias-label-secondary': p('rgba(244, 232, 220, 0.72)', '#47536b'),
      '--dsw-alias-label-shimmer': p('rgba(244, 232, 220, 0.35)', 'rgba(11, 18, 38, 0.3)'),
      '--dsw-alias-label-tertiary': p('rgba(244, 232, 220, 0.52)', '#68748c'),
      '--dsw-alias-menu-icon': p('rgba(244, 232, 220, 0.7)', '#47536b'),
      '--dsw-alias-link': p('#ffb066', '#2f4bdd'),
      '--dsw-focus-ring-color': p('#f08724', '#4d6bfe'),

      // Markdown and code
      '--dsw-alias-markdown-citation': p('#1a0e0a', '#eef3ff'),
      '--dsw-alias-markdown-code-block-banner': p('#100809', '#eef2fc'),
      '--dsw-alias-markdown-code-block': p('#0c0607', '#f7f9ff'),
      '--dsw-alias-markdown-code-segment-selected': p('#1a0e0a', '#ffffff'),
      '--dsw-alias-markdown-code-segment-unselected': p('#0c0607', '#f2f5fc'),
      '--dsw-alias-markdown-inline-code': p('rgba(240, 135, 36, 0.12)', 'rgba(77, 107, 254, 0.09)'),
      '--dsw-alias-markdown-placeholder': p('#22120c', '#e7ecf7'),
      '--dsw-alias-markdown-tag': p('rgba(240, 135, 36, 0.14)', 'rgba(77, 107, 254, 0.1)'),

      // Scrollbars
      '--dsw-alias-scrollbar-bg-l1': p('#2a1710', '#c9d4ee'),
      '--dsw-alias-scrollbar-bg-l2': p('#2a1710', '#c9d4ee'),
      '--dsw-alias-scrollbar-hover-l1': p('#4a2a18', '#a9b9e0'),
      '--dsw-alias-scrollbar-hover-l2': p('#4a2a18', '#a9b9e0'),

      // States
      '--dsw-alias-state-business-primary': p('#4c96ff', '#4d6bfe'),
      '--dsw-alias-state-business-tertiary': p('rgba(76, 150, 255, 0.18)', 'rgba(77, 107, 254, 0.12)'),
      '--dsw-alias-code-diff-added': p('rgba(94, 227, 155, 0.12)', 'rgba(15, 157, 107, 0.1)'),
      '--dsw-alias-code-diff-deleted': p('rgba(227, 28, 24, 0.14)', 'rgba(217, 45, 32, 0.09)'),
      '--dsw-alias-file-diff-added-bg': p('#10241a', '#e9f8f0'),
      '--dsw-alias-file-diff-added-gutter': p('#0b1a13', '#f1fbf5'),
      '--dsw-alias-file-diff-added-marker': p('#5ee39b', '#0a7d52'),
      '--dsw-alias-file-diff-deleted-bg': p('#2a0d0b', '#fdecea'),
      '--dsw-alias-file-diff-deleted-gutter': p('#1e0908', '#fef1ef'),
      '--dsw-alias-file-diff-deleted-marker': p('#e31c18', '#d92d20'),
      '--dsw-alias-state-done-primary': p('#c4b5fd', '#6d28d9'),
      '--dsw-alias-state-error-primary': p('#ff5340', '#d92d20'),
      '--dsw-alias-state-error-secondary': p('#e31c18', '#e5484d'),
      '--dsw-alias-state-idle-primary': p('rgba(244, 232, 220, 0.35)', '#b6c0d4'),
      '--dsw-alias-state-success-primary': p('#5ee39b', '#0a7d52'),
      '--dsw-alias-state-success-secondary': p('#8bf0bb', '#0f9d6b'),
      '--dsw-alias-state-success-tertiary': p('rgba(94, 227, 155, 0.16)', '#e6f7ef'),
      '--dsw-alias-state-warn-label': p('#ffb066', '#9a5b00'),
      '--dsw-alias-state-warn-primary': p('#f08724', '#9a5b00'),
      '--dsw-alias-state-warn-secondary': p('#ffb066', '#e08a12'),
      '--dsw-alias-state-warn-tertiary': p('rgba(240, 135, 36, 0.16)', '#fdf1e0'),
      '--dsw-alias-switch-thumb': p('#f4e8dc', '#ffffff'),
      '--dsw-alias-toast-action': p('#ffb066', '#9ec2ff'),
      '--dsw-alias-toast-bg': p('#1a0e0a', '#0b1226'),
      '--dsw-alias-toast-label': p('#f4e8dc', '#f4f7fe'),
      '--dsw-alias-tooltip-bg': p('#1a0e0a', '#101a33'),
      '--dsw-alias-tooltip-key-bg': p('#241209', '#1d2b4d'),
      '--dsw-alias-tooltip-label': p('#f4e8dc', '#f4f7fe'),
      '--dsw-alias-trajectory-accent': p('#4c96ff', '#4d6bfe'),
      '--dsw-alias-turn-trigger-bg': p('#0c0607', '#eef2fc'),
      '--dsw-alias-turn-trigger-bg-hover': p('rgba(240, 135, 36, 0.1)', '#e3ebfa'),

      // Product-specific fills
      '--dsw-specific-bubble-highlight': p('rgba(240, 135, 36, 0.16)', '#dbe6ff'),
      '--dsw-specific-bubble': p('rgba(240, 135, 36, 0.07)', '#eef3ff'),
      '--dsw-specific-file-upload-track': p('rgba(240, 135, 36, 0.08)', 'rgba(11, 18, 38, 0.06)'),
      '--dsw-specific-guide-hero': p('#1a0e0a', '#e8efff'),
      '--dsw-specific-input-major': p('#0e0809', '#ffffff'),
      '--dsw-specific-login-input': p('#0b0607', '#eef2fc'),
      '--dsw-menu-surface-fill': p('rgba(18, 9, 10, 0.86)', 'rgba(255, 255, 255, 0.86)'),
      '--dsw-alias-menu-group-header-fill': p('rgba(18, 9, 10, 0.94)', 'rgba(248, 250, 255, 0.94)'),
      '--dsw-specific-selector': p('#1a0e0a', '#eef2fc'),
      '--dsw-specific-sidebar-fill': p('#080506', '#eef2fc'),
      '--dsw-specific-sidebar-nav-item-active': p('rgba(240, 135, 36, 0.12)', '#e2eaff'),
      '--dsw-specific-sidebar-nav-item-active-accent': p('#f08724', '#4d6bfe'),
      '--dsw-specific-tip': p('#1a0e0a', '#eef3ff'),
      '--dsw-specific-sidebar-right-flash': p('#f08724', '#4d6bfe'),

      // macOS vibrancy surfaces: the desktop sidebar draws its glass, washes
      // and tint, and menus their opaque fill, from these platform tokens.
      '--dsw-specific-menu': p('rgba(18, 9, 10, 0.94)', 'rgba(255, 255, 255, 0.94)'),
      '--dsw-specific-sidebar-glass-fill': p('rgba(10, 6, 7, 0.72)', 'rgba(255, 255, 255, 0.62)'),
      '--dsw-specific-sidebar-glass-hover': p('rgba(240, 135, 36, 0.1)', 'rgba(77, 107, 254, 0.07)'),
      '--dsw-specific-sidebar-glass-collapsed-fill': p('rgba(10, 6, 7, 0.72)', 'transparent'),
      '--dsw-specific-sidebar-glass-collapsed-hover': p('rgba(240, 135, 36, 0.1)', 'rgba(77, 107, 254, 0.07)'),
      '--dsw-specific-sidebar-tint': p('rgba(240, 135, 36, 0.05)', 'rgba(77, 107, 254, 0.05)'),
      '--dsw-specific-sidebar-wash-top': p('rgba(240, 135, 36, 0.07)', 'rgba(77, 107, 254, 0.06)'),
      '--dsw-specific-sidebar-wash-top-clear': p('rgba(240, 135, 36, 0)', 'rgba(77, 107, 254, 0)'),
      '--dsw-specific-sidebar-wash-bottom': p('rgba(120, 60, 20, 0.06)', 'rgba(77, 107, 254, 0.04)'),
      '--dsw-specific-sidebar-wash-bottom-clear': p('rgba(120, 60, 20, 0)', 'rgba(77, 107, 254, 0)'),
      '--dsw-alias-label-document-preview': p('rgba(244, 232, 220, 0.62)', '#47536b'),

      // Squared geometry — EVA-UI has no rounded corners.
      '--dsw-radius-xs': p('2px', '2px'),
      '--dsw-radius-sm': p('2px', '2px'),
      '--dsw-radius-md': p('3px', '3px'),
      '--dsw-radius-lg': p('4px', '4px'),
      '--dsw-radius-xl': p('6px', '6px'),
      '--dsw-radius-panel': p('8px', '8px'),

      // Skin-private variables consumed by the stylesheet below.
      '--eva-accent': p('#f08724', '#4d6bfe'),
      '--eva-accent-deep': p('#c2410c', '#2f4bdd'),
      '--eva-alert': p('#e31c18', '#d92d20'),
      '--eva-nominal': p('#5ee39b', '#0f9d6b'),
      '--eva-ink': p('#f4e8dc', '#0b1226'),
      '--eva-dock-ink': p('rgba(244, 232, 220, 0.62)', 'rgba(11, 18, 38, 0.56)'),
      '--eva-line': p('rgba(240, 135, 36, 0.3)', 'rgba(77, 107, 254, 0.28)'),
      '--eva-line-soft': p('rgba(240, 135, 36, 0.14)', 'rgba(77, 107, 254, 0.14)'),
      '--eva-glow': p('0 0 12px rgba(240, 135, 36, 0.42)', '0 0 0 1px rgba(77, 107, 254, 0.22)'),
      '--eva-panel': p('#0b0607', '#ffffff'),
      '--eva-grid': p('rgba(240, 135, 36, 0.55)', 'rgba(77, 107, 254, 0.5)'),
      '--eva-line-strong': p('rgba(240, 135, 36, 0.6)', 'rgba(77, 107, 254, 0.5)'),
      '--eva-whale-ink': p('#f08724', '#4d6bfe'),
      '--eva-whale-opacity': p('0.45', '0.34'),
      '--eva-selection': p('rgba(240, 135, 36, 0.3)', 'rgba(77, 107, 254, 0.18)'),
      '--eva-edge': p('#ff9d3f', '#4d6bfe'),
      '--eva-edge-glow': p('rgba(255, 157, 63, 0.28)', 'rgba(77, 107, 254, 0.2)'),
      '--eva-edge-soft': p('rgba(255, 157, 63, 0.16)', 'rgba(77, 107, 254, 0.12)'),
    })

    /**
     * Skin stylesheet: global texture, the settings row, the tactical status
     * bar and the hex-field empty state. Everything is scoped to
     * `html[data-eva-skin]`, which this plugin adds only while the skin is on,
     * so disabling it restores the Host pixel-for-pixel.
     */
    const STYLES = `
html {
  --eva-font-display: 'Barlow Condensed', 'Helvetica Neue', 'Arial Narrow', system-ui, sans-serif;
  --eva-font-mono: 'Share Tech Mono', 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  --eva-font-serif: 'Shippori Mincho B1', 'Hiragino Mincho ProN', 'Songti SC', serif;
}
html[data-eva-skin] {
  --eva-scan: rgba(255, 255, 255, 0.05);
  --eva-vignette: rgba(0, 0, 0, 0.55);
  --eva-scan-opacity: 0.85;
}
html[data-eva-skin='light'] {
  --eva-scan: rgba(20, 40, 110, 0.035);
  --eva-vignette: rgba(77, 107, 254, 0.05);
  --eva-scan-opacity: 0.5;
}
/* Neutral fallbacks: the options row must stay legible while the skin is off. */
html:not([data-eva-skin]) {
  --eva-accent: #4d6bfe;
  --eva-accent-deep: #2f4bdd;
  --eva-alert: #d92d20;
  --eva-nominal: #0f9d6b;
  --eva-ink: #0b1226;
  --eva-dock-ink: rgba(11, 18, 38, 0.56);
  --eva-line: rgba(77, 107, 254, 0.28);
  --eva-line-soft: rgba(77, 107, 254, 0.14);
  --eva-glow: none;
  --eva-panel: #ffffff;
  --eva-grid: rgba(77, 107, 254, 0.26);
  --eva-selection: rgba(77, 107, 254, 0.18);
}

/* Text selection rides the skin accent; focus keeps the host ring, recoloured
   through --dsw-focus-ring-color in the token layer. */
html[data-eva-skin] ::selection { background: var(--eva-selection); }

/* CRT texture: 1px scanlines, a soft warm vignette, no pointer capture. */
html[data-eva-skin][data-eva-scanlines='on']::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  pointer-events: none;
  opacity: var(--eva-scan-opacity);
  background-image:
    repeating-linear-gradient(to bottom, var(--eva-scan) 0 1px, transparent 1px 3px),
    radial-gradient(120% 88% at 50% 0%, transparent 46%, var(--eva-vignette) 100%);
}

/* Composer card: the neutral 0.5px elevation hairline becomes a bright EVA
   edge with a matching halo; focus adds a soft outer band. */
html[data-eva-skin] [data-composer-card] {
  --dsw-elevation-stroke-color: var(--eva-edge);
  box-shadow:
    var(--dsw-elevation-soft),
    0 0 0 1px var(--eva-edge),
    0 0 18px var(--eva-edge-glow);
  transition: box-shadow 0.18s ease;
}
html[data-eva-skin] [data-composer-card]:focus-within {
  box-shadow:
    var(--dsw-elevation-soft),
    0 0 0 1px var(--eva-edge),
    0 0 0 3px var(--eva-edge-soft),
    0 0 22px var(--eva-edge-glow);
}

/* Blank-home whale (brand plugin canvas): the host paints it at 0.18 opacity in
   a greyscale secondary ink; the skin gives it the scheme accent at a readable
   weight so the click easter egg is visible. */
html[data-eva-skin] [data-home-whale] {
  opacity: var(--eva-whale-opacity);
  color: var(--eva-whale-ink);
  filter: none;
}

/* ---------------------------------------------------------------- settings row */
.dsh-eva-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 0;
  border-bottom: var(--dsh-hairline-width, 0.5px) solid var(--dsw-alias-border-l2);
}
.dsh-eva-row-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.dsh-eva-row-title { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dsh-eva-kicker {
  font-family: var(--eva-font-mono);
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--eva-accent);
}
.dsh-eva-title { color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; font-weight: 400; }
.dsh-eva-row-desc { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-eva-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.dsh-eva-row[data-off='true'] .dsh-eva-cards { opacity: 0.6; }
.dsh-eva-row[data-off='true'] .dsh-eva-cards:hover { opacity: 0.9; }
.dsh-eva-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 3px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  text-align: left;
  cursor: pointer;
  font-family: var(--eva-font-display);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}
.dsh-eva-card[data-scheme='dark'] { background: #0a0607; border-color: rgba(240, 135, 36, 0.24); color: #f4e8dc; }
.dsh-eva-card[data-scheme='light'] { background: #ffffff; border-color: rgba(77, 107, 254, 0.2); color: #0b1226; }
.dsh-eva-card:hover { transform: translateY(-1px); }
.dsh-eva-card[data-scheme='dark']:hover { border-color: rgba(240, 135, 36, 0.55); box-shadow: 0 0 0 1px rgba(240, 135, 36, 0.16); }
.dsh-eva-card[data-scheme='light']:hover { border-color: rgba(77, 107, 254, 0.5); box-shadow: 0 0 0 1px rgba(77, 107, 254, 0.14); }
.dsh-eva-card[aria-pressed='true'] { border-color: var(--eva-accent); box-shadow: var(--eva-glow); }
.dsh-eva-card[aria-pressed='true']::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 10px;
  bottom: 10px;
  width: 2px;
  background: var(--eva-accent);
}
.dsh-eva-card-head { display: flex; align-items: center; gap: 8px; }
.dsh-eva-card-code { font-family: var(--eva-font-mono); font-size: 10px; letter-spacing: 0.12em; opacity: 0.72; }
.dsh-eva-card-name { font-size: 13px; font-weight: 600; letter-spacing: 0.14em; }
.dsh-eva-card-badge {
  margin-left: auto;
  padding: 1px 5px;
  border: 1px solid currentColor;
  font-family: var(--eva-font-mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  opacity: 0.65;
}
.dsh-eva-card[aria-pressed='true'] .dsh-eva-card-badge { opacity: 1; color: var(--eva-accent); }
.dsh-eva-card-jp { margin-top: 8px; font-family: var(--eva-font-serif); font-size: 15px; letter-spacing: 0.08em; opacity: 0.9; }
.dsh-eva-card-sub { font-size: 10.5px; letter-spacing: 0.06em; opacity: 0.6; }
.dsh-eva-card-bars { display: flex; flex-direction: column; gap: 3px; margin-top: 10px; }
.dsh-eva-card-bars i { display: block; height: 2px; }
.dsh-eva-card[data-scheme='dark'] .dsh-eva-card-bars i:nth-child(1) { width: 62%; background: #f08724; }
.dsh-eva-card[data-scheme='dark'] .dsh-eva-card-bars i:nth-child(2) { width: 38%; background: #5ee39b; }
.dsh-eva-card[data-scheme='dark'] .dsh-eva-card-bars i:nth-child(3) { width: 22%; background: #e31c18; }
.dsh-eva-card[data-scheme='light'] .dsh-eva-card-bars i:nth-child(1) { width: 62%; background: #4d6bfe; }
.dsh-eva-card[data-scheme='light'] .dsh-eva-card-bars i:nth-child(2) { width: 38%; background: #0f9d6b; }
.dsh-eva-card[data-scheme='light'] .dsh-eva-card-bars i:nth-child(3) { width: 22%; background: #d92d20; }

.dsh-eva-toggles { display: flex; flex-direction: column; }
.dsh-eva-toggles.is-off { opacity: 0.45; }
.dsh-eva-switch:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-eva-system {
  margin: 0;
  font-family: var(--eva-font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-eva-row-error {
  margin: 0;
  font-family: var(--eva-font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-eva-switch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;
}
.dsh-eva-switch-track {
  position: relative;
  flex: none;
  width: 34px;
  height: 16px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 2px;
  background: var(--dsw-alias-bg-layer-3);
  transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
}
.dsh-eva-switch-track::before,
.dsh-eva-switch-track::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 2px;
  height: 6px;
  margin-top: -3px;
  background: var(--dsw-alias-label-tertiary);
  opacity: 0.5;
}
.dsh-eva-switch-track::before { left: 3px; }
.dsh-eva-switch-track::after { right: 3px; }
.dsh-eva-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 10px;
  height: 10px;
  border-radius: 1px;
  background: var(--dsw-alias-label-tertiary);
  transition: transform 0.16s ease, background 0.16s ease;
}
.dsh-eva-switch.is-on .dsh-eva-switch-track {
  border-color: var(--eva-accent);
  background: color-mix(in srgb, var(--eva-accent) 16%, transparent);
  box-shadow: var(--eva-glow);
}
.dsh-eva-switch.is-on .dsh-eva-switch-thumb { transform: translateX(18px); background: var(--eva-accent); }
.dsh-eva-switch-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.dsh-eva-switch-label { font-size: 12px; line-height: 16px; color: var(--dsw-alias-label-primary); }
.dsh-eva-switch-hint { font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary); }
.dsh-eva-row-foot {
  margin: 0;
  font-family: var(--eva-font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--dsw-alias-label-caption);
}

/* ------------------------------------------------------------- tactical status */
.dsh-eva-dock {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 760px;
  height: 22px;
  margin: 4px auto 0;
  padding: 0 12px;
  font-family: var(--eva-font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--eva-dock-ink);
  user-select: none;
}
.dsh-eva-dock-unit { color: var(--eva-accent); }
.dsh-eva-dock-mode { opacity: 0.55; }
.dsh-eva-dock-sep {
  flex: 1;
  min-width: 12px;
  height: 1px;
  background: linear-gradient(to right, var(--eva-line), transparent);
}
.dsh-eva-dock-metric { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.dsh-eva-dock-metric em { font-style: normal; font-size: 9px; opacity: 0.55; }
.dsh-eva-dock-metric b { font-weight: 400; color: var(--eva-ink); font-variant-numeric: tabular-nums; }
.dsh-eva-dock-metric b small { font-size: 9px; opacity: 0.6; }
.dsh-eva-dock-bar {
  position: relative;
  width: 56px;
  height: 3px;
  background: var(--eva-line-soft);
  overflow: hidden;
}
.dsh-eva-dock-bar i {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  background: var(--eva-accent);
  box-shadow: 0 0 8px var(--eva-accent);
  transition: width 0.8s linear;
}
.dsh-eva-dock-hex { display: inline-flex; gap: 3px; margin-left: 2px; }
.dsh-eva-dock-hex i {
  width: 6px;
  height: 7px;
  background: var(--eva-line);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
  animation: dsh-eva-hexpulse 2.4s ease-in-out infinite;
}
.dsh-eva-dock-hex i:nth-child(2) { animation-delay: 0.35s; }
.dsh-eva-dock-hex i:nth-child(3) { animation-delay: 0.7s; }

/* ---------------------------------------------------------------- hex-field HUD */
.dsh-eva-hexfield {
  position: fixed;
  left: 50%;
  top: 45%;
  width: min(74vw, 780px);
  height: min(56vh, 560px);
  transform: translate(-50%, -50%);
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(58% 56% at 50% 44%, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0.72) 30%, #000 66%, transparent 100%);
  mask-image: radial-gradient(58% 56% at 50% 44%, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0.72) 30%, #000 66%, transparent 100%);
  opacity: 1;
}
.dsh-eva-hexfield-grid {
  position: absolute;
  inset: -20%;
  background-color: var(--eva-grid);
  opacity: 0.72;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='46' height='52' viewBox='0 0 46 52'%3E%3Cpath d='M23 1.5 44 13.5v26L23 51.5 2 39.5v-26Z' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='46' height='52' viewBox='0 0 46 52'%3E%3Cpath d='M23 1.5 44 13.5v26L23 51.5 2 39.5v-26Z' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E");
  -webkit-mask-size: 46px 52px;
  mask-size: 46px 52px;
  -webkit-mask-repeat: repeat;
  mask-repeat: repeat;
}
.dsh-eva-hexfield-ring {
  position: absolute;
  left: 50%;
  top: 44%;
  width: min(52vw, 520px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border: 1px dashed var(--eva-line-strong);
  border-radius: 50%;
  corner-shape: round;
  animation: dsh-eva-spin 90s linear infinite;
}
.dsh-eva-hexfield-ring::before {
  content: '';
  position: absolute;
  inset: 17%;
  border: 1px solid var(--eva-line);
  border-radius: 50%;
  corner-shape: round;
}
.dsh-eva-hexfield-ring::after {
  content: '';
  position: absolute;
  inset: 44%;
  border: 1px solid var(--eva-line-strong);
  border-radius: 50%;
  corner-shape: round;
  background: color-mix(in srgb, var(--eva-accent) 16%, transparent);
}
.dsh-eva-hexfield-brackets {
  position: absolute;
  inset: 36px;
  opacity: 1;
  background-image:
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong)),
    linear-gradient(var(--eva-line-strong), var(--eva-line-strong));
  background-repeat: no-repeat;
  background-size: 28px 1px, 1px 28px, 28px 1px, 1px 28px, 28px 1px, 1px 28px, 28px 1px, 1px 28px;
  background-position: left top, left top, right top, right top, left bottom, left bottom, right bottom, right bottom;
}
.dsh-eva-hexfield-label {
  position: absolute;
  left: 50%;
  bottom: 12%;
  transform: translateX(-50%);
  font-family: var(--eva-font-mono);
  font-size: 11px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--eva-line-strong);
}

@keyframes dsh-eva-spin {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}
@keyframes dsh-eva-hexpulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 0.9; }
}

@media (max-width: 640px) {
  .dsh-eva-dock { flex-wrap: wrap; height: auto; justify-content: center; row-gap: 4px; }
  .dsh-eva-dock-sep { display: none; }
}
@media (max-width: 520px) {
  .dsh-eva-dock-clock { display: none; }
}
@media (max-width: 440px) {
  .dsh-eva-dock-hex { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-eva-hexfield-ring,
  .dsh-eva-dock-hex i { animation: none; }
  .dsh-eva-dock-bar i { transition: none; }
  .dsh-eva-card { transition: none; }
}
`

    /* ------------------------------------------------------------------ helpers */

    /** Resolve the reader language once per call; dictionaries fall back to English. */
    function readLanguage() {
      const root = document.documentElement
      const value = (root && root.lang) || (typeof navigator !== 'undefined' ? navigator.language : '') || 'en'
      return String(value).toLowerCase().startsWith('zh') ? 'zh' : 'en'
    }

    /** Host-Config snapshot to plain options; absent fields use the defaults. */
    function readOptions(section) {
      const value = section && typeof section === 'object' ? section.value : undefined
      const source = value && typeof value === 'object' ? value : {}
      const pick = (key) => (typeof source[key] === 'boolean' ? source[key] : DEFAULT_OPTIONS[key])
      return {
        enabled: pick('enabled'),
        statusBar: pick('statusBar'),
        scanlines: pick('scanlines'),
        hexField: pick('hexField'),
      }
    }

    /** Persisted theme preference: `light`, `dark`, `system`, or a theme id. */
    function readPreference(snapshot) {
      const value = snapshot && snapshot.preference
      return typeof value === 'string' && value.length > 0 ? value : 'system'
    }

    /** Resolved colour scheme of a theme snapshot. */
    function readScheme(snapshot) {
      const active = snapshot && snapshot.active
      return active && active.colorScheme === 'light' ? 'light' : 'dark'
    }

    /** Shallow equality over the projected state. */
    function sameState(left, right) {
      return left === right
        || (left.enabled === right.enabled
          && left.statusBar === right.statusBar
          && left.scanlines === right.scanlines
          && left.hexField === right.hexField
          && left.scheme === right.scheme
          && left.preference === right.preference
          && left.ready === right.ready
          && left.writable === right.writable
          && left.saving === right.saving
          && left.error === right.error)
    }

    /**
     * Project one state onto the document: token layer, CSS scope, textures.
     * @param {object} ctx - client context (for the token service).
     * @param {object} state - projected skin state.
     * @param {{dispose: (() => void) | null}} layer - current override layer handle.
     * @returns {() => void | null} layer disposer to keep for the next pass.
     */
    function projectDocument(ctx, state, layer) {
      const root = document.documentElement
      let dispose = layer.dispose
      if (state.enabled) {
        root.dataset.evaSkin = state.scheme
        root.dataset.evaScanlines = state.scanlines ? 'on' : 'off'
        if (dispose === null) dispose = ctx.theme.overrideTokens(OVERRIDE_SOURCE, TOKENS)
      } else {
        delete root.dataset.evaSkin
        delete root.dataset.evaScanlines
        if (dispose !== null) {
          const previous = dispose
          dispose = null
          previous()
        }
      }
      return dispose
    }

    /* --------------------------------------------------------------- components */

    /**
     * Build the React pieces bound to one plugin instance.
     * @param {object} api - skin state surface (subscribe / snapshot / writes).
     * @returns {object} slot components.
     */
    function createComponents(api) {
      function useSkin() {
        return useSyncExternalStore(api.subscribe, api.getSnapshot, api.getSnapshot)
      }

      function Switch({ checked, onChange, label, hint, disabled }) {
        return el(
          'button',
          {
            type: 'button',
            role: 'switch',
            'aria-checked': checked,
            'aria-label': hint ? undefined : label,
            disabled,
            className: 'dsh-eva-switch' + (checked ? ' is-on' : ''),
            onClick: () => onChange(!checked),
          },
          el('span', { className: 'dsh-eva-switch-track', 'aria-hidden': true },
            el('span', { className: 'dsh-eva-switch-thumb' })),
          el('span', { className: 'dsh-eva-switch-copy' },
            el('span', { className: 'dsh-eva-switch-label' }, label),
            hint ? el('span', { className: 'dsh-eva-switch-hint' }, hint) : null),
        )
      }

      /** The General-settings row: two palette cards, master switch, decorations. */
      function EvaRow(props) {
        const snapshot = useSkin()
        const t = (key) => {
          if (typeof props.t === 'function') {
            try {
              const value = props.t(key)
              if (typeof value === 'string' && value.length > 0 && value !== key) return value
            } catch (error) { /* fall through to the built-in dictionary */ }
          }
          return api.text(key)
        }
        const locked = !snapshot.ready || !snapshot.writable || snapshot.saving
        const preference = snapshot.preference
        const active = preference === 'dark' || preference === 'light' ? preference : null
        const system = active === null
        const card = (scheme, code, name, jp, sub) => el(
          'button',
          {
            type: 'button',
            key: scheme,
            className: 'dsh-eva-card',
            'data-scheme': scheme,
            'aria-pressed': active === scheme,
            onClick: () => { api.setScheme(scheme) },
          },
          el('span', { className: 'dsh-eva-card-head' },
            el('span', { className: 'dsh-eva-card-code' }, code),
            el('span', { className: 'dsh-eva-card-name' }, name),
            el('span', { className: 'dsh-eva-card-badge' }, active === scheme ? t('active') : t('standby'))),
          el('span', { className: 'dsh-eva-card-jp' }, jp),
          el('span', { className: 'dsh-eva-card-sub' }, sub),
          el('span', { className: 'dsh-eva-card-bars', 'aria-hidden': true },
            el('i'), el('i'), el('i')),
        )
        const decoration = (field, labelKey, hintKey) => el(Switch, {
          checked: snapshot[field],
          disabled: locked || !snapshot.enabled,
          onChange: (value) => api.setField(field, value),
          label: t(labelKey),
          hint: t(hintKey),
        })
        return el(
          'section',
          { className: 'dsh-eva-row', 'aria-label': t('title'), 'data-off': snapshot.enabled ? undefined : 'true' },
          el('header', { className: 'dsh-eva-row-head' },
            el('div', { className: 'dsh-eva-row-title' },
              el('span', { className: 'dsh-eva-kicker' }, 'EVA-UI // SKIN'),
              el('span', { className: 'dsh-eva-title' }, t('title'))),
            el(Switch, {
              checked: snapshot.enabled,
              disabled: locked,
              onChange: (value) => api.setField('enabled', value),
              label: t('toggle.enabled'),
            })),
          el('p', { className: 'dsh-eva-row-desc' }, t('desc')),
          el('div', { className: 'dsh-eva-cards', role: 'group', 'aria-label': t('cards.aria') },
            card('dark', '01', 'ORIGINAL', '初号機', t('card.dark.sub')),
            card('light', '00', 'SYNC', '零号機', t('card.light.sub'))),
          system ? el('p', { className: 'dsh-eva-system' }, t('system')) : null,
          el('div', { className: 'dsh-eva-toggles' + (snapshot.enabled ? '' : ' is-off') },
            decoration('statusBar', 'toggle.statusBar', 'toggle.statusBar.hint'),
            decoration('scanlines', 'toggle.scanlines', 'toggle.scanlines.hint'),
            decoration('hexField', 'toggle.hexField', 'toggle.hexField.hint')),
          snapshot.error ? el('p', { className: 'dsh-eva-row-error', role: 'alert' }, t(snapshot.error)) : null,
          el('p', { className: 'dsh-eva-row-foot' }, t('foot')),
        )
      }

      /** Ambient telemetry below the composer: sync ratio and activity limit. */
      function EvaDock() {
        const snapshot = useSkin()
        const [tick, setTick] = React.useState(0)
        const live = snapshot.enabled && snapshot.statusBar
        useEffect(() => {
          if (!live) return undefined
          const timer = setInterval(() => setTick((value) => value + 1), 1000)
          return () => clearInterval(timer)
        }, [live])
        if (!live) return null
        const dark = snapshot.scheme === 'dark'
        const sync = 72 + 9.5 * Math.sin(tick / 8.5) + 4.5 * Math.sin(tick / 2.6)
        const remain = 300 - (tick % 300)
        const clock = String(Math.floor(remain / 60)).padStart(2, '0') + ':' + String(remain % 60).padStart(2, '0')
        return el(
          'div',
          { className: 'dsh-eva-dock', 'data-scheme': snapshot.scheme, 'aria-hidden': 'true' },
          el('span', { className: 'dsh-eva-dock-unit' }, dark ? 'EVA-01' : 'EVA-00'),
          el('span', { className: 'dsh-eva-dock-mode' }, dark ? 'ORIGINAL' : 'SYNC'),
          el('span', { className: 'dsh-eva-dock-sep' }),
          el('span', { className: 'dsh-eva-dock-metric' },
            el('em', null, 'SYNCHRO'),
            el('b', null, sync.toFixed(1), el('small', null, '%')),
            el('span', { className: 'dsh-eva-dock-bar' }, el('i', { style: { width: sync + '%' } }))),
          el('span', { className: 'dsh-eva-dock-metric dsh-eva-dock-clock' },
            el('em', null, '活動限界'),
            el('b', null, clock)),
          el('span', { className: 'dsh-eva-dock-hex' }, el('i'), el('i'), el('i')),
        )
      }

      /** HOC layer wrapping the blank-home body with a hex-field HUD. */
      function EvaHeroFrame(props) {
        const snapshot = useSkin()
        // The renderer spreads the slot's owner props onto the layer component,
        // so `hero` arrives directly; accept a wrapped owner too for safety.
        const hero = props.hero === true || Boolean(props.owner && props.owner.hero === true)
        const show = hero && snapshot.enabled && snapshot.hexField
        return el(
          React.Fragment,
          null,
          show
            ? el('div', { className: 'dsh-eva-hexfield', 'aria-hidden': 'true' },
              el('div', { className: 'dsh-eva-hexfield-grid' }),
              el('div', { className: 'dsh-eva-hexfield-ring' }),
              el('div', { className: 'dsh-eva-hexfield-brackets' }),
              el('div', { className: 'dsh-eva-hexfield-label' }, '六角場 / HEX FIELD · PATTERN BLUE'))
            : null,
          props.children,
        )
      }

      return { EvaRow, EvaDock, EvaHeroFrame }
    }

    /* ---------------------------------------------------------------- plugin */

    /** Services the skin needs from the Host composition. */
    const inject = ['slots', 'locale', 'theme', 'configForms']

    /**
     * Client plugin body: project options and the active scheme onto the
     * document, keep the token layer in lockstep, and fill the three slots.
     * @param {object} ctx - client cordis context.
     */
    function apply(ctx) {
      let settings = null
      try {
        settings = ctx.configForms.get(ENTRY_ID)
      } catch (error) {
        console.warn('[dsh-eva-theme] settings form unavailable; options stay at their defaults', error)
      }

      /** Config-form readiness; absent status counts as ready (older shapes). */
      const metaOf = (section) => {
        if (settings === null) return { ready: true, writable: true }
        const status = section ? section.status : undefined
        return {
          ready: status !== 'loading' && status !== 'unavailable',
          writable: section ? section.writable !== false : true,
        }
      }

      const themeSnapshot = ctx.theme.getTheme()
      const configSnapshot = settings ? settings.getSnapshot() : undefined
      const initial = {
        ...readOptions(configSnapshot),
        ...metaOf(configSnapshot),
        scheme: readScheme(themeSnapshot),
        preference: readPreference(themeSnapshot),
        saving: false,
        error: null,
      }
      let state = initial
      const listeners = new Set()
      let layer = { dispose: null }

      const api = {
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot() {
          return state
        },
        text(key) {
          const dictionary = TEXT[readLanguage()] || TEXT.en
          return dictionary[key] || TEXT.en[key] || key
        },
        setScheme(scheme) {
          const target = scheme === 'light' ? 'light' : 'dark'
          if (state.enabled === false) api.setField('enabled', true)
          // Pin the preference even when `system` already resolves to it, so the
          // cards mean "choose this scheme" rather than "it happens to match".
          if (ctx.theme.getTheme().preference !== target) ctx.theme.setTheme(target)
        },
        setField(field, value) {
          if (!(field in DEFAULT_OPTIONS) || typeof value !== 'boolean') return
          if (!state.ready || !state.writable || state.saving) return
          const next = { ...state, [field]: value, saving: true, error: null }
          if (!sameState(next, state)) {
            state = next
            for (const listener of listeners) listener()
            // The switch must restyle the document immediately, not only after
            // the Host settings echo arrives.
            project()
          }
          if (settings === null) {
            publish({ saving: false })
            return
          }
          const fail = (error) => {
            console.warn('[dsh-eva-theme] could not save "' + field + '"', error)
            const section = settings.getSnapshot()
            publish({ ...readOptions(section), ...metaOf(section), saving: false, error: 'save.failed' })
          }
          try {
            Promise.resolve(settings.set(field, value)).then((accepted) => {
              if (accepted === false) fail(new Error('refused'))
              else publish({ saving: false })
            }, fail)
          } catch (error) {
            fail(error)
          }
        },
      }

      let projecting = false
      const publish = (patch) => {
        const next = { ...state, ...patch }
        if (sameState(next, state)) return
        state = next
        for (const listener of listeners) listener()
        project()
      }
      const project = () => {
        if (projecting) return
        projecting = true
        try {
          layer = { dispose: projectDocument(ctx, state, layer) }
        } finally {
          projecting = false
        }
      }

      // Stylesheet and optional web fonts are owned resources of this plugin.
      ctx.effect(() => {
        const tag = document.createElement('style')
        tag.dataset.plugin = 'dsh-eva-theme'
        tag.textContent = STYLES
        document.head.appendChild(tag)
        return () => { tag.remove() }
      }, 'dsh-eva-theme: stylesheet')

      ctx.effect(() => {
        const preconnect = document.createElement('link')
        preconnect.rel = 'preconnect'
        preconnect.href = 'https://fonts.gstatic.com'
        preconnect.crossOrigin = 'anonymous'
        const sheet = document.createElement('link')
        sheet.rel = 'stylesheet'
        sheet.href = FONT_HREF
        sheet.crossOrigin = 'anonymous'
        document.head.appendChild(preconnect)
        document.head.appendChild(sheet)
        return () => {
          preconnect.remove()
          sheet.remove()
        }
      }, 'dsh-eva-theme: fonts')

      ctx.effect(() => {
        const offConfig = settings
          ? settings.subscribe(() => {
            const section = settings.getSnapshot()
            // A config echo is the authoritative write completion: release the
            // busy state even when the promise path never resolved.
            publish({ ...readOptions(section), ...metaOf(section), saving: false })
          })
          : () => {}
        const offTheme = ctx.on('theme/change', (snapshot) => publish({
          scheme: readScheme(snapshot),
          preference: readPreference(snapshot),
        }))
        project()
        return () => {
          offConfig()
          offTheme()
          if (layer.dispose !== null) {
            const dispose = layer.dispose
            layer = { dispose: null }
            dispose()
          }
          delete document.documentElement.dataset.evaSkin
          delete document.documentElement.dataset.evaScanlines
        }
      }, 'dsh-eva-theme: skin projection')

      ctx.effect(
        () => ctx.locale.register(LOCALE_NS, { zh: TEXT.zh, en: TEXT.en }),
        'dsh-eva-theme: settings dictionaries',
      )

      const components = createComponents(api)

      ctx.slots.inject('settings.general.item', () => ctx.slots.register({
        name: 'settings.general.item',
        id: 'eva-theme',
        order: 12,
        locale: LOCALE_NS,
      }, components.EvaRow))

      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'eva-status',
        order: 60,
      }, components.EvaDock))

      ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
        name: 'conversation.hero.frame',
        id: 'eva-hexfield',
        order: 60,
      }, components.EvaHeroFrame))
    }

    return { inject, apply }
  },
})

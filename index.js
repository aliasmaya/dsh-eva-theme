/**
 * dsh-eva-theme — Host half.
 *
 * The skin itself is rendered by the browser half (`./client`). This half owns
 * one thing: the persisted options. DSH projects volatile plugin Config fields
 * to the Client settings form service, and the browser half reads them through
 * `ctx.configForms.get('dsh-eva-theme')`, so a toggle survives restarts and
 * profile switches without the plugin writing files itself.
 */
import z from '@deepseek-ai/schemastery'

/** Loader row id, also the ConfigForms key the browser half reads. */
export const SETTINGS_ENTRY_ID = 'dsh-eva-theme'

/** Default skin options, mirrored by the browser half. */
export const DEFAULT_OPTIONS = Object.freeze({
  enabled: true,
  statusBar: true,
  scanlines: true,
  hexField: true,
})

/** Live skin options editable from the plugin's settings row. */
export const Config = z.object({
  enabled: z.boolean().default(DEFAULT_OPTIONS.enabled).volatile(),
  statusBar: z.boolean().default(DEFAULT_OPTIONS.statusBar).volatile(),
  scanlines: z.boolean().default(DEFAULT_OPTIONS.scanlines).volatile(),
  hexField: z.boolean().default(DEFAULT_OPTIONS.hexField).volatile(),
})

/** Host body: every visible effect lives in the Client module. */
export function apply() {}

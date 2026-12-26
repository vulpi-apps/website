import { CORE_PLUGINS, DESKTOP_FEATURES } from '../plugins';
import { RECORDED_BENCHMARKS } from '../benchmarks';
import type { DocPageSpec } from '../docsTypes';

const streamStats = RECORDED_BENCHMARKS.binaryAndStreaming.streaming;
const binaryPayloads = RECORDED_BENCHMARKS.binaryAndStreaming.payloads;

export const ARCHITECTURE_DOC: DocPageSpec = {
	slug: 'architecture',
	groupId: 'runtime',
	eyebrowEn: 'Core Runtime',
	eyebrowEs: 'Núcleo Runtime',
	titleEn: 'Runtime, WebViews & Protocols',
	titleEs: 'Runtime, WebViews y Protocolos',
	shortTitleEn: 'Runtime & Protocols',
	shortTitleEs: 'Runtime y protocolos',
	descriptionEn:
		'App and Window lifecycle, Linux WebKitGTK 4.1 / macOS WKWebView / Windows WebView2 / Android WebView / iOS WKWebView backends, vulpi:// and asset:// 206 Range streaming, SchemeGate, and navigation_filter.',
	descriptionEs:
		'Ciclo de vida App/Window, backends Linux WebKitGTK 4.1 / macOS WKWebView / Windows WebView2 / Android WebView / iOS WKWebView, protocolos vulpi:// y asset:// Range 206, SchemeGate y navigation_filter.',
	keywords:
		'architecture runtime app window backend webkitgtk wkwebview webview2 vulpi:// asset:// 206 range streaming schemegate navigation_filter contentrulelist multi-window positioner',
	sections: [
		{
			id: 'lifecycle',
			headingEn: 'App & Window Lifecycle',
			headingEs: 'Ciclo de vida de App y Window',
			blocks: [
				{
					type: 'p',
					en: 'Every Vulpi application wires a `runtime.App` around a `runtime.Backend` (either `runtime.WebviewBackend` for live OS windows or `runtime.MockBackend` for headless tests) and a `capabilities.PermissionSet`. Windows are refcounted and support multi-window coordination, `emit_all` broadcasts, and pure-V multi-monitor placement via `window.positioner`.',
					es: 'Toda aplicación Vulpi conecta un `runtime.App` con un `runtime.Backend` (`runtime.WebviewBackend` para ventanas reales del SO o `runtime.MockBackend` para pruebas sin pantalla) y un `capabilities.PermissionSet`. Las ventanas usan conteo de referencias, soporte multiventana, difusión `emit_all` y posicionamiento multimonitor puro en V mediante `window.positioner`.',
				},
				{
					type: 'code',
					lang: 'v',
					filename: 'main.v | Wiring runtime.App with a pluggable Backend',
					code: `import vulpi.capabilities
import vulpi.ipc
import vulpi.runtime

fn build_app(backend runtime.Backend) !runtime.App {
	mut perms := capabilities.new_permission_set()
	perms.grant_command('app.ping')

	mut app := runtime.new_app(backend, perms)
	app.router.register('app.ping', fn (msg ipc.Message) !string {
		return '{"pong":true}'
	})
	return app
}`,
				},
			],
		},
		{
			id: 'webview-backends',
			headingEn: 'Platform WebView Backends',
			headingEs: 'Backends WebView por plataforma',
			blocks: [
				{
					type: 'table',
					captionEn: 'Native WebView engines and FFI shims across desktop and mobile operating systems',
					captionEs: 'Motores WebView nativos y shims FFI en sistemas operativos de escritorio y móvil',
					headersEn: ['OS', 'Engine', 'Native Shim & Hardening'],
					headersEs: ['SO', 'Motor', 'Shim nativo y endurecimiento'],
					rows: [
						{
							cells: [
								{ en: 'Linux', pill: 'ok' },
								{ en: 'WebKitGTK 4.1 (GTK 3)', code: true },
								{
									en: 'C shim (webview_linux_native.h). Disables LinkPreconnect, LinkPreconnectEarlyHints, PeerConnectionEnabled (WebRTC), and DNS prefetching; roots webkit.messageHandlers.vulpi against JSC GC; auto-disables compositing on non-GPU X11/Xvfb.',
									es: 'Shim C (webview_linux_native.h). Desactiva LinkPreconnect, LinkPreconnectEarlyHints, PeerConnectionEnabled (WebRTC) y DNS prefetch; ancla webkit.messageHandlers.vulpi contra el GC de JSC; desactiva composición en X11/Xvfb sin GPU.',
								},
							],
						},
						{
							cells: [
								{ en: 'macOS', pill: 'ok' },
								{ en: 'WKWebView (Cocoa)', code: true },
								{
									en: 'Objective-C shim. Enforces frameInfo.isMainFrame on IPC script messages, pins DarwinFilterCtx against GC, and supports NSStatusItem tray + native NSMenu.',
									es: 'Shim Objective-C. Exige frameInfo.isMainFrame en mensajes IPC, fija DarwinFilterCtx contra el GC y soporta bandeja NSStatusItem y NSMenu nativo.',
								},
							],
						},
						{
							cells: [
								{ en: 'Windows', pill: 'ok' },
								{ en: 'Edge WebView2', code: true },
								{
									en: 'C++ shim (webview_windows_shim.cpp) with dynamic WebView2Loader.dll. Hooks both NavigationStarting and FrameNavigationStarting (subframes), guards null-origin postMessage, and ships PerMonitorV2 DPI manifest.',
									es: 'Shim C++ (webview_windows_shim.cpp) con WebView2Loader.dll dinámico. Intercepta NavigationStarting y FrameNavigationStarting (subframes), protege postMessage de origen nulo e incluye manifiesto DPI PerMonitorV2.',
								},
							],
						},
						{
							cells: [
								{ en: 'Android', pill: 'ok' },
								{ en: 'android.webkit.WebView (JNI)', code: true },
								{
									en: 'JNI shim (webview_android_jni.c) + VulpiActivity/VulpiBridge exposing a single @JavascriptInterface postMessage(String), Boehm GC thread registration, per-view frame_token sealing, and shouldInterceptRequest vulpi:// routing.',
									es: 'Shim JNI (webview_android_jni.c) + VulpiActivity/VulpiBridge con un único @JavascriptInterface postMessage(String), registro de hilos Boehm GC, sellado frame_token y enrutamiento vulpi://.',
								},
							],
						},
						{
							cells: [
								{ en: 'iOS', pill: 'ok' },
								{ en: 'UIKit + WKWebView', code: true },
								{
									en: 'Objective-C shim (webview_ios_shim.m) hosting WKWebView inside VulpiIosViewController with WKScriptMessageHandlerWithReply, WKURLSchemeHandler (206 Range streaming), and WKNavigationDelegate.',
									es: 'Shim Objective-C (webview_ios_shim.m) con WKWebView en VulpiIosViewController, WKScriptMessageHandlerWithReply, WKURLSchemeHandler (streaming Range 206) y WKNavigationDelegate.',
								},
							],
						},
					],
				},
			],
		},
		{
			id: 'protocols',
			headingEn: 'Built-in Protocols: vulpi://, asset:// & SchemeGate',
			headingEs: 'Protocolos integrados: vulpi://, asset:// y SchemeGate',
			blocks: [
				{
					type: 'list',
					items: [
						{
							code: 'vulpi://app/',
							textEn: 'Serves your compiled frontend assets embedded via `$embed_file` directly from memory without opening a localhost TCP port. Enforces strict path canonicalization and rejects `..`, `%2e%2e`, and NUL bytes with HTTP 400.',
							textEs: 'Sirve los recursos del frontend embebidos con `$embed_file` directamente desde memoria sin abrir un puerto TCP local. Exige canonicalización estricta y rechaza `..`, `%2e%2e` y bytes NUL con HTTP 400.',
						},
						{
							code: 'asset:// (HTTP 206 Range)',
							textEn: `Disk-backed media and large-file streaming registered via \`AssetRegistry\` and gated by \`GrantRegistry\`. Supports HTTP \`206 Partial Content\` Range requests with O(1) bounded memory (measured at ${streamStats.throughputMibS} over a ${streamStats.fixtureGib} fixture at ${streamStats.peakRssMib} peak RSS).`,
							textEs: `Streaming de archivos grandes y multimedia desde disco registrado vía \`AssetRegistry\` y controlado por \`GrantRegistry\`. Soporta peticiones HTTP \`206 Partial Content\` con memoria acotada O(1) (${streamStats.throughputMibS} sobre ${streamStats.fixtureGib} con ${streamStats.peakRssMib} RSS pico).`,
						},
						{
							code: 'SchemeGate (503 → 200)',
							textEn: 'Custom URI schemes (such as `sandboxapp://`) can attach a `SchemeGate` that fails closed with HTTP `503 Service Unavailable` until backend readiness is signaled, preventing race conditions during startup.',
							textEs: 'Los esquemas URI personalizados (como `sandboxapp://`) pueden usar `SchemeGate`, respondiendo HTTP `503 Service Unavailable` hasta que el backend esté listo, evitando condiciones de carrera al arrancar.',
						},
					],
				},
			],
		},
		{
			id: 'navigation-filter',
			headingEn: 'Host Navigation Filter & Isolation',
			headingEs: 'Filtro de navegación del anfitrión y aislamiento',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi enforces a host-level `NavigationFilterFn` across Linux, macOS, and Windows policy handlers. By default, unauthorized custom schemes, `blob:`, `data:`, `srcdoc`, unexpected subframes, and popups are blocked. Applications can register custom `navigation_filter` callbacks on `webview` and `runtime` to allowlist specific origins or delegate external links to `opener.open_url`.',
					es: 'Vulpi aplica un `NavigationFilterFn` a nivel anfitrión en los manejadores de Linux, macOS y Windows. Por defecto bloquea esquemas no autorizados, `blob:`, `data:`, `srcdoc`, subframes inesperados y ventanas emergentes. Las apps pueden registrar callbacks `navigation_filter` personalizados para autorizar orígenes concretos o delegar enlaces externos a `opener.open_url`.',
				},
			],
		},
	],
};

export const IPC_DOC: DocPageSpec = {
	slug: 'ipc',
	groupId: 'runtime',
	eyebrowEn: 'Core Runtime',
	eyebrowEs: 'Núcleo Runtime',
	titleEn: 'Typed IPC, Channels & BinaryStore',
	titleEs: 'IPC Tipado, Canales y BinaryStore',
	shortTitleEn: 'Typed IPC & BinaryStore',
	shortTitleEs: 'IPC tipado y BinaryStore',
	descriptionEn:
		'How window.__vulpi__.invoke, typed V handlers, async DispatchQueue, cancellation, streaming Channels, and zero-copy vulpi://ipc-bin/ binary transfers work.',
	descriptionEs:
		'Cómo funcionan window.__vulpi__.invoke, manejadores tipados en V, DispatchQueue asíncrono, cancelación, canales en streaming y transferencias binarias vulpi://ipc-bin/.',
	keywords:
		'ipc __vulpi__ invoke invokeBinary binarystore vulpi://ipc-bin/ channel stream cancel timeout dispatch_queue router events listen emit',
	sections: [
		{
			id: 'request-response',
			headingEn: 'Typed Request / Response IPC',
			headingEs: 'IPC tipado de petición y respuesta',
			blocks: [
				{
					type: 'p',
					en: 'Every call from JavaScript (`invoke("command", payload)`) passes through a sealed, per-webview bridge envelope verified with a CSPRNG bridge token and origin check before reaching `ipc.Router`. On `main` (`vulpi#313`, V `0.5.3` `d339825c96`), IPC serialization uses `json2.decode_standard` and `json2.encode_append` paired with `@[noalloc]` parsers and `vlib/simd` HTTP header scanning. Unknown commands fail closed, and `PermissionSet` checks every call against the active window.',
					es: 'Cada llamada desde JavaScript (`invoke("comando", payload)`) pasa por un sobre sellado por WebView verificado con token CSPRNG y origen antes de llegar a `ipc.Router`. En `main` (`vulpi#313`, V `0.5.3` `d339825c96`), la serialización IPC usa `json2.decode_standard` y `json2.encode_append` junto con parsers `@[noalloc]` y escaneo de cabeceras HTTP con `vlib/simd`. Los comandos desconocidos fallan de forma cerrada y `PermissionSet` valida cada llamada por ventana.',
				},
				{
					type: 'code',
					lang: 'v',
					filename: 'Registering a typed V handler with timeout & cancellation',
					code: `import vulpi.ipc

mut router := ipc.new_router()
router.register('notes.save', fn (msg ipc.Message) !string {
	// msg.id correlates request/response; msg.payload holds JSON args
	return '{"saved":true,"id":"note-1"}'
})

// Asynchronous worker pool with bounded queue capacity
mut queue := ipc.new_dispatch_queue(router, 4, 64)!
defer { queue.close() }`,
				},
				{
					type: 'code',
					lang: 'typescript',
					filename: 'Calling from the frontend with @vulpi-apps/api',
					code: `import { invoke, listen, createStreamChannel } from '@vulpi-apps/api';

interface SaveResult {
  saved: boolean;
  id: string;
}

const res = await invoke<SaveResult>('notes.save', { title: 'Spec', body: '...' });

// Subscribe to backend push events
const unlisten = await listen<{ progress: number }>('sync:progress', (payload) => {
  console.log('Progress:', payload.progress);
});`,
				},
			],
		},
		{
			id: 'channels-cancellation',
			headingEn: 'Streaming Channels & Cancellation',
			headingEs: 'Canales en streaming y cancelación',
			blocks: [
				{
					type: 'p',
					en: 'Long-running operations (such as `http.stream` SSE responses or interactive sidecar stdout/stderr) stream structured `ChannelFrame` messages over `ipc.Channel` without buffering the entire payload in memory. In-flight requests support explicit cancellation via `router.cancel(id)` / `router.is_cancelled(id)` and timeout eviction via `dispatch_with_timeout`.',
					es: 'Las operaciones de larga duración (como `http.stream` SSE o la salida de sidecars interactivos) transmiten tramas estructuradas `ChannelFrame` por `ipc.Channel` sin acumular todo en memoria. Las peticiones en vuelo soportan cancelación explícita (`router.cancel(id)` / `router.is_cancelled(id)`) y expiración por timeout (`dispatch_with_timeout`).',
				},
			],
		},
		{
			id: 'binary-store',
			headingEn: 'Zero-Copy BinaryStore (vulpi://ipc-bin/)',
			headingEs: 'BinaryStore sin copias (vulpi://ipc-bin/)',
			blocks: [
				{
					type: 'p',
					en: 'Encoding megabytes of binary data as JSON + Base64 wastes CPU and memory. `BinaryStore` over `vulpi://ipc-bin/` and `invokeBinary` from `@vulpi-apps/api` transfer raw `Uint8Array` and `ArrayBuffer` payloads directly across the WebView boundary.',
					es: 'Codificar megabytes binarios como JSON + Base64 desperdicia CPU y memoria. `BinaryStore` sobre `vulpi://ipc-bin/` e `invokeBinary` en `@vulpi-apps/api` transfieren buffers `Uint8Array` y `ArrayBuffer` crudos a través del límite WebView.',
				},
				{
					type: 'table',
					captionEn: 'Measured BinaryStore (vulpi://ipc-bin/) vs JSON + Base64 throughput (Linux x86_64)',
					captionEs: 'Rendimiento medido de BinaryStore (vulpi://ipc-bin/) frente a JSON + Base64 (Linux x86_64)',
					headersEn: ['Payload', 'BinaryStore', 'JSON + Base64', 'Speedup'],
					headersEs: ['Tamaño', 'BinaryStore', 'JSON + Base64', 'Mejora'],
					rows: binaryPayloads.map((p, idx) => ({
						cells: [
							{ en: p.label },
							{ en: `${p.binaryUs} (${p.binaryMibS})`, code: true },
							{ en: `${p.jsonUs} (${p.jsonMibS})`, code: true },
							{ en: p.speedup, pill: idx >= 2 ? ('fox' as const) : ('ok' as const) },
						],
					})),
				},
				{
					type: 'code',
					lang: 'typescript',
					filename: 'Binary upload with invokeBinary',
					code: `import { invokeBinary } from '@vulpi-apps/api';

const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
await invokeBinary('fs.write_bytes', bytes, {
  root: 'appData',
  path: 'exports/snapshot.png',
});`,
				},
			],
		},
	],
};

export const PLUGINS_DOC: DocPageSpec = {
	slug: 'plugins',
	groupId: 'runtime',
	eyebrowEn: 'Extensibility',
	eyebrowEs: 'Extensibilidad',
	titleEn: 'Plugins, Desktop Features & Sidecars',
	titleEs: 'Plugins, Funciones de Escritorio y Sidecars',
	shortTitleEn: 'Plugins & Sidecars',
	shortTitleEs: 'Plugins y sidecars',
	descriptionEn:
		'Official V + TypeScript plugin catalog, native desktop shell capabilities, OS-confined SidecarManager profiles, and writing custom plugins under ADR-0010.',
	descriptionEs:
		'Catálogo oficial de plugins V + TypeScript, capacidades nativas de escritorio, perfiles SidecarManager confinados por el SO y creación de plugins personalizados bajo ADR-0010.',
	keywords:
		'plugins fs storage http log osinfo i18n opener idle paths localhost oauth power connectivity printing process_info sidecar manager confinement profile desktop tray menu dialog notification clipboard custom plugin',
	sections: [
		{
			id: 'official-catalog',
			headingEn: 'Official Plugin Catalog (103 Typed CommandSpecs)',
			headingEs: 'Catálogo oficial de plugins (103 CommandSpecs tipados)',
			blocks: [
				{
					type: 'p',
					en: `Vulpi ships ${CORE_PLUGINS.length} official V plugin modules paired with thin TypeScript clients under \`@vulpi-apps/plugin-*\` (including \`@vulpi-apps/plugin-terminal\` backed by \`libwitty-vt\`) and \`@vulpi-apps/api\`. Every plugin is capability-checked by \`PluginHost\` and fails closed when ungranted.`,
					es: `Vulpi incluye ${CORE_PLUGINS.length} módulos oficiales de plugins en V emparejados con clientes TypeScript bajo \`@vulpi-apps/plugin-*\` (incluido \`@vulpi-apps/plugin-terminal\` sobre \`libwitty-vt\`) y \`@vulpi-apps/api\`. Cada plugin es verificado por \`PluginHost\` y falla cerrado si no tiene permiso.`,
				},
				{
					type: 'table',
					captionEn: 'Official Vulpi V modules and TypeScript packages',
					captionEs: 'Módulos oficiales en V y paquetes TypeScript de Vulpi',
					headersEn: ['V Module', 'JS / TS Package', 'Key Commands'],
					headersEs: ['Módulo V', 'Paquete JS / TS', 'Comandos clave'],
					rows: CORE_PLUGINS.map((p) => ({
						cells: [
							{ en: p.vModule, code: true },
							{ en: p.jsExport, code: true },
							{ en: p.commands.join(', '), code: true },
						],
					})),
				},
			],
		},
		{
			id: 'desktop-shell',
			headingEn: 'Native Desktop Shell Capabilities',
			headingEs: 'Capacidades nativas del shell de escritorio',
			blocks: [
				{
					type: 'p',
					en: 'Alongside plugins, `WebviewDesktopHost` (decoupled via `vulpi.plugins.hosts`) wires native desktop surfaces across Linux, macOS, and Windows:',
					es: 'Junto a los plugins, `WebviewDesktopHost` (desacoplado vía `vulpi.plugins.hosts`) conecta las superficies nativas de escritorio en Linux, macOS y Windows:',
				},
				{
					type: 'table',
					captionEn: 'Native OS desktop integrations',
					captionEs: 'Integraciones nativas de escritorio por SO',
					headersEn: ['Capability', 'Surface', 'Summary'],
					headersEs: ['Capacidad', 'Superficie', 'Resumen'],
					rows: DESKTOP_FEATURES.slice(0, 10).map((f) => ({
						cells: [
							{ en: f.nameEn, es: f.nameEs },
							{ en: f.surface, code: true },
							{ en: f.descEn, es: f.descEs },
						],
					})),
				},
			],
		},
		{
			id: 'sidecar-manager',
			headingEn: 'OS-Confined Sidecars (SidecarManager)',
			headingEs: 'Sidecars confinados por el SO (SidecarManager)',
			blocks: [
				{
					type: 'p',
					en: 'When your app needs to run bundled CLI tools (e.g. `ffmpeg`, `deno`, `sqlite3`, or a local AI worker), `vulpi.plugins.sidecar` enforces registered absolute paths, SHA-256 verification, NUL-byte argument rejection, cleared inherited environments, streaming stdio, and OS-level process confinement.',
					es: 'Cuando tu app necesita ejecutar herramientas CLI empaquetadas (como `ffmpeg`, `deno` o un worker local), `vulpi.plugins.sidecar` exige rutas absolutas registradas, verificación SHA-256, rechazo de bytes NUL en argumentos, entorno heredado limpio, streaming stdio y confinamiento de procesos a nivel del SO.',
				},
				{
					type: 'list',
					items: [
						{
							leadEn: 'Linux:',
							leadEs: 'Linux:',
							textEn: 'Landlock LSM + Seccomp-BPF (`strict_seccomp`) + process groups + `close_range` + `setrlimit` (`max_data_bytes` / `RLIMIT_DATA`).',
							textEs: 'Landlock LSM + Seccomp-BPF (`strict_seccomp`) + grupos de procesos + `close_range` + `setrlimit` (`max_data_bytes` / `RLIMIT_DATA`).',
						},
						{
							leadEn: 'macOS:',
							leadEs: 'macOS:',
							textEn: 'Seatbelt SBPL profiles with `deny_symlinks`, `owned_write_paths`, and `append_create_paths` parity.',
							textEs: 'Perfiles Seatbelt SBPL con paridad de `deny_symlinks`, `owned_write_paths` y `append_create_paths`.',
						},
						{
							leadEn: 'Windows:',
							leadEs: 'Windows:',
							textEn: '`CreateRestrictedToken` + Win32 Job Objects with kill-on-close process tree containment.',
							textEs: '`CreateRestrictedToken` + Win32 Job Objects con contención de árbol de procesos al cerrar.',
						},
					],
				},
				{
					type: 'code',
					lang: 'v',
					filename: 'Registering a confined sidecar profile in V',
					code: `import vulpi.plugins.sidecar
import vulpi.plugins.confinement

mut reg := sidecar.Registry{}
reg.register_profile(sidecar.SidecarProfile{
	name: 'media-transcode'
	confinement: confinement.Policy{
		deny_network: true
		deny_symlinks: true
		strict_seccomp: true
		max_data_bytes: 512 * 1024 * 1024
	}
})!`,
				},
			],
		},
		{
			id: 'custom-plugins',
			headingEn: 'Writing Custom V + TypeScript Plugins',
			headingEs: 'Crear plugins personalizados en V + TypeScript',
			blocks: [
				{
					type: 'p',
					en: 'Custom plugins implement `plugins.Plugin` in V and declare their required capabilities up front. Under `ADR-0010`, `PluginHost` strips any undeclared capabilities from `PluginContext`, preserves all explicit `deny` rules, and rejects `trusted: false` plugins under the default `TrustPolicy.strict_trusted`. Pair your V plugin with `@vulpi-apps/plugin-sdk` on the TypeScript side and validate with `PluginTestHarness`.',
					es: 'Los plugins personalizados implementan `plugins.Plugin` en V y declaran sus capacidades de antemano. Bajo `ADR-0010`, `PluginHost` elimina cualquier capacidad no declarada del `PluginContext`, preserva todas las reglas `deny` y rechaza plugins `trusted: false` bajo `TrustPolicy.strict_trusted`. Combínalo con `@vulpi-apps/plugin-sdk` en TypeScript y valida con `PluginTestHarness`.',
				},
			],
		},
	],
};

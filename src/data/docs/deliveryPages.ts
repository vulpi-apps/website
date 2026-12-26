import { SITE_CONFIG } from '../site';
import { DEZ_BLOG_STATS } from '../blog';
import type { DocPageSpec } from '../docsTypes';

export const BUNDLING_DOC: DocPageSpec = {
	slug: 'bundling',
	groupId: 'delivery',
	eyebrowEn: 'Distribution',
	eyebrowEs: 'Distribución',
	titleEn: 'Bundling, Distribution & Signed Updater',
	titleEs: 'Empaquetado, Distribución y Actualizador Firmado',
	shortTitleEn: 'Bundling & Updater',
	shortTitleEs: 'Empaquetado y updater',
	descriptionEn:
		'Package native .deb, .AppImage, .rpm, .dmg, .pkg, NSIS .exe, and MSI installers, generate SHA256SUMS + CycloneDX SBOMs, configure Ed25519 signed updates, and automate releases with vulpi-apps/action@v1.',
	descriptionEs:
		'Empaqueta instaladores nativos .deb, .AppImage, .rpm, .dmg, .pkg, NSIS .exe y MSI, genera SHA256SUMS + SBOM CycloneDX, configura actualizaciones Ed25519 y automatiza con vulpi-apps/action@v1.',
	keywords:
		'bundling distribution deb appimage rpm dmg pkg exe nsis msi updater ed25519 latest.json sha256sums sbom cyclonedx github action vulpi-apps/action',
	sections: [
		{
			id: 'package-formats',
			headingEn: 'Supported Native Installer Formats',
			headingEs: 'Formatos de instaladores nativos soportados',
			blocks: [
				{
					type: 'table',
					captionEn: 'Cross-platform bundler targets supported by vulpi bundle / vulpi package',
					captionEs: 'Objetivos multiplataforma soportados por vulpi bundle / vulpi package',
					headersEn: ['Platform', 'Formats', 'Native Packaging Details'],
					headersEs: ['Plataforma', 'Formatos', 'Detalles nativos'],
					rows: [
						{
							cells: [
								{ en: 'Linux', pill: 'ok' },
								{ en: '.deb, .AppImage, .rpm, .tar.gz', code: true },
								{ en: 'Generates .desktop entries, multi-size icons, postinst/prerm hooks, dpkg-deb (CI install/Xvfb/remove smoke verified), AppDir/appimagetool, and rpmbuild specs.', es: 'Genera archivos .desktop, íconos multitamaño, scripts postinst/prerm, dpkg-deb (verificado en CI), AppDir/appimagetool y especificaciones rpmbuild.' },
							],
						},
						{
							cells: [
								{ en: 'macOS', pill: 'info' },
								{ en: '.app, .dmg, .pkg', code: true },
								{ en: 'Configurable bundle_id, Info.plist, .icns icons, universal lipo hooks, entitlements, codesign, and notarytool integration.', es: 'bundle_id configurable, Info.plist, íconos .icns, soporte lipo universal, entitlements, codesign y notarytool.' },
							],
						},
						{
							cells: [
								{ en: 'Windows', pill: 'info' },
								{ en: '.exe (NSIS), .msi, flat zip', code: true },
								{ en: 'Stages WebView2Loader.dll alongside the executable, embeds PerMonitorV2 DPI manifest and .ico resources, plus signtool signing hooks.', es: 'Incluye WebView2Loader.dll junto al ejecutable, incrusta manifiesto DPI PerMonitorV2 e íconos .ico, y ganchos para signtool.' },
							],
						},
						{
							cells: [
								{ en: 'Android', pill: 'ok' },
								{ en: '.apk, .aab', code: true },
								{ en: 'Compiles V via -os android into lib/<abi>/libvulpi_app.so with NDK clang, dexes Java activity/bridge via javac + d8, packages resources with aapt2, aligns with zipalign, and signs via apksigner (ephemeral debug keystore or VULPI_ANDROID_KEYSTORE).', es: 'Compila V con -os android en lib/<abi>/libvulpi_app.so vía NDK clang, genera DEX con javac + d8, empaqueta con aapt2, alinea con zipalign y firma con apksigner (keystore debug efímero o VULPI_ANDROID_KEYSTORE).' },
							],
						},
						{
							cells: [
								{ en: 'iOS', pill: 'info' },
								{ en: 'ios-app (Simulator), .ipa', code: true },
								{ en: 'Compiles -os ios Objective-C/C split against Xcode iphonesimulator / iphoneos SDKs (UIKit + WKWebView), builds Simulator .app with ad-hoc codesign + simctl support, and packages .ipa archives in pure V via compress.szip.', es: 'Compila la división Objective-C/C de -os ios contra SDKs iphonesimulator / iphoneos (UIKit + WKWebView), genera .app para Simulator con firma ad-hoc + simctl y empaqueta .ipa puro en V con compress.szip.' },
							],
						},
					],
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Inspect bundle plan and build desktop or mobile packages + SBOMs',
					code: `# Preview deterministic bundle plan without writing artifacts
npx vulpi bundle . --json

# Build desktop platform installers + SHA256SUMS + CycloneDX/SPDX SBOMs
npx vulpi package . --format deb
npx vulpi package . --format appimage

# Build mobile packages (Android APK / iOS Simulator .app / unsigned .ipa)
npx vulpi build . --target android
npx vulpi build . --target ios-sim   # macOS + Xcode
npx vulpi bundle . --format ipa      # macOS + Xcode`,
				},
			],
		},
		{
			id: 'signed-updater',
			headingEn: 'Ed25519 Signed Auto-Updater (ADR-0008)',
			headingEs: 'Actualizador firmado con Ed25519 (ADR-0008)',
			blocks: [
				{
					type: 'p',
					en: '`vulpi.updater` verifies RFC 8032 Ed25519 signatures on `latest.json` before downloading bytes. It enforces SemVer 2.0.0 anti-downgrade ordering, channel binding, HTTPS URLs, `max_bytes` streaming caps, SHA-256 verification, and atomic swap with crash rollback.',
					es: '`vulpi.updater` verifica firmas Ed25519 (RFC 8032) sobre `latest.json` antes de descargar bytes. Exige anti-downgrade SemVer 2.0.0, canal fijo, URLs HTTPS, límite `max_bytes`, verificación SHA-256 e intercambio atómico con rollback.',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'latest.json | Signed update manifest',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/updater.schema.json",
  "version": "1.2.0",
  "channel": "stable",
  "pub_date": "2026-12-14T12:00:00Z",
  "platforms": {
    "linux-x86_64": {
      "url": "https://releases.example.com/my-app-1.2.0.AppImage",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "signature": "<base64-ed25519-signature>"
    }
  }
}`,
				},
			],
		},
		{
			id: 'github-action',
			headingEn: 'CI / CD Release Automation (vulpi-apps/action@v1)',
			headingEs: 'Automatización CI / CD (vulpi-apps/action@v1)',
			blocks: [
				{
					type: 'code',
					lang: 'yaml',
					filename: '.github/workflows/release.yml',
					code: `jobs:
  release:
    strategy:
      matrix:
        os: [ubuntu-24.04, macos-15, windows-2022]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: vulpi-apps/action@v1
        with:
          vulpi-version: '${SITE_CONFIG.latestTag}'
          profile: release
          package: true`,
				},
			],
		},
	],
};

export const MOBILE_DOC: DocPageSpec = {
	slug: 'mobile',
	groupId: 'delivery',
	eyebrowEn: 'Mobile Platforms',
	eyebrowEs: 'Plataformas Móviles',
	titleEn: 'Mobile (Android & iOS) & QR Dev Flow',
	titleEs: 'Móvil (Android e iOS) y Flujo Dev QR',
	shortTitleEn: 'Mobile & QR Dev',
	shortTitleEs: 'Móvil y Dev QR',
	descriptionEn:
		'Build native Android (android.webkit.WebView JNI) and iOS (UIKit + WKWebView) apps in pure V, package APK/AAB/iOS Simulator .app/.ipa bundles, and install live dev builds via QR code.',
	descriptionEs:
		'Compila aplicaciones nativas Android (android.webkit.WebView JNI) e iOS (UIKit + WKWebView) en V puro, empaqueta APK/AAB/iOS Simulator .app/.ipa e instala compilaciones dev por código QR.',
	keywords:
		'mobile android ios ios-sim apk aab ipa simulator wkwebview jni ndk sdk aapt2 apksigner simctl qr code vulpi dev --target MobileDevServer',
	sections: [
		{
			id: 'mobile-architecture',
			headingEn: '1. Native Mobile WebView Backends (ADR-0009)',
			headingEs: '1. Backends WebView móviles nativos (ADR-0009)',
			blocks: [
				{
					type: 'p',
					en: 'Android and iOS share the same `runtime.App`, `capabilities.PermissionSet`, and `ipc.Router` contracts as desktop without bundling Chromium, Node.js, or `sokol` `NativeActivity`.',
					es: 'Android e iOS comparten los mismos contratos `runtime.App`, `capabilities.PermissionSet` e `ipc.Router` que escritorio, sin empaquetar Chromium, Node.js ni `sokol` `NativeActivity`.',
				},
				{
					type: 'table',
					captionEn: 'Mobile WebView implementations and security boundaries',
					captionEs: 'Implementaciones WebView móviles y límites de seguridad',
					headersEn: ['Target', 'Native Host & WebView', 'Bridge & Security Model'],
					headersEs: ['Objetivo', 'Anfitrión nativo y WebView', 'Puente y modelo de seguridad'],
					rows: [
						{
							cells: [
								{ en: 'Android', pill: 'ok' },
								{ en: 'android.app.Activity + android.webkit.WebView (JNI)', code: true },
								{
									en: 'Single @JavascriptInterface postMessage(String) method, Boehm GC thread registration, per-view frame_token sealing, WebViewClient.shouldInterceptRequest for vulpi://, and shouldOverrideUrlLoading navigation filtering.',
									es: 'Método único @JavascriptInterface postMessage(String), registro de hilos Boehm GC, sellado frame_token por vista, WebViewClient.shouldInterceptRequest para vulpi:// y filtrado de navegación shouldOverrideUrlLoading.',
								},
							],
						},
						{
							cells: [
								{ en: 'iOS / iOS Simulator', pill: 'ok' },
								{ en: 'UIKit UIViewController + WKWebView', code: true },
								{
									en: 'Objective-C shim (webview_ios_shim.m) using WKScriptMessageHandlerWithReply, WKURLSchemeHandler (with 206 Range streaming), WKNavigationDelegate, and UIApplicationMain lifecycle seam.',
									es: 'Shim Objective-C (webview_ios_shim.m) con WKScriptMessageHandlerWithReply, WKURLSchemeHandler (incl. streaming Range 206), WKNavigationDelegate y puente de ciclo de vida UIApplicationMain.',
								},
							],
						},
					],
				},
			],
		},
		{
			id: 'mobile-config',
			headingEn: '2. Configuring mobile in vulpi.config.json',
			headingEs: '2. Configurar mobile en vulpi.config.json',
			blocks: [
				{
					type: 'p',
					en: 'Set Android SDK levels, ABIs, permissions, and iOS deployment targets in `vulpi.config.json` with Draft 2020-12 JSON Schema autocomplete:',
					es: 'Configura niveles de SDK Android, ABIs, permisos y objetivo iOS en `vulpi.config.json` con autocompletado Draft 2020-12:',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'vulpi.config.json | mobile configuration',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/vulpi.config.schema.json",
  "app_id": "dev.vulpi.myapp",
  "name": "MyVulpiApp",
  "version": "0.1.0",
  "entry": "main.v",
  "dist_dir": "dist",
  "mobile": {
    "bundle_id": "dev.vulpi.myapp",
    "orientation": "unspecified",
    "android": {
      "min_sdk": 24,
      "target_sdk": 34,
      "abis": ["arm64-v8a"],
      "permissions": []
    },
    "ios": {
      "deployment_target": "15.0"
    }
  }
}`,
				},
			],
		},
		{
			id: 'mobile-packaging',
			headingEn: '3. Building APK, iOS Simulator .app & .ipa Packages (ADR-0012)',
			headingEs: '3. Compilar paquetes APK, iOS Simulator .app e .ipa (ADR-0012)',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi invokes standard Android SDK/NDK tools (`clang`, `javac`, `d8`, `aapt2`, `zipalign`, `apksigner`, `keytool`) and macOS Xcode (`xcrun`, `clang`, `codesign`, `simctl`) directly with zero `vpm` dependencies or store credentials needed for dev/CI builds.',
					es: 'Vulpi invoca directamente Android SDK/NDK (`clang`, `javac`, `d8`, `aapt2`, `zipalign`, `apksigner`, `keytool`) y Xcode en macOS (`xcrun`, `clang`, `codesign`, `simctl`) sin dependencias `vpm` ni credenciales de tienda para builds dev o CI.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Build Android APK/AAB and iOS Simulator .app / .ipa',
					code: `# Check optional mobile SDKs (Android SDK/NDK + Xcode iOS)
npx vulpi doctor

# Android debug/release APK -> target/mobile/android/<name>-<profile>.apk
# Uses VULPI_ANDROID_KEYSTORE in release or an ephemeral debug keystore
npx vulpi build . --target android --profile dev
npx vulpi bundle . --format apk

# Android App Bundle (requires bundletool on PATH)
npx vulpi bundle . --format aab

# iOS Simulator .app (macOS + Xcode) -> target/mobile/ios-sim/<Name>.app
npx vulpi build . --target ios-sim

# Unsigned / ad-hoc device .ipa (macOS + Xcode, packaged in pure V via compress.szip)
npx vulpi build . --target ios
npx vulpi bundle . --format ipa`,
				},
			],
		},
		{
			id: 'qr-dev-flow',
			headingEn: '4. QR-Code Mobile Dev Flow (vulpi dev --target)',
			headingEs: '4. Flujo de desarrollo móvil por código QR (vulpi dev --target)',
			blocks: [
				{
					type: 'p',
					en: '`vulpi dev --target <android|ios|ios-sim>` builds the mobile artifact, starts a token-gated LAN HTTP server (`MobileDevServer`), and prints an ISO/IEC 18004 QR code from `cmd/vulpi/qr.v`. Scan it on the same LAN to open `/install?token=<t>`, fetch the APK or `.ipa`, and track `build_seq` rebuilds.',
					es: '`vulpi dev --target <android|ios|ios-sim>` compila el artefacto móvil, levanta un servidor HTTP LAN con token (`MobileDevServer`) e imprime un código QR ISO/IEC 18004 desde `cmd/vulpi/qr.v`. Escanéalo en la misma red para abrir `/install?token=<t>`, descargar el APK o `.ipa` y seguir recompilaciones `build_seq`.',
				},
				{
					type: 'story',
					scene: 'mobile',
					variant: 'wide',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'QR-code mobile development server & plan-only inspection',
					code: `# Build debug APK, launch LAN server, auto-install via adb if attached, and print QR code
npx vulpi dev . --target android

# Launch iOS Simulator (.app via xcrun simctl) + LAN install page
npx vulpi dev . --target ios-sim

# Override advertised LAN IP or port, or suppress terminal QR art
npx vulpi dev . --target android --host 192.168.1.42 --port 8787
npx vulpi dev . --target android --no-qr

# Deterministic plan-only JSON output (no sockets bound, no SDK required)
npx vulpi dev . --target android --json`,
				},
				{
					type: 'callout',
					tone: 'info',
					titleEn: 'iOS over-the-air (OTA) note',
					titleEs: 'Nota sobre instalación OTA en iOS',
					bodyEn: 'Apple itms-services:// OTA requires HTTPS and valid signing. Over LAN HTTP, /install provides direct .ipa sideload guidance and /manifest.plist (usable behind an HTTPS tunnel), while --target ios-sim launches directly via xcrun simctl.',
					bodyEs: 'itms-services:// de Apple exige HTTPS y firma válida. En HTTP LAN, /install ofrece descarga .ipa y /manifest.plist (usable tras un túnel HTTPS), y --target ios-sim lanza directo vía xcrun simctl.',
				},
			],
		},
		{
			id: 'remote-push',
			headingEn: '5. Native Remote Push Notifications (UnifiedPush, APNs & FCM)',
			headingEs: '5. Notificaciones Push Remotas Nativas (UnifiedPush, APNs y FCM)',
			blocks: [
				{
					type: 'p',
					en: '`vulpi.plugins.push` and `@vulpi-apps/api/push` provide deny-by-default remote push notifications gated by `push:register` and `push:receive` capabilities. Android defaults to FOSS UnifiedPush distributors with zero Google Play Services dependency (plus an optional reflection-based FCM hook), iOS and macOS wire native APNs via `UNUserNotificationCenter` and `UIApplicationDelegate`, and RFC 8291 (`aes128gcm` / `aesgcm`) encrypted envelopes pass through without relay plaintext.',
					es: '`vulpi.plugins.push` y `@vulpi-apps/api/push` ofrecen notificaciones push remotas con denegacion por defecto mediante `push:register` y `push:receive`. Android usa distribuidores FOSS UnifiedPush sin depender de Google Play Services (con gancho opcional FCM), iOS y macOS conectan APNs nativo con `UNUserNotificationCenter` y `UIApplicationDelegate`, y los sobres cifrados RFC 8291 (`aes128gcm` / `aesgcm`) se validan sin exponer texto plano al relay.',
				},
				{
					type: 'code',
					lang: 'ts',
					filename: 'src/push.ts | @vulpi-apps/api/push',
					code: `import { push } from '@vulpi-apps/api/push';

const perm = await push.requestPermission();
if (perm.granted) {
  const reg = await push.register({ transport: 'unifiedpush' });
  console.log('Push endpoint:', reg.endpoint, reg.transport);
}

const offMsg = push.onReceived((msg) => {
  if (msg.encrypted && msg.envelope) {
    console.log('RFC 8291 ciphertext:', msg.envelope.content_encoding);
  }
});
const offOpen = push.onOpened((msg) => console.log('Opened:', msg.id));
const offToken = push.onTokenRefreshed((t) => console.log('Rotated:', t.endpoint));`,
				},
			],
		},
		{
			id: 'store-signing',
			headingEn: '6. Store Signing, F-Droid Reproducible Builds & Hardware Matrix',
			headingEs: '6. Firma para Tiendas, Builds Reproducibles F-Droid y Matriz Fisica',
			blocks: [
				{
					type: 'p',
					en: 'Configure release signing in `vulpi.config.json` without committing keys: Android supports `keystore_path`, `keystore_env`, `key_alias`, `play_app_signing`, and `reproducible_foss: true` (forbidding proprietary Google/Firebase permissions and normalizing ZIP header timestamps to DOS epoch 1980-01-01 for F-Droid). iOS supports `team_id`, `signing_identity`, `provisioning_profile` (staged to `embedded.mobileprovision`), `export_method` (`ad-hoc`, `development`, `app-store`), `upload_testflight`, and `notarize`.',
					es: 'Configura la firma de lanzamientos en `vulpi.config.json` sin guardar claves en el repositorio: Android soporta `keystore_path`, `keystore_env`, `key_alias`, `play_app_signing` y `reproducible_foss: true` (impidiendo permisos propietarios de Google/Firebase y normalizando marcas de tiempo ZIP a 1980-01-01 para F-Droid). iOS soporta `team_id`, `signing_identity`, `provisioning_profile` (empaquetado como `embedded.mobileprovision`), `export_method` (`ad-hoc`, `development`, `app-store`), `upload_testflight` y `notarize`.',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'vulpi.config.json | Android F-Droid / Play & iOS App Store signing',
					code: `{
  "mobile": {
    "android": {
      "application_id": "dev.vulpi.myapp",
      "abis": ["arm64-v8a", "x86_64"],
      "keystore_env": "VULPI_ANDROID_KEYSTORE",
      "key_alias": "upload",
      "play_app_signing": true,
      "reproducible_foss": true
    },
    "ios": {
      "bundle_id": "dev.vulpi.myapp",
      "team_id": "TEAM123456",
      "signing_identity": "Apple Distribution",
      "provisioning_profile": "profiles/appstore.mobileprovision",
      "export_method": "app-store",
      "upload_testflight": true
    }
  }
}`,
				},
			],
		},
	],
};

export const TESTING_DOC: DocPageSpec = {
	slug: 'testing',
	groupId: 'delivery',
	eyebrowEn: 'Quality & Verification',
	eyebrowEs: 'Calidad y Verificación',
	titleEn: 'Testing, Conformance & E2E Automation',
	titleEs: 'Pruebas, Conformidad y Automatización E2E',
	shortTitleEn: 'Testing & E2E',
	shortTitleEs: 'Pruebas y E2E',
	descriptionEn:
		'Headless unit testing with runtime.MockBackend, PluginTestHarness, @vulpi-apps/test, W3C WebKitWebDriver E2E with @vulpi-apps/automation, and vulpi-apps/conformance.',
	descriptionEs:
		'Pruebas unitarias sin pantalla con runtime.MockBackend, PluginTestHarness, @vulpi-apps/test, E2E con WebKitWebDriver mediante @vulpi-apps/automation y vulpi-apps/conformance.',
	keywords:
		'testing mockbackend headless webkitwebdriver e2e automation conformance plugintestharness v test @vulpi-apps/test @vulpi-apps/automation dez',
	sections: [
		{
			id: 'mock-backend',
			headingEn: '1. Fast Headless V Tests with runtime.MockBackend',
			headingEs: '1. Pruebas rápidas en V sin pantalla con runtime.MockBackend',
			blocks: [
				{
					type: 'p',
					en: 'Factor app wiring into `build_app(backend runtime.Backend)` to test capability grants, IPC handlers, storage persistence, and error paths in milliseconds via `runtime.MockBackend` with no display server. On `main` (`vulpi#313`, V `0.5.3` `d339825c96`), Vulpi pairs unit tests with `vlib/x/verify` exhaustive finite model proofs (`96/96` capability states and multi-window lifecycle liveness) and `vlib/quick` randomized property tests.',
					es: 'Extrae la inicialización en `build_app(backend runtime.Backend)` para probar permisos, manejadores IPC, persistencia y errores en milisegundos con `runtime.MockBackend` sin servidor gráfico. En `main` (`vulpi#313`, V `0.5.3` `d339825c96`), Vulpi complementa las pruebas unitarias con pruebas exhaustivas de modelos finitos `vlib/x/verify` (`96/96` estados de capacidades y vivacidad multiventana) y pruebas de propiedades `vlib/quick`.',
				},
				{
					type: 'code',
					lang: 'v',
					filename: 'app_test.v | Headless capability & IPC test',
					code: `import vulpi.ipc
import vulpi.runtime

fn test_granted_command_and_ungranted_denial() {
	mut mock := runtime.new_mock_backend()
	mut app := build_app(mock)!

	// Granted command succeeds
	res := app.dispatch('main', ipc.new_message('1', 'app.ping', '{}'))!
	assert res.contains('"pong":true')

	// Ungranted command fails closed
	if _ := app.dispatch('main', ipc.new_message('2', 'fs.read', '{"path":"/etc/passwd"}')) {
		assert false, 'expected capability denial'
	}
}`,
				},
			],
		},
		{
			id: 'webdriver-e2e',
			headingEn: '2. Live WebView E2E with WebKitWebDriver & @vulpi-apps/automation',
			headingEs: '2. E2E en WebView real con WebKitWebDriver y @vulpi-apps/automation',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi wires Linux WebKitGTK 4.1 automation (`is-controlled-by-automation` + `WebKitAutomationSession`) so `@vulpi-apps/automation` drives your compiled binary via W3C WebDriver (`invoke`, `emit`, DOM assertions, and Xvfb CI).',
					es: 'Vulpi conecta sesiones de automatización WebKitGTK 4.1 en Linux (`is-controlled-by-automation` + `WebKitAutomationSession`) para que `@vulpi-apps/automation` controle tu binario compilado vía W3C WebDriver (`invoke`, `emit`, DOM y Xvfb en CI).',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Running headless V tests and WebDriver E2E in CI',
					code: `# Run all V unit & MockBackend tests
npx vulpi test .

# Run WebKitWebDriver E2E suite under Xvfb on Linux CI
xvfb-run -a npm run test:e2e`,
				},
			],
		},
		{
			id: 'conformance-dez',
			headingEn: '3. Cross-Repo Conformance & Real-App Proof (Dez & Veasel)',
			headingEs: '3. Conformidad entre repositorios y pruebas en apps reales (Dez y Veasel)',
			blocks: [
				{
					type: 'list',
					items: [
						{
							leadEn: 'vulpi-apps/conformance:',
							leadEs: 'vulpi-apps/conformance:',
							textEn: 'Enforces cross-repository standards across the Vulpi org: 40-char Action SHA pinning, schema parity, and version alignment.',
							textEs: 'Verifica estándares en toda la organización Vulpi: fijación SHA de 40 caracteres en Actions, paridad de esquemas y alineación de versiones.',
						},
						{
							leadEn: 'Real-world validation:',
							leadEs: 'Validación en aplicaciones reales:',
							textEn: 'Dez (migrated from Tauri v2 with 37 IPC commands, sidecars, and confinement), Veasel (migrated from Electron with 546/546 CI tests passing), and Vlang Science Studio v0.3.0 (6-tab WCAG 2.2 AA scientific workbench with @vulpi-apps/plugin-terminal and in-process science-mcp) continuously validate Vulpi against real desktop workloads.',
							textEs: 'Dez (migrada desde Tauri v2 con 37 comandos IPC, sidecars y confinamiento), Veasel (migrada desde Electron con 546/546 pruebas en CI) y Vlang Science Studio v0.3.0 (entorno científico de 6 pestañas WCAG 2.2 AA con @vulpi-apps/plugin-terminal y science-mcp en proceso) validan Vulpi continuamente en cargas reales.',
						},
					],
				},
			],
		},
	],
};

export const MIGRATION_DOC: DocPageSpec = {
	slug: 'migration',
	groupId: 'delivery',
	eyebrowEn: 'Migration Guides',
	eyebrowEs: 'Guías de Migración',
	titleEn: 'Migrating from Tauri, Electron & Wails',
	titleEs: 'Migrar desde Tauri, Electron y Wails',
	shortTitleEn: 'Migration Guides',
	shortTitleEs: 'Guías de migración',
	descriptionEn:
		'Automated scaffolding with vulpi migrate, concrete API mappings from Tauri v2, Electron, and Wails v2, and verified Dez case-study metrics.',
	descriptionEs:
		'Migración asistida con vulpi migrate, equivalencias concretas de API desde Tauri v2, Electron y Wails v2, y métricas verificadas del caso Dez.',
	keywords:
		'migrate migration tauri electron wails neutralino vulpi migrate api mapping invoke preload ipcRenderer dez benchmark comparison ai agent skills claude cursor antigravity opencode codex windsurf',
	sections: [
		{
			id: 'ai-agent-skills',
			headingEn: '1. Migrate with AI Agent Skills',
			headingEs: '1. Migrar con AI Agent Skills',
			blocks: [
				{
					type: 'p',
					en: 'Give your AI coding agent (Claude Code, Cursor, Antigravity, OpenCode, Codex, Windsurf, or `agent-toolkit`) official Vulpi playbooks in one command:',
					es: 'Dale a tu agente de código IA (Claude Code, Cursor, Antigravity, OpenCode, Codex, Windsurf o `agent-toolkit`) los playbooks oficiales de Vulpi en un solo comando:',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install official Vulpi Agent Skills',
					code: `# 1-command install via skills CLI
npx skills add vulpi-apps/vulpi

# Or install manually into .agents/skills/ (project) or ~/.agents/skills/ (global)
git clone --depth 1 https://github.com/vulpi-apps/vulpi.git /tmp/vulpi
mkdir -p .agents/skills
cp -r /tmp/vulpi/skills/* .agents/skills/`,
				},
				{
					type: 'list',
					items: [
						{
							code: 'vulpi-migrate',
							textEn: 'Step-by-step migration playbook from Tauri, Electron, Wails, Neutralinojs, and more to Vulpi, with side-by-side API mappings and parity checklists.',
							textEs: 'Playbook paso a paso para migrar desde Tauri, Electron, Wails, Neutralinojs y más a Vulpi, con tablas de equivalencia API y checklist de paridad.',
						},
						{
							code: 'vulpi-build',
							textEn: 'Idiomatic patterns for scaffolding, typed IPC, deny-by-default capabilities, MockBackend unit tests, bundling, and Ed25519 updates.',
							textEs: 'Patrones idiomáticos para scaffolding, IPC tipado, capacidades denegadas por defecto, tests MockBackend, empaquetado y actualizaciones Ed25519.',
						},
						{
							code: 'vulpi-security',
							textEn: 'Security review checklist for capabilities, IPC origins, navigation_filter and CSP, symlink-safe FS, sidecar confinement, and open_with allowlists.',
							textEs: 'Checklist de auditoría de seguridad para capacidades, orígenes IPC, navigation_filter y CSP, FS seguro contra symlinks, confinamiento de sidecars y allowlists open_with.',
						},
					],
				},
				{
					type: 'callout',
					tone: 'fox',
					titleEn: 'Ready-to-paste prompts & OSS Migration Program',
					titleEs: 'Prompts listos para copiar y Programa de Migración OSS',
					bodyEn: 'See the full AI Agent Skills section on the Migration Guides page for ready-to-paste prompts, or apply to the Open-Source Migration Program if you want the Vulpi team to build the migration PR for your OSS project.',
					bodyEs: 'Consulta la sección completa de AI Agent Skills en las Guías de Migración para prompts listos para copiar, o postúlate al Programa de Migración Open Source si quieres que el equipo de Vulpi construya el PR de migración.',
					linkHref: 'migrate/#ai-agent-skills',
					linkLabelEn: 'Open AI Agent Skills Guide →',
					linkLabelEs: 'Abrir guía de AI Agent Skills →',
				},
			],
		},
		{
			id: 'vulpi-migrate-cli',
			headingEn: '2. Automated Analysis with npx vulpi migrate',
			headingEs: '2. Análisis automático con npx vulpi migrate',
			blocks: [
				{
					type: 'p',
					en: 'Install `@vulpi-apps/cli` (dev) and `@vulpi-apps/api`, then run `npx vulpi migrate` to inspect an existing Tauri, Electron, Wails, or Neutralinojs repo and write schema-validated `vulpi.config.json` and `vulpi.capabilities.json` files. `@vulpi-apps/cli` ships the prebuilt binary with zero `postinstall` scripts, so `migrate` and `check` run immediately without V installed.',
					es: 'Instala `@vulpi-apps/cli` (dev) y `@vulpi-apps/api`, y ejecuta `npx vulpi migrate` para inspeccionar un proyecto Tauri, Electron, Wails o Neutralinojs y generar `vulpi.config.json` y `vulpi.capabilities.json` con `$schema`. `@vulpi-apps/cli` incluye el binario precompilado sin scripts `postinstall`, por lo que `migrate` y `check` funcionan al instante sin V instalado.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install npm packages, inspect, and generate Vulpi manifests',
					code: `npm install --save-dev @vulpi-apps/cli
npm install @vulpi-apps/api

# Dry-run analysis (prints migration report without modifying files)
npx vulpi migrate . --from tauri

# Write generated vulpi.config.json & vulpi.capabilities.json
npx vulpi migrate . --from electron --write
npx vulpi check .`,
				},
			],
		},
		{
			id: 'api-mapping',
			headingEn: '3. Concrete API Mapping',
			headingEs: '3. Equivalencias concretas de API',
			blocks: [
				{
					type: 'table',
					captionEn: 'Frontend & backend concept mapping across Tauri v2, Electron, Wails v2, and Vulpi',
					captionEs: 'Equivalencias de frontend y backend entre Tauri v2, Electron, Wails v2 y Vulpi',
					headersEn: ['Concept', 'Tauri v2', 'Electron', 'Vulpi'],
					headersEs: ['Concepto', 'Tauri v2', 'Electron', 'Vulpi'],
					rows: [
						{
							cells: [
								{ en: 'Frontend RPC', es: 'RPC frontend' },
								{ en: '@tauri-apps/api/core invoke()', code: true },
								{ en: 'ipcRenderer.invoke() + preload', code: true },
								{ en: '@vulpi-apps/api invoke()', code: true },
							],
						},
						{
							cells: [
								{ en: 'Binary transfer', es: 'Transferencia binaria' },
								{ en: 'IPC Raw / ArrayBuffer', code: true },
								{ en: 'Buffer over structured clone', code: true },
								{ en: 'invokeBinary() / vulpi://ipc-bin/', code: true },
							],
						},
						{
							cells: [
								{ en: 'Permissions', es: 'Permisos' },
								{ en: 'capabilities/*.json ACL', code: true },
								{ en: 'Manual preload allowlist', code: true },
								{ en: 'vulpi.capabilities.json (deny-by-default)', code: true },
							],
						},
						{
							cells: [
								{ en: 'Media streaming', es: 'Streaming multimedia' },
								{ en: 'asset:// protocol', code: true },
								{ en: 'protocol.handle()', code: true },
								{ en: 'asset:// (206 Range) + GrantRegistry', code: true },
							],
						},
						{
							cells: [
								{ en: 'Sidecar processes', es: 'Procesos sidecar' },
								{ en: 'tauri-plugin-shell', code: true },
								{ en: 'child_process.spawn()', code: true },
								{ en: 'vulpi.plugins.sidecar + OS confinement', code: true },
							],
						},
					],
				},
			],
		},
		{
			id: 'dez-case-study',
			headingEn: '4. Real-App Case Study: Migrating Dez from Tauri v2 to Vulpi',
			headingEs: '4. Caso real: Migrar Dez de Tauri v2 a Vulpi',
			blocks: [
				{
					type: 'p',
					en: `Dez is a full production desktop app with 37 IPC commands, bundled sidecars (deno, ffmpeg, ffprobe), OS confinement, and custom protocols. Measured sequentially on the exact same GitHub Actions \`ubuntu-24.04\` runner (run \`${DEZ_BLOG_STATS.runId}\`):`,
					es: `Dez es una aplicación de escritorio real con 37 comandos IPC, sidecars embebidos (deno, ffmpeg, ffprobe), confinamiento del SO y protocolos personalizados. Medida secuencialmente en el mismo runner de GitHub Actions \`ubuntu-24.04\` (run \`${DEZ_BLOG_STATS.runId}\`):`,
				},
				{
					type: 'table',
					captionEn: 'Dez: Tauri v2 baseline vs Vulpi migrated (same ubuntu-24.04 CI runner)',
					captionEs: 'Dez: línea base Tauri v2 frente a migración Vulpi (mismo runner ubuntu-24.04)',
					headersEn: ['Metric', 'Dez (Tauri v2)', 'Dez (Vulpi)', 'Improvement'],
					headersEs: ['Métrica', 'Dez (Tauri v2)', 'Dez (Vulpi)', 'Mejora'],
					rows: [
						{ cells: [{ en: 'Combined dev + release build cache', es: 'Caché combinado dev + release' }, { en: DEZ_BLOG_STATS.combinedCacheTauri, code: true }, { en: DEZ_BLOG_STATS.combinedCacheVulpi, code: true }, { en: `${DEZ_BLOG_STATS.combinedCacheRatio} smaller`, es: `${DEZ_BLOG_STATS.combinedCacheRatio} menor`, pill: 'fox' }] },
						{ cells: [{ en: 'Clean release build cache', es: 'Caché release limpio' }, { en: DEZ_BLOG_STATS.cleanCacheTauri, code: true }, { en: DEZ_BLOG_STATS.cleanCacheVulpi, code: true }, { en: `${DEZ_BLOG_STATS.cleanCacheRatio} smaller`, es: `${DEZ_BLOG_STATS.cleanCacheRatio} menor`, pill: 'fox' }] },
						{ cells: [{ en: 'Stripped native binary', es: 'Binario nativo sin símbolos' }, { en: DEZ_BLOG_STATS.binaryTauri, code: true }, { en: DEZ_BLOG_STATS.binaryVulpi, code: true }, { en: `${DEZ_BLOG_STATS.binaryRatio} smaller`, es: `${DEZ_BLOG_STATS.binaryRatio} menor`, pill: 'ok' }] },
						{ cells: [{ en: 'Clean release build time', es: 'Tiempo de compilación release' }, { en: DEZ_BLOG_STATS.cleanBuildTauri, code: true }, { en: DEZ_BLOG_STATS.cleanBuildVulpi, code: true }, { en: `${DEZ_BLOG_STATS.cleanBuildRatio} faster`, es: `${DEZ_BLOG_STATS.cleanBuildRatio} más rápido`, pill: 'ok' }] },
						{ cells: [{ en: 'Startup to visible window', es: 'Arranque hasta ventana visible' }, { en: DEZ_BLOG_STATS.startupTauri, code: true }, { en: DEZ_BLOG_STATS.startupVulpi, code: true }, { en: '11.8% faster', es: '11.8% más rápido', pill: 'info' }] },
						{ cells: [{ en: 'WebDriver E2E IPC throughput', es: 'Rendimiento IPC E2E WebDriver' }, { en: DEZ_BLOG_STATS.ipcTauri, code: true }, { en: DEZ_BLOG_STATS.ipcVulpi, code: true }, { en: '+41.8% faster', es: '+41.8% más rápido', pill: 'info' }] },
					],
				},
			],
		},
	],
};

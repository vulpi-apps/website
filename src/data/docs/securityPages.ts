import { SITE_CONFIG } from '../site';
import type { DocPageSpec } from '../docsTypes';

export const SECURITY_DOC: DocPageSpec = {
	slug: 'security',
	groupId: 'security',
	eyebrowEn: 'Security & Audit Posture',
	eyebrowEs: 'Seguridad y Postura de Auditoría',
	titleEn: 'Security Model & Audit Posture',
	titleEs: 'Modelo de Seguridad y Postura de Auditoría',
	shortTitleEn: 'Security & Audit Posture',
	shortTitleEs: 'Seguridad y auditoría',
	descriptionEn:
		'Deny-by-default vulpi.capabilities.json, OpenSSF Scorecard & SLSA provenance, Cosign keyless verification, immutable releases, CodeQL & ClusterFuzzLite, sealed bridge tokens, Landlock/Seccomp/Seatbelt confinement, and honest external audit status.',
	descriptionEs:
		'Modelo denegado por defecto vulpi.capabilities.json, OpenSSF Scorecard y procedencia SLSA, verificación sin clave con Cosign, releases inmutables, CodeQL y ClusterFuzzLite, tokens sellados, confinamiento Landlock/Seccomp/Seatbelt y estado honesto de auditoría externa.',
	keywords:
		'security audit posture capabilities deny-by-default bridge token origin frame openat O_NOFOLLOW symlink landlock seccomp-bpf seatbelt job objects ed25519 slsa oidc provenance cosign verify-blob gh attestation verify immutable releases pinned sha github_token codeql clusterfuzzlite fuzzing openssf scorecard zizmor #63 #24 external audit disclosure',
	sections: [
		{
			id: 'enforced-controls',
			headingEn: 'Enforced & CI-Tested Security Controls',
			headingEs: 'Controles de seguridad aplicados y probados en CI',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi’s small binaries and fast compile times come from OS-native WebViews and ahead-of-time V compilation — never from stripping security boundaries. Every control below is enforced in both default and `-prod` builds and verified on every pull request and push to `main` via `bin/test` and GitHub Actions. Known gaps are listed under Known Limitations below.',
					es: 'El reducido tamaño de los binarios de Vulpi proviene de usar WebViews nativos del SO y compilación anticipada en V — nunca de desactivar controles de seguridad. Cada control siguiente se aplica tanto en compilaciones de desarrollo como en `-prod` y se verifica en cada PR y push a `main`. Las brechas conocidas se listan en Limitaciones conocidas más abajo.',
				},
				{
					type: 'table',
					captionEn: 'Runtime & framework security controls documented in docs/SECURITY_POSTURE.md',
					captionEs: 'Controles de seguridad del runtime documentados en docs/SECURITY_POSTURE.md',
					headersEn: ['Control Area', 'Enforcement Model', 'CI Test Coverage'],
					headersEs: ['Área de control', 'Modelo de aplicación', 'Cobertura en CI'],
					rows: [
						{
							cells: [
								{ en: 'Deny-by-default capabilities', es: 'Capacidades denegadas por defecto' },
								{
									en: 'Per-window, per-command, and per-origin checks in vulpi.capabilities.json; explicit deny overrides allow; TTL expiry; scoped paths; per-webview dynamic GrantRegistry.',
									es: 'Validación por ventana, comando y origen en vulpi.capabilities.json; deny prevalece sobre allow; expiración TTL; rutas acotadas; GrantRegistry dinámico por WebView.',
								},
								{ en: 'capabilities_test.v, grants_test.v, capabilities_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Sealed bridge & frame-token verification', es: 'Puente sellado y verificación de token' },
								{
									en: 'CSPRNG per-webview bridge token; primitive-only envelope serialization (immune to Object.prototype.toJSON hijacking); rejects opaque-origin iframes and subframe spoofing (Linux subframe navigation classification is a known limitation).',
									es: 'Token CSPRNG por WebView; serialización primitiva inmune a Object.prototype.toJSON; rechaza iframes de origen opaco y suplantación desde subframes (la clasificación de navegación de subframes en Linux es una limitación conocida).',
								},
								{ en: 'bridge_test.v, ipc_fuzz_test.v, isolation_adversarial_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Scoped filesystem & symlink confinement', es: 'Filesystem acotado y contención de symlinks' },
								{
									en: 'Multi-root ScopedFs rejects empty roots, .. traversal, and symlink escapes outside allowed roots using canonical resolution and non-following checks (O_NOFOLLOW / openat patterns).',
									es: 'ScopedFs multiraíz rechaza raíces vacías, traversal .. y escapes por enlaces simbólicos fuera de las raíces permitidas mediante resolución canónica y apertura sin seguimiento (O_NOFOLLOW / openat).',
								},
								{ en: 'plugins/fs/fs_test.v, fs_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'OS-level sidecar confinement', es: 'Confinamiento de sidecars por el SO' },
								{
									en: 'Fail-closed Landlock LSM + Seccomp-BPF + close_range + setrlimit on Linux; Seatbelt SBPL on macOS; CreateRestrictedToken + Win32 Job Objects on Windows.',
									es: 'Política fail-closed con Landlock LSM + Seccomp-BPF + close_range + setrlimit en Linux; Seatbelt SBPL en macOS; CreateRestrictedToken + Win32 Job Objects en Windows.',
								},
								{ en: 'confinement_test.v, sidecar_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'HTTP SSRF & DNS-rebinding guards', es: 'Protección HTTP SSRF y DNS-rebinding' },
								{
									en: 'Empty host allowlist denies all; HTTPS required outside localhost; rejects embedded credentials and fragments; streaming byte caps; header redaction.',
									es: 'Lista vacía deniega todo; HTTPS obligatorio fuera de localhost; rechaza credenciales embebidas y fragmentos; límites de bytes en streaming y redacción de cabeceras.',
								},
								{ en: 'plugins/http/http_test.v, http_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Ed25519 signed updater', es: 'Actualizador firmado con Ed25519' },
								{
									en: 'RFC 8032 Ed25519 manifest signature verification over version, SHA-256 digest, and channel; SemVer anti-downgrade check, HTTPS-only URLs, SHA-256 artifact digest, and atomic swap with crash rollback. Platform, architecture, URL, and expiry are not signed yet (see Known limitations).',
									es: 'Verificación de firma Ed25519 (RFC 8032) sobre versión, digest SHA-256 y canal; protección anti-downgrade SemVer, URLs HTTPS obligatorias, digest SHA-256 e intercambio atómico con rollback. Plataforma, arquitectura, URL y expiración aún no se firman (ver Limitaciones conocidas).',
								},
								{ en: 'updater/updater_test.v', code: true },
							],
						},
					],
				},
			],
		},
		{
			id: 'capabilities-manifest',
			headingEn: 'Deny-by-Default Capability Manifests',
			headingEs: 'Manifiestos de capacidades denegados por defecto',
			blocks: [
				{
					type: 'p',
					en: 'An application receives zero native capabilities until explicitly declared in `vulpi.capabilities.json` (or `capabilities/*.json`). Explicit `deny` rules always win over `allow` rules, and grants are scoped to specific window labels and origins.',
					es: 'Una aplicación no recibe ninguna capacidad nativa hasta declararla explícitamente en `vulpi.capabilities.json` (o `capabilities/*.json`). Las reglas `deny` siempre prevalecen sobre `allow`, y los permisos se acotan por etiqueta de ventana y origen.',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'vulpi.capabilities.json',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/capabilities.schema.json",
  "identifier": "main-window",
  "windows": ["main"],
  "origins": ["vulpi://app"],
  "permissions": [
    "os.info",
    "storage.get",
    "storage.set",
    {
      "identifier": "fs.read",
      "allow": [{ "root": "appData", "path": "notes/**" }],
      "deny": [{ "root": "appData", "path": "secrets/**" }]
    }
  ]
}`,
				},
			],
		},
		{
			id: 'openssf-scorecard',
			headingEn: 'OpenSSF Scorecard & Supply-Chain Verification',
			headingEs: 'OpenSSF Scorecard y Verificación de Cadena de Suministro',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi verifies its build, dependency, and release pipeline continuously with OpenSSF Scorecard, SLSA Build Provenance attestations, Sigstore/Cosign keyless verification, CodeQL SAST, ClusterFuzzLite fuzzing, immutable GitHub Releases, full 40-character commit SHA pinning, and least-privilege `GITHUB_TOKEN` scopes.',
					es: 'Vulpi verifica de forma continua su pipeline de compilación, dependencias y entregas mediante OpenSSF Scorecard, atestaciones SLSA Build Provenance, verificación sin claves con Sigstore/Cosign, CodeQL SAST, fuzzing con ClusterFuzzLite, GitHub Releases inmutables, fijación SHA de 40 caracteres y permisos mínimos `GITHUB_TOKEN`.',
				},
				{
					type: 'scorecard',
					eyebrowEn: `Live Supply-Chain Audit · ${SITE_CONFIG.latestTag}`,
					eyebrowEs: `Auditoría continua de cadena de suministro · ${SITE_CONFIG.latestTag}`,
					titleEn: 'Inspect Vulpi’s Live OpenSSF Scorecard Report',
					titleEs: 'Inspecciona el informe en vivo de OpenSSF Scorecard de Vulpi',
					summaryEn:
						'Every push to `main`, branch-protection update, and weekly cron publishes fresh SARIF results to GitHub Code Scanning and updates the public OpenSSF Scorecard badge.',
					summaryEs:
						'Cada push a `main`, cambio de protección de rama y ejecución semanal publica resultados SARIF en GitHub Code Scanning y actualiza la insignia pública de OpenSSF Scorecard.',
					chipsEn: [
						'SLSA Build Provenance',
						'Cosign Keyless OIDC',
						'Immutable Releases',
						'Pinned 40-char SHAs',
						'Least-Privilege GITHUB_TOKEN',
						'CodeQL + ClusterFuzzLite',
					],
					chipsEs: [
						'SLSA Build Provenance',
						'Cosign sin clave OIDC',
						'Releases inmutables',
						'SHAs de 40 caracteres',
						'GITHUB_TOKEN mínimo privilegio',
						'CodeQL + ClusterFuzzLite',
					],
				},
				{
					type: 'list',
					items: [
						{
							leadEn: 'SLSA Build Provenance & Cosign Keyless Release Signing:',
							leadEs: 'Procedencia SLSA y firma sin claves con Cosign:',
							textEn: `Release archives (\`vulpi-cli-${SITE_CONFIG.latestTag}-*\`) ship with \`SHA256SUMS\`, CycloneDX 1.5 SBOMs (\`vulpi-${SITE_CONFIG.latestTag}-sbom.cdx.json\`), GitHub Artifact Attestations (\`actions/attest-build-provenance\`), and Sigstore/Cosign keyless OIDC bundles bound to \`vulpi-apps/vulpi\`. \`@vulpi-apps/*\` npm packages publish via OIDC Trusted Publishing (\`--provenance\`) with zero \`postinstall\` scripts (\`--ignore-scripts\` verified).`,
							textEs: `Los archivos release (\`vulpi-cli-${SITE_CONFIG.latestTag}-*\`) incluyen \`SHA256SUMS\`, SBOMs CycloneDX 1.5 (\`vulpi-${SITE_CONFIG.latestTag}-sbom.cdx.json\`), atestaciones (\`actions/attest-build-provenance\`) y paquetes de firma Sigstore/Cosign OIDC sin claves vinculados a \`vulpi-apps/vulpi\`. Los paquetes npm \`@vulpi-apps/*\` se publican con OIDC Trusted Publishing (\`--provenance\`) y cero scripts \`postinstall\` (verificado con \`--ignore-scripts\`).`,
						},
						{
							leadEn: 'Immutable GitHub Releases, Pinned SHAs & Least-Privilege GITHUB_TOKEN:',
							leadEs: 'GitHub Releases inmutables, SHAs fijados y GITHUB_TOKEN de mínimo privilegio:',
							textEn: 'Workflows default to `permissions: contents: read` with `persist-credentials: false`, elevating `attestations: write`, `id-token: write`, or `security-events: write` only on the single job that requires them. Every third-party Action is pinned to a 40-character commit SHA and linted by Zizmor, and releases enforce `--verify-tag` alongside GitHub Immutable Releases.',
							textEs: 'Los workflows arrancan con `permissions: contents: read` y `persist-credentials: false`, elevando `attestations: write`, `id-token: write` o `security-events: write` solo en el job puntual necesario. Cada GitHub Action está fijada a un SHA de 40 caracteres auditado por Zizmor, y los releases exigen `--verify-tag` junto con GitHub Releases inmutables.',
						},
						{
							leadEn: 'Continuous CodeQL SAST & ClusterFuzzLite Fuzzing:',
							leadEs: 'CodeQL SAST continuo y fuzzing con ClusterFuzzLite:',
							textEn: 'CodeQL scans C/C++ FFI shims (compiled via V + GCC), JavaScript/TypeScript (`vulpi-apps/js`), and GitHub Actions workflows, paired with ClusterFuzzLite continuous fuzzing and in-repo fuzz suites (`capabilities_fuzz_test.v`, `ipc_fuzz_test.v`, `fs_fuzz_test.v`, `http_fuzz_test.v`).',
							textEs: 'CodeQL analiza shims FFI en C/C++ (compilados con V + GCC), JavaScript/TypeScript (`vulpi-apps/js`) y flujos GitHub Actions, junto con fuzzing continuo en ClusterFuzzLite y suites fuzz en el repo (`capabilities_fuzz_test.v`, `ipc_fuzz_test.v`, `fs_fuzz_test.v`, `http_fuzz_test.v`).',
						},
					],
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Verify SLSA provenance, SHA256SUMS, and Cosign keyless signature',
					code: `# 1. Verify SLSA Build Provenance attestation with GitHub CLI
gh attestation verify vulpi-cli-${SITE_CONFIG.latestTag}-linux-x86_64.tar.gz \\
  --repo vulpi-apps/vulpi

# 2. Verify SHA-256 checksum digest from the release assets
sha256sum -c SHA256SUMS --ignore-missing

# 3. Verify keyless Cosign / Sigstore signature bundle (GitHub Actions OIDC)
cosign verify-blob vulpi-cli-${SITE_CONFIG.latestTag}-linux-x86_64.tar.gz \\
  --bundle vulpi-cli-${SITE_CONFIG.latestTag}-linux-x86_64.tar.gz.sigstore.json \\
  --certificate-identity-regexp "^https://github\\.com/vulpi-apps/vulpi/" \\
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"`,
				},
			],
		},
		{
			id: 'adversarial-remediations',
			headingEn: 'Internal Adversarial Audit Remediations (#63 & #24)',
			headingEs: 'Remediaciones de auditoría adversarial interna (#63 y #24)',
			blocks: [
				{
					type: 'p',
					en: 'Ahead of external firm audits, an internal adversarial review audited the bridge, custom protocols, opener, directory grants, and npm CLI launcher — remediating every finding with dedicated CI regression tests:',
					es: 'Antes de auditorías externas, una revisión adversarial interna auditó el puente IPC, protocolos personalizados, opener, permisos de directorio y lanzador npm CLI — remediando cada hallazgo con pruebas de regresión en CI:',
				},
				{
					type: 'table',
					captionEn: 'Closed adversarial findings (vulpi#63 & js#24)',
					captionEs: 'Hallazgos adversariales cerrados (vulpi#63 y js#24)',
					headersEn: ['Finding', 'Remediation', 'PR'],
					headersEs: ['Hallazgo', 'Remediación', 'PR'],
					rows: [
						{
							cells: [
								{ en: 'C-1 · Opener open_with & Windows exec launch' },
								{ en: 'Fail-closed allowed_open_with allowlist (default empty); blocks .exe/.bat/.cmd/.ps1/.vbs/.js/.msi/.hta/.scr/.lnk/.pif/.cpl on Windows.', es: 'Lista blanca fail-closed allowed_open_with (vacía por defecto); bloquea extensiones ejecutables y scripts en Windows.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'H-1 · Bridge Object.prototype.toJSON hijacking' },
								{ en: 'Linux and Windows bridge wrappers serialize sealed envelopes via primitive-only string concatenation instead of object literals.', es: 'Los envoltorios de puente en Linux y Windows serializan sobres sellados mediante concatenación de primitivas.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'H-2 · Linux opaque-origin iframe bypass' },
								{ en: 'Refuses to seal window.origin === "null" frames and validates __vulpi_o on unwrap.', es: 'Rechaza sellar marcos con window.origin === "null" y valida __vulpi_o al desenvolver.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'H-3 · Windows WebView2 subframe navigation' },
								{ en: 'Hooks ICoreWebView2::add_FrameNavigationStarting (is_main_frame = 0) into check_navigation_frame.', es: 'Conecta ICoreWebView2::add_FrameNavigationStarting (is_main_frame = 0) a check_navigation_frame.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'H-4 · Custom protocol path traversal' },
								{ en: 'Rejects .., %2e%2e, and NUL bytes with HTTP 400 before invoking custom protocol handlers.', es: 'Rechaza .., %2e%2e y bytes NUL con HTTP 400 antes de invocar manejadores personalizados.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'H-5 · Directory grant write escalation' },
								{ en: 'Splits .dir_read from .dir_read_write so dropped folders and read-only dialogs never grant .write.', es: 'Separa .dir_read de .dir_read_write para que carpetas arrastradas o diálogos de lectura nunca otorguen escritura.' },
								{ en: 'vulpi#63', href: 'https://github.com/vulpi-apps/vulpi/pull/63', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'M-6 · Windows .cmd/.bat CLI launcher override' },
								{ en: 'Rejects .cmd/.bat in VULPI_CLI_BINARY on Windows and removes shell: true spawn fallback.', es: 'Rechaza .cmd/.bat en VULPI_CLI_BINARY en Windows y elimina el fallback shell: true.' },
								{ en: 'js#24', href: 'https://github.com/vulpi-apps/js/pull/24', external: true, code: true },
							],
						},
					],
				},
			],
		},
		{
			id: 'known-limitations',
			headingEn: 'Known Limitations (being addressed)',
			headingEs: 'Limitaciones conocidas (en proceso de corrección)',
			blocks: [
				{
					type: 'p',
					en: 'The controls above are real, but some guarantees are weaker than they may appear. Each gap below is tracked in a public issue and is being addressed; entries are removed once fixed.',
					es: 'Los controles anteriores son reales, pero algunas garantías son más débiles de lo que podría parecer. Cada brecha siguiente tiene un issue público y está en proceso de corrección; las entradas se eliminan al resolverse.',
				},
				{
					type: 'list',
					items: [
						{
							leadEn: 'Linux subframe navigation classification:',
							leadEs: 'Clasificación de navegación de subframes en Linux:',
							textEn: 'The WebKitGTK policy handler can report subframe navigations as main-frame, so subframe-specific rules are not reliably applied on Linux. Tracking: vulpi#135 (https://github.com/vulpi-apps/vulpi/issues/135).',
							textEs: 'El manejador de políticas de WebKitGTK puede reportar navegaciones de subframes como marco principal, por lo que las reglas específicas de subframes no se aplican de forma fiable en Linux. Seguimiento: vulpi#135 (https://github.com/vulpi-apps/vulpi/issues/135).',
						},
						{
							leadEn: 'Default CSP:',
							leadEs: 'CSP por defecto:',
							textEn: 'The default policy allows inline scripts and is only attached to `vulpi://` responses; other origins do not receive it. Tracking: vulpi#136 (https://github.com/vulpi-apps/vulpi/issues/136).',
							textEs: 'La política por defecto permite scripts en línea y solo se adjunta a respuestas `vulpi://`; otros orígenes no la reciben. Seguimiento: vulpi#136 (https://github.com/vulpi-apps/vulpi/issues/136).',
						},
						{
							leadEn: 'No engine-version floor:',
							leadEs: 'Sin versión mínima del motor:',
							textEn: 'No minimum WebKitGTK / WKWebView / WebView2 version is enforced; the patch level depends on the distribution or OS. Tracking: vulpi#137 (https://github.com/vulpi-apps/vulpi/issues/137).',
							textEs: 'No se exige una versión mínima de WebKitGTK / WKWebView / WebView2; el nivel de parches depende de la distribución o el SO. Seguimiento: vulpi#137 (https://github.com/vulpi-apps/vulpi/issues/137).',
						},
						{
							leadEn: 'WebKit sandbox state:',
							leadEs: 'Estado del sandbox de WebKit:',
							textEn: 'The runtime does not verify whether the WebKit web-process sandbox is active. Tracking: vulpi#138 (https://github.com/vulpi-apps/vulpi/issues/138).',
							textEs: 'El runtime no verifica si el sandbox del proceso web de WebKit está activo. Seguimiento: vulpi#138 (https://github.com/vulpi-apps/vulpi/issues/138).',
						},
						{
							leadEn: 'DevTools:',
							leadEs: 'DevTools:',
							textEn: 'DevTools are gated by a runtime flag only; they are not removed at compile time. Tracking: vulpi#139 (https://github.com/vulpi-apps/vulpi/issues/139).',
							textEs: 'DevTools se controla solo mediante un flag en tiempo de ejecución; no se eliminan en compilación. Seguimiento: vulpi#139 (https://github.com/vulpi-apps/vulpi/issues/139).',
						},
						{
							leadEn: 'Deep links:',
							leadEs: 'Deep links:',
							textEn: 'Deep links are validation-only: the framework validates and delivers launch URLs but does not register protocol handlers or forward URLs between running instances. Tracking: vulpi#140 (https://github.com/vulpi-apps/vulpi/issues/140).',
							textEs: 'Los deep links son solo de validación: el framework valida y entrega URLs de arranque pero no registra manejadores de protocolo ni reenvía URLs entre instancias en ejecución. Seguimiento: vulpi#140 (https://github.com/vulpi-apps/vulpi/issues/140).',
						},
						{
							leadEn: 'Updater manifest coverage:',
							leadEs: 'Cobertura del manifiesto del actualizador:',
							textEn: 'The signature covers version, digest, and channel; platform, architecture, URL, and expiry are not signed. Tracking: vulpi#141 (https://github.com/vulpi-apps/vulpi/issues/141).',
							textEs: 'La firma cubre versión, digest y canal; plataforma, arquitectura, URL y expiración no se firman. Seguimiento: vulpi#141 (https://github.com/vulpi-apps/vulpi/issues/141).',
						},
						{
							leadEn: 'External audit:',
							leadEs: 'Auditoría externa:',
							textEn: 'No third-party security audit has been performed. Tracking: vulpi#142 (https://github.com/vulpi-apps/vulpi/issues/142).',
							textEs: 'No se ha realizado ninguna auditoría de seguridad de terceros. Seguimiento: vulpi#142 (https://github.com/vulpi-apps/vulpi/issues/142).',
						},
					],
				},
			],
		},
		{
			id: 'external-audit-status',
			headingEn: 'Honest External Audit Status & Disclosure',
			headingEs: 'Estado honesto de auditoría externa y divulgación',
			blocks: [
				{
					type: 'callout',
					tone: 'warn',
					titleEn: `Third-party security audit status (${SITE_CONFIG.latestTag})`,
					titleEs: `Estado de auditoría externa (${SITE_CONFIG.latestTag})`,
					bodyEn: 'Vulpi has NOT yet undergone a paid third-party security firm audit. Current assurance rests on open-source inspection, automated unit/adversarial/fuzz tests in CI, CodeQL, OpenSSF Scorecard, Zizmor, and SLSA OIDC build provenance. Offline updater signing key custody remains the consuming application’s responsibility, and OS WebView CVE patching follows the host OS update channel, with no engine-version floor enforced yet.',
					bodyEs: 'Vulpi TODAVÍA NO ha pasado por una auditoría pagada de una firma externa de seguridad. La garantía actual se apoya en inspección de código abierto, pruebas unitarias/adversariales/fuzz en CI, CodeQL, OpenSSF Scorecard, Zizmor y procedencia SLSA OIDC. La custodia de claves de firma del actualizador corresponde a cada app y los parches del motor WebView siguen el canal de actualizaciones del SO, sin un mínimo de versión del motor por ahora.',
					linkHref: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/SECURITY_POSTURE.md',
					linkLabelEn: 'Read full docs/SECURITY_POSTURE.md on GitHub →',
					linkLabelEs: 'Leer docs/SECURITY_POSTURE.md completo en GitHub →',
					external: true,
				},
				{
					type: 'p',
					en: 'To report a security vulnerability privately, use GitHub Security Advisories on the affected repository following `vulpi-apps/.github/SECURITY.md`.',
					es: 'Para reportar una vulnerabilidad de forma privada, utiliza GitHub Security Advisories en el repositorio afectado siguiendo `vulpi-apps/.github/SECURITY.md`.',
				},
			],
		},
	],
};

export const SCHEMAS_DOC: DocPageSpec = {
	slug: 'schemas',
	groupId: 'security',
	eyebrowEn: 'Configuration',
	eyebrowEs: 'Configuración',
	titleEn: 'Configuration & Draft 2020-12 JSON Schemas',
	titleEs: 'Configuración y Esquemas JSON Draft 2020-12',
	shortTitleEn: 'Config & JSON Schemas',
	shortTitleEs: 'Config y esquemas JSON',
	descriptionEn:
		'Configure vulpi.config.json, vulpi.capabilities.json, latest.json updater manifests, and resource manifests with hosted $schema autocomplete URLs and offline vulpi schema export.',
	descriptionEs:
		'Configura vulpi.config.json, vulpi.capabilities.json, manifiestos de actualización latest.json y manifiestos de recursos con URLs $schema y exportación offline vulpi schema.',
	keywords:
		'schemas json draft 2020-12 vulpi.config.json vulpi.capabilities.json updater latest.json resource-manifest $schema vscode zed jetbrains neovim autocomplete vulpi check',
	sections: [
		{
			id: 'hosted-schemas',
			headingEn: 'Canonical Hosted Schema URLs',
			headingEs: 'URLs canónicas de esquemas alojados',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi hosts versioned Draft 2020-12 JSON Schemas on `vulpi-apps.github.io/schemas/v1/` and embeds identical copies inside the `vulpi` CLI (`vulpi schema`) for offline validation and `vulpi check`.',
					es: 'Vulpi aloja esquemas JSON Draft 2020-12 versionados en `vulpi-apps.github.io/schemas/v1/` e integra copias idénticas dentro del CLI `vulpi` (`vulpi schema`) para validación offline y `vulpi check`.',
				},
				{
					type: 'table',
					captionEn: 'Official v1 Draft 2020-12 JSON Schemas',
					captionEs: 'Esquemas JSON Draft 2020-12 oficiales v1',
					headersEn: ['Manifest File', 'Canonical $schema URL', 'CLI Export Name'],
					headersEs: ['Archivo de manifiesto', 'URL $schema canónica', 'Nombre en CLI'],
					rows: [
						{
							cells: [
								{ en: 'vulpi.config.json', code: true },
								{ en: 'https://vulpi-apps.github.io/schemas/v1/vulpi.config.schema.json', href: '/schemas/v1/vulpi.config.schema.json', code: true },
								{ en: 'config', code: true },
							],
						},
						{
							cells: [
								{ en: 'vulpi.capabilities.json', code: true },
								{ en: 'https://vulpi-apps.github.io/schemas/v1/capabilities.schema.json', href: '/schemas/v1/capabilities.schema.json', code: true },
								{ en: 'capabilities', code: true },
							],
						},
						{
							cells: [
								{ en: 'latest.json (updater)', code: true },
								{ en: 'https://vulpi-apps.github.io/schemas/v1/updater.schema.json', href: '/schemas/v1/updater.schema.json', code: true },
								{ en: 'updater', code: true },
							],
						},
						{
							cells: [
								{ en: 'manifest.json (resources)', code: true },
								{ en: 'https://vulpi-apps.github.io/schemas/v1/resource-manifest.schema.json', href: '/schemas/v1/resource-manifest.schema.json', code: true },
								{ en: 'resource-manifest', code: true },
							],
						},
					],
				},
			],
		},
		{
			id: 'vulpi-config',
			headingEn: 'Example vulpi.config.json',
			headingEs: 'Ejemplo de vulpi.config.json',
			blocks: [
				{
					type: 'code',
					lang: 'json',
					filename: 'vulpi.config.json',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/vulpi.config.schema.json",
  "name": "my-vulpi-app",
  "identifier": "io.example.myvulpiapp",
  "version": "0.1.0",
  "entry": "src-vulpi/main.v",
  "build": {
    "frontendDist": "dist",
    "devUrl": "http://localhost:5173",
    "beforeBuildCommand": "npm run build"
  },
  "window": {
    "title": "My Vulpi App",
    "width": 1100,
    "height": 740,
    "drag_drop_enabled": true
  },
  "mobile": {
    "bundle_id": "io.example.myvulpiapp",
    "android": { "min_sdk": 24, "target_sdk": 34, "abis": ["arm64-v8a"] },
    "ios": { "deployment_target": "15.0" }
  }
}`,
				},
			],
		},
		{
			id: 'ide-setup',
			headingEn: 'Instant Autocomplete in VS Code, Zed, JetBrains & Neovim',
			headingEs: 'Autocompletado inmediato en VS Code, Zed, JetBrains y Neovim',
			blocks: [
				{
					type: 'p',
					en: 'Adding the `"$schema"` key gives instant hover docs and validation in VS Code, Zed, JetBrains IDEs, and Neovim (`jsonls`). For air-gapped environments, export the embedded schemas locally:',
					es: 'Añadir la clave `"$schema"` activa documentación al pasar el cursor y validación en VS Code, Zed, JetBrains y Neovim (`jsonls`). En entornos sin conexión, exporta los esquemas embebidos localmente:',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Offline schema export & validation',
					code: `vulpi schema --out ./.vulpi/schemas
vulpi check . --json`,
				},
			],
		},
	],
};

export const JS_SDK_DOC: DocPageSpec = {
	slug: 'js-sdk',
	groupId: 'security',
	eyebrowEn: 'JavaScript & TypeScript SDK',
	eyebrowEs: 'SDK JavaScript y TypeScript',
	titleEn: 'JavaScript & TypeScript SDK (@vulpi-apps/*)',
	titleEs: 'SDK JavaScript y TypeScript (@vulpi-apps/*)',
	shortTitleEn: 'JS / TS SDK',
	shortTitleEs: 'SDK JS / TS',
	descriptionEn:
		'Complete overview of @vulpi-apps/api, @vulpi-apps/cli, @vulpi-apps/window, @vulpi-apps/vite-plugin, @vulpi-apps/test, @vulpi-apps/automation, and all @vulpi-apps/plugin-* packages.',
	descriptionEs:
		'Resumen completo de @vulpi-apps/api, @vulpi-apps/cli, @vulpi-apps/window, @vulpi-apps/vite-plugin, @vulpi-apps/test, @vulpi-apps/automation y todos los paquetes @vulpi-apps/plugin-*.',
	keywords:
		'js typescript sdk @vulpi-apps/api @vulpi-apps/cli @vulpi-apps/window @vulpi-apps/vite-plugin @vulpi-apps/test @vulpi-apps/automation @vulpi-apps/plugin-fs @vulpi-apps/plugin-http vite hmr mock bridge',
	sections: [
		{
			id: 'core-packages',
			headingEn: 'Core & Tooling Packages',
			headingEs: 'Paquetes principales y herramientas',
			blocks: [
				{
					type: 'p',
					en: `All packages in \`vulpi-apps/js\` are version-aligned with the core V runtime (${SITE_CONFIG.npmVersion}) and published to npm via OIDC Trusted Publishing with SLSA provenance and zero \`postinstall\` scripts.`,
					es: `Todos los paquetes en \`vulpi-apps/js\` están alineados con la versión del runtime V (${SITE_CONFIG.npmVersion}) y se publican en npm mediante OIDC Trusted Publishing con procedencia SLSA y cero scripts \`postinstall\`.`,
				},
				{
					type: 'table',
					captionEn: 'Core @vulpi-apps/* npm packages',
					captionEs: 'Paquetes npm principales @vulpi-apps/*',
					headersEn: ['Package', 'Role'],
					headersEs: ['Paquete', 'Rol'],
					rows: [
						{ cells: [{ en: '@vulpi-apps/api', code: true }, { en: 'Canonical TypeScript runtime SDK: invoke, invokeBinary, listen, emit, createStreamChannel, app, getCurrentWindow.', es: 'SDK TypeScript canónico: invoke, invokeBinary, listen, emit, createStreamChannel, app, getCurrentWindow.' }] },
						{ cells: [{ en: '@vulpi-apps/cli', code: true }, { en: 'Zero-postinstall launcher for the native vulpi CLI via platform optionalDependencies (linux/darwin/win32, glibc + musl).', es: 'Lanzador sin postinstall del CLI nativo vulpi mediante optionalDependencies por plataforma (linux/darwin/win32, glibc y musl).' }] },
						{ cells: [{ en: '@vulpi-apps/window', code: true }, { en: 'Typed native window, monitor, fullscreen, position, and devtools IPC bindings.', es: 'Enlaces IPC tipados para ventanas, monitores, pantalla completa, posición y devtools.' }] },
						{ cells: [{ en: '@vulpi-apps/vite-plugin', code: true }, { en: 'Coordinates vulpi dev .vulpi/dev-url HMR, build asset manifests, and TS binding codegen.', es: 'Coordina .vulpi/dev-url HMR en vulpi dev, manifiestos de compilación y generación de tipos TS.' }] },
						{ cells: [{ en: '@vulpi-apps/test', code: true }, { en: 'Mock bridge, IPC fixture harness, and capability/origin assertion helpers for frontend unit tests.', es: 'Puente simulado, fixtures IPC y aserciones de capacidades/origen para pruebas unitarias del frontend.' }] },
						{ cells: [{ en: '@vulpi-apps/automation', code: true }, { en: 'Headless and display E2E driver over the Vulpi bridge and W3C WebDriver (WebKitWebDriver).', es: 'Driver E2E sin pantalla y con GUI sobre el puente Vulpi y W3C WebDriver (WebKitWebDriver).' }] },
						{ cells: [{ en: '@vulpi-apps/plugin-sdk', code: true }, { en: 'Plugin author interfaces, manifest validation, and helper contracts for custom TS plugins.', es: 'Interfaces para autores de plugins, validación de manifiestos y contratos auxiliares.' }] },
					],
				},
			],
		},
		{
			id: 'vite-integration',
			headingEn: 'Vite Integration (@vulpi-apps/vite-plugin)',
			headingEs: 'Integración con Vite (@vulpi-apps/vite-plugin)',
			blocks: [
				{
					type: 'code',
					lang: 'typescript',
					filename: 'vite.config.ts',
					code: `import { defineConfig } from 'vite';
import { vulpiPlugin } from '@vulpi-apps/vite-plugin';

export default defineConfig({
  plugins: [vulpiPlugin()],
  build: {
    outDir: 'dist',
  },
});`,
				},
			],
		},
		{
			id: 'plugin-clients',
			headingEn: 'Official Plugin Clients (@vulpi-apps/plugin-*)',
			headingEs: 'Clientes oficiales de plugins (@vulpi-apps/plugin-*)',
			blocks: [
				{
					type: 'p',
					en: 'Install only the plugin clients your frontend uses: `@vulpi-apps/plugin-fs`, `plugin-storage`, `plugin-http`, `plugin-log`, `plugin-os`, `plugin-i18n`, `plugin-opener`, `plugin-idle`, `plugin-dialog`, `plugin-menu`, `plugin-notification`, `plugin-sidecar`, `plugin-localhost`, `plugin-oauth`, `plugin-power`, `plugin-connectivity`, and `plugin-printing`.',
					es: 'Instala solo los clientes de plugins que tu frontend necesita: `@vulpi-apps/plugin-fs`, `plugin-storage`, `plugin-http`, `plugin-log`, `plugin-os`, `plugin-i18n`, `plugin-opener`, `plugin-idle`, `plugin-dialog`, `plugin-menu`, `plugin-notification`, `plugin-sidecar`, `plugin-localhost`, `plugin-oauth`, `plugin-power`, `plugin-connectivity` y `plugin-printing`.',
				},
				{
					type: 'code',
					lang: 'typescript',
					filename: 'Frontend unit testing with @vulpi-apps/test',
					code: `import { installMockBridge } from '@vulpi-apps/test';
import { invoke } from '@vulpi-apps/api';

const bridge = installMockBridge({
  handlers: {
    'os.info': () => ({ platform: 'linux', arch: 'x86_64' }),
  },
});

const info = await invoke('os.info');
bridge.assertInvoked('os.info');
bridge.restore();`,
				},
			],
		},
	],
};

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
					en: 'OS WebViews and ahead-of-time V compilation keep binaries small without stripping security checks. Every control below runs in both debug and `-prod` builds and is verified per PR and push to `main` via `bin/test` and GitHub Actions.',
					es: 'El uso de WebViews del SO y compilación anticipada en V mantiene los binarios compactos sin desactivar controles de seguridad. Cada control siguiente se ejecuta en compilaciones de desarrollo y `-prod`, y se verifica en cada PR y push a `main` mediante `bin/test` y GitHub Actions.',
				},
				{
					type: 'story',
					scene: 'security',
					variant: 'wide',
				},
				{
					type: 'table',
					captionEn: 'Runtime & framework security controls (docs/SECURITY_POSTURE.md)',
					captionEs: 'Controles de seguridad del runtime (docs/SECURITY_POSTURE.md)',
					headersEn: ['Control Area', 'Enforcement Model', 'CI Test Coverage'],
					headersEs: ['Área de control', 'Modelo de aplicación', 'Cobertura en CI'],
					rows: [
						{
							cells: [
								{ en: 'Deny-by-default capabilities', es: 'Capacidades denegadas por defecto' },
								{
									en: 'Per-window, per-command, per-origin checks in vulpi.capabilities.json; deny overrides allow; TTL expiry; GrantRegistry.',
									es: 'Validación por ventana, comando y origen en vulpi.capabilities.json; deny prevalece sobre allow; expiración TTL; GrantRegistry.',
								},
								{ en: 'capabilities_test.v, grants_test.v, capabilities_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Sealed bridge & frame-token verification', es: 'Puente sellado y verificación de token' },
								{
									en: 'CSPRNG per-webview token; primitive-only serialization (blocks Object.prototype.toJSON); rejects opaque iframes; Linux unproven frames checked via is_main_frame_main_resource.',
									es: 'Token CSPRNG por WebView; serialización primitiva (bloquea Object.prototype.toJSON); rechaza iframes opacos; marcos Linux no probados validados con is_main_frame_main_resource.',
								},
								{ en: 'bridge_test.v, ipc_fuzz_test.v, isolation_adversarial_test.v, subframe_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Default CSP & release DevTools strip', es: 'CSP por defecto y eliminación de DevTools' },
								{
									en: "default_csp_header enforces script-src 'self' vulpi:; Config.trusted_origins sets top-frame CSP and child-frame blocks; -prod / -DVULPI_RELEASE=1 strips DevTools.",
									es: "default_csp_header aplica script-src 'self' vulpi:; Config.trusted_origins fija CSP y bloquea subframes; -prod / -DVULPI_RELEASE=1 elimina DevTools.",
								},
								{ en: 'webview_test.v, protocol_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'WebKit sandbox, permissions & engine floor', es: 'Sandbox WebKit, permisos y versión mínima' },
								{
									en: 'webview.sandbox_status() + Config.require_sandbox fail closed; webview.permission.<kind> defaults to deny; Config.min_engine_version + engine_policy (warn/block_remote/refuse) enforce WebKitGTK 2.44.0, WebView2 120.0.0.0, macOS 12.0.0.',
									es: 'webview.sandbox_status() + Config.require_sandbox fallan cerrados; webview.permission.<kind> deniega por defecto; Config.min_engine_version + engine_policy exigen WebKitGTK 2.44.0, WebView2 120.0.0.0, macOS 12.0.0.',
								},
								{ en: 'sandbox_test.v, permissions_test.v, engine_version_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Scoped filesystem & symlink containment', es: 'Filesystem acotado y contención de symlinks' },
								{
									en: 'ScopedFs rejects empty roots, .. traversal, and symlink escapes via canonical resolution and O_NOFOLLOW / openat checks.',
									es: 'ScopedFs rechaza raíces vacías, traversal .. y escapes por symlinks con resolución canónica y O_NOFOLLOW / openat.',
								},
								{ en: 'plugins/fs/fs_test.v, fs_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'OS-level sidecar confinement', es: 'Confinamiento de sidecars por el SO' },
								{
									en: 'Fail-closed Landlock LSM + Seccomp-BPF + close_range + setrlimit (Linux); Seatbelt SBPL (macOS); CreateRestrictedToken + Win32 Job Objects (Windows).',
									es: 'Fail-closed con Landlock LSM + Seccomp-BPF + close_range + setrlimit (Linux); Seatbelt SBPL (macOS); CreateRestrictedToken + Job Objects (Windows).',
								},
								{ en: 'confinement_test.v, sidecar_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'HTTP SSRF & DNS-rebinding guards', es: 'Protección HTTP SSRF y DNS-rebinding' },
								{
									en: 'Empty allowlist denies all; HTTPS required outside localhost; rejects embedded creds and fragments; streaming caps; header redaction.',
									es: 'Lista vacía deniega todo; HTTPS fuera de localhost; rechaza credenciales y fragmentos; límites de streaming y redacción de cabeceras.',
								},
								{ en: 'plugins/http/http_test.v, http_fuzz_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'Ed25519 signed updater', es: 'Actualizador firmado con Ed25519' },
								{
									en: 'RFC 8032 Ed25519 v2 manifest binds version, sha256, channel, url, platform, arch, issued_at, expires_at; SemVer anti-downgrade, HTTPS URLs, atomic swap + rollback.',
									es: 'Manifiesto v2 RFC 8032 Ed25519 firma version, sha256, channel, url, platform, arch, issued_at, expires_at; anti-downgrade SemVer, HTTPS, intercambio atómico con rollback.',
								},
								{ en: 'updater/updater_test.v', code: true },
							],
						},
						{
							cells: [
								{ en: 'V 0.5.3 stdlib hardening (vulpi#313)', es: 'Endurecimiento stdlib V 0.5.3 (vulpi#313)' },
								{
									en: 'vlib/x/secret log redaction, crypto.subtle.secure_zero buffer wiping, vlib/x/oauth2 PKCE, szip.untrusted_limits() bounded zip/gzip/zlib bomb protection, vlib/simd HTTP header scanning, json2.decode_standard/encode_append IPC, and @[noalloc] parsers.',
									es: 'Redacción vlib/x/secret, borrado seguro crypto.subtle.secure_zero, PKCE con vlib/x/oauth2, protección contra bombas zip/gzip/zlib con szip.untrusted_limits(), escaneo HTTP vlib/simd, IPC json2.decode_standard/encode_append y parsers @[noalloc].',
								},
								{ en: 'vulpi#313 (V 0.5.3 d339825c96)', href: 'https://github.com/vulpi-apps/vulpi/pull/313', external: true, code: true },
							],
						},
						{
							cells: [
								{ en: 'Formal & property verification', es: 'Verificación formal y por propiedades' },
								{
									en: 'vlib/x/verify exhaustive finite model proofs covering 96/96 capability states and multi-window lifecycle liveness, paired with vlib/quick randomized property tests.',
									es: 'Pruebas exhaustivas de modelos finitos con vlib/x/verify sobre 96/96 estados de capacidades y vivacidad del ciclo de vida multiventana, junto con pruebas de propiedades vlib/quick.',
								},
								{ en: 'vlib/x/verify · vlib/quick (vulpi#313)', code: true },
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
					en: 'GitHub Actions continuously runs OpenSSF Scorecard, SLSA Build Provenance, Sigstore/Cosign keyless signing, CodeQL SAST, ClusterFuzzLite, 40-char SHA pinning, and immutable releases.',
					es: 'GitHub Actions ejecuta de forma continua OpenSSF Scorecard, SLSA Build Provenance, firma sin claves Sigstore/Cosign, CodeQL SAST, ClusterFuzzLite, SHAs de 40 caracteres y releases inmutables.',
				},
				{
					type: 'scorecard',
					eyebrowEn: `Live Supply-Chain Audit · ${SITE_CONFIG.latestTag}`,
					eyebrowEs: `Auditoría continua de cadena de suministro · ${SITE_CONFIG.latestTag}`,
					titleEn: 'Inspect Vulpi Live OpenSSF Scorecard Report',
					titleEs: 'Informe en vivo de OpenSSF Scorecard de Vulpi',
					summaryEn:
						'Every push to `main` and weekly cron uploads SARIF results to GitHub Code Scanning and refreshes the public OpenSSF Scorecard badge.',
					summaryEs:
						'Cada push a `main` y la tarea semanal suben resultados SARIF a GitHub Code Scanning y actualizan la insignia OpenSSF Scorecard.',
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
							leadEn: 'SLSA Provenance & Cosign Signing:',
							leadEs: 'Procedencia SLSA y firma Cosign:',
							textEn: `Release archives (\`vulpi-cli-${SITE_CONFIG.latestTag}-*\`) ship \`SHA256SUMS\`, CycloneDX 1.5 SBOMs (\`vulpi-${SITE_CONFIG.latestTag}-sbom.cdx.json\`), \`actions/attest-build-provenance\` attestations, and Cosign OIDC bundles bound to \`vulpi-apps/vulpi\`. \`@vulpi-apps/*\` npm packages publish via OIDC Trusted Publishing (\`--provenance\`) without \`postinstall\` scripts.`,
							textEs: `Los archivos release (\`vulpi-cli-${SITE_CONFIG.latestTag}-*\`) incluyen \`SHA256SUMS\`, SBOMs CycloneDX 1.5 (\`vulpi-${SITE_CONFIG.latestTag}-sbom.cdx.json\`), atestaciones \`actions/attest-build-provenance\` y firmas Cosign OIDC vinculadas a \`vulpi-apps/vulpi\`. Los paquetes npm \`@vulpi-apps/*\` usan OIDC Trusted Publishing (\`--provenance\`) sin \`postinstall\`.`,
						},
						{
							leadEn: 'Immutable Releases, Pinned SHAs & GITHUB_TOKEN:',
							leadEs: 'Releases inmutables, SHAs fijados y GITHUB_TOKEN:',
							textEn: 'Workflows default to `permissions: contents: read` with `persist-credentials: false`, granting write scopes only per job. Actions pin 40-char SHAs linted by Zizmor, and releases enforce `--verify-tag` with Immutable Releases.',
							textEs: 'Los workflows arrancan con `permissions: contents: read` y `persist-credentials: false`, otorgando permisos de escritura solo por job. Cada Action fija un SHA de 40 caracteres auditado por Zizmor y los releases exigen `--verify-tag`.',
						},
						{
							leadEn: 'CodeQL SAST & ClusterFuzzLite:',
							leadEs: 'CodeQL SAST y ClusterFuzzLite:',
							textEn: 'CodeQL scans C/C++ FFI shims, JS/TS (`vulpi-apps/js`), and workflows alongside ClusterFuzzLite and in-repo fuzz suites (`capabilities_fuzz_test.v`, `ipc_fuzz_test.v`, `fs_fuzz_test.v`, `http_fuzz_test.v`).',
							textEs: 'CodeQL analiza shims C/C++, JS/TS (`vulpi-apps/js`) y workflows junto a ClusterFuzzLite y las suites fuzz del repo (`capabilities_fuzz_test.v`, `ipc_fuzz_test.v`, `fs_fuzz_test.v`, `http_fuzz_test.v`).',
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
					en: 'An internal adversarial review audited the bridge, custom protocols, opener, directory grants, and npm CLI launcher, adding CI regression tests for each finding:',
					es: 'Una revisión adversarial interna auditó el puente IPC, protocolos personalizados, opener, permisos de directorio y lanzador npm CLI, añadiendo pruebas de regresión en CI para cada hallazgo:',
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
					en: 'Resolved in ' + SITE_CONFIG.latestTag + ': `vulpi#135` (`#148`), `vulpi#136` (`#147`), `vulpi#137` (`#154`), `vulpi#138` (`#149`), `vulpi#139` (`#153`), `vulpi#140` (`#152`), and `vulpi#141` (`#151`).',
					es: 'Resueltas en ' + SITE_CONFIG.latestTag + ': `vulpi#135` (`#148`), `vulpi#136` (`#147`), `vulpi#137` (`#154`), `vulpi#138` (`#149`), `vulpi#139` (`#153`), `vulpi#140` (`#152`) y `vulpi#141` (`#151`).',
				},
				{
					type: 'callout',
					tone: 'v',
					titleEn: 'External audit',
					titleEs: 'Auditoría externa',
					bodyEn: 'No third-party security audit has been performed yet.',
					bodyEs: 'Todavía no se ha realizado ninguna auditoría de seguridad de terceros.',
					linkHref: 'https://github.com/vulpi-apps/vulpi/issues/142',
					linkLabelEn: 'Track vulpi#142 →',
					linkLabelEs: 'Seguir vulpi#142 →',
					external: true,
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
					bodyEn: 'Vulpi has NOT yet undergone a paid third-party security firm audit. Assurance relies on open-source inspection, unit/adversarial/fuzz CI suites, CodeQL, OpenSSF Scorecard, Zizmor, and SLSA OIDC provenance. Signing key custody stays with each app, and OS WebView CVE patching follows the host OS update channel (bounded by Config.min_engine_version and engine_policy).',
					bodyEs: 'Vulpi TODAVÍA NO ha pasado por una auditoría pagada de una firma externa de seguridad. La garantía actual se apoya en inspección abierta, suites unitarias/adversariales/fuzz en CI, CodeQL, OpenSSF Scorecard, Zizmor y procedencia SLSA OIDC. Cada app custodia sus claves de firma y los parches de CVE del motor WebView dependen del SO (acotados con Config.min_engine_version y engine_policy).',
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
					en: 'Install only the plugin clients your frontend uses: `@vulpi-apps/plugin-fs`, `plugin-storage`, `plugin-http`, `plugin-log`, `plugin-os`, `plugin-i18n`, `plugin-opener`, `plugin-idle`, `plugin-dialog`, `plugin-menu`, `plugin-notification`, `plugin-sidecar`, `plugin-localhost`, `plugin-oauth`, `plugin-power`, `plugin-connectivity`, `plugin-printing`, and `plugin-terminal` (`libwitty-vt`).',
					es: 'Instala solo los clientes de plugins que tu frontend necesita: `@vulpi-apps/plugin-fs`, `plugin-storage`, `plugin-http`, `plugin-log`, `plugin-os`, `plugin-i18n`, `plugin-opener`, `plugin-idle`, `plugin-dialog`, `plugin-menu`, `plugin-notification`, `plugin-sidecar`, `plugin-localhost`, `plugin-oauth`, `plugin-power`, `plugin-connectivity`, `plugin-printing` y `plugin-terminal` (`libwitty-vt`).',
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

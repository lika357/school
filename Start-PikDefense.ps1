$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
$settings = @{
    NODE_ENV = $env:NODE_ENV
    PORT = $env:PORT
    NODE_EXTRA_CA_CERTS = $env:NODE_EXTRA_CA_CERTS
}
try {
    $env:NODE_ENV = 'development'
    $env:PORT = '4184'
    $certificate = 'D:\MIRROR-CERTS\russian_trusted_root_ca_pem.crt'
    if (-not $env:NODE_EXTRA_CA_CERTS -and (Test-Path -LiteralPath $certificate)) {
        $env:NODE_EXTRA_CA_CERTS = $certificate
    }
    node --env-file-if-exists=.env server.mjs
} finally {
    foreach ($setting in $settings.GetEnumerator()) {
        [Environment]::SetEnvironmentVariable($setting.Key, $setting.Value, 'Process')
    }
    Pop-Location
}

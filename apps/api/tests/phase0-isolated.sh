#!/bin/sh
set -eu
suite=${1:?Usage: phase0-isolated.sh <allowlisted-suite.mjs>}
command -v unshare >/dev/null || { echo 'unshare is required' >&2; exit 69; }
command -v ip >/dev/null || { echo 'iproute2 is required to enable isolated loopback' >&2; exit 69; }
# A user+network namespace with loopback only; no external interface or default route.
exec unshare -Urn sh -eu -c 'ip link set lo up; unset HTTP_PROXY HTTPS_PROXY ALL_PROXY FTP_PROXY http_proxy https_proxy all_proxy ftp_proxy; export NO_PROXY=localhost,127.0.0.1,::1 no_proxy=localhost,127.0.0.1,::1; exec node tests/phase0-pglite-runner.mjs "$1"' phase0-isolated "$suite"

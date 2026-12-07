#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

assets_link="content/docs/assets"
public_assets="public/assets"

mkdir -p "$public_assets"

# Migrate any leftover real content/docs/assets directory into public/assets.
if [[ -d "$assets_link" && ! -L "$assets_link" ]]; then
	find "$assets_link" -type f -exec mv {} "$public_assets"/ \;
fi

rm -rf "$assets_link" content/docs/files
ln -sfn ../../public/assets "$assets_link"

echo "Linked $assets_link -> ../../public/assets"

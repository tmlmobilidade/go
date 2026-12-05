#!/bin/bash

## Detect directories with the following structure:
## modules/{MODULE}/apps/frontend/ or modules/{MODULE}/apps/frontend-navegante-app/

find modules -type d -path "*/apps/frontend" -o -path "*/apps/frontend-navegante-app" -o -path "*/apps/frontend-docs" | while read -r dir; do

	public_dir="$dir/public"
	echo "Setting up symlink at $public_dir"

	# Remove existing directory or symlink
	rm -rf "$public_dir"

	mkdir -p "$public_dir"

	# Create public as a symlink pointing to root-level assets
	ln -s "$(pwd)/assets" "$public_dir/assets"

done

## Detect directories with the following structure:
## modules/{MODULE}/apps/frontend/ or modules/{MODULE}/apps/frontend-navegante-app/

find modules -type d -path "*/apps/frontend-docs" | while read -r dir; do

	public_dir="$dir/public"
	files_dir="$dir/content/files"
	echo "Setting up symlink at $public_dir/files -> $files_dir"

	# Studio uploads land in content/docs/assets; keep that as an alias of content/files.
	mkdir -p "$dir/content/docs"
	rm -rf "$dir/content/docs/assets"
	ln -sfn ../files "$dir/content/docs/assets"

	# Next serves /files/* from public/files (useImport resolves absolute MDX paths here).
	rm -rf "$public_dir/files"
	ln -sfn ../content/files "$public_dir/files"

done
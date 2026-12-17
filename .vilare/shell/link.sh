#!/bin/bash

set -e

mkdir -p ~/.local/bin
cp "$(dirname "$0")/../templates/bin/vilare" ~/.local/bin/vilare

echo "The vilare command is installed in ~/.local/bin."

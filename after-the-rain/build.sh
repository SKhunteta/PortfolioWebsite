#!/bin/sh
set -eu
cd "$(dirname "$0")"
${ZIG:-zig} cc -target wasm32-freestanding -std=c11 -O3 -mbulk-memory -mnontrapping-fptoint -msign-ext -ffast-math -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export-dynamic -Wl,--export=__heap_base -o ../public/after-the-rain/city.wasm raster.c

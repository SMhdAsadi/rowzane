#!/bin/bash
set -eu
study=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$study/../../.." && pwd)
lab=$(mktemp -d /tmp/rowzane-study.XXXXXXXX)
git -C "$root" archive 9b092c2 | tar -x -C "$lab"
cd "$lab"
git apply "$study/isolation.patch"
cp "$study/entry.js" index.js
case "${1:-lens}" in
  baseline) ;;
  lens)
    git apply "$study/lens.patch"
    cp "$study/LensView.kt" android/app/src/main/java/ir/rowzane/app/
    mkdir -p android/app/src/main/res/raw
    cp "$study/keep.xml" "$study/../prototypes/audio/santur.wav" android/app/src/main/res/raw/
    ;;
  *) echo 'Expected baseline or lens' >&2; exit 1 ;;
esac
echo "$lab"

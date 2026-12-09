#!/bin/bash
cd "$(dirname "$0")"
# 如果服务器没起就启动
if ! lsof -i:8223 > /dev/null 2>&1; then
  python3 -m http.server 8223 --directory frontend > /dev/null 2>&1 &
  sleep 1
fi
open "http://localhost:8223/index.html"

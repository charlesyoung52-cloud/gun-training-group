@echo off
title Gun Training Group - Local Preview Server (Port 8791)
echo Starting Gun Training Group local preview at http://localhost:8791 ...
start "" "http://localhost:8791/index.html"
python -m http.server 8791 --directory "%~dp0"

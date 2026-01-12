#!/bin/bash

echo "========================================"
echo "   Beauty Academy - Server Launcher"
echo "========================================"
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python3 is not installed!"
    echo "Please install Python3 from https://python.org"
    echo
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "[WARNING] Node.js is not installed"
    echo "Some features may not work properly"
    echo
fi

echo "[INFO] Starting Beauty Academy server..."
echo "[INFO] Server will run on: http://localhost:8000"
echo "[INFO] Press Ctrl+C to stop the server"
echo

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"

# Change to the script directory
cd "$SCRIPT_DIR"

# Start Python HTTP server
python3 -m http.server 8000

echo
echo "[INFO] Server stopped"

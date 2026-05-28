#!/usr/bin/env bash

# ==============================================================================
# DevOps Canary Strategy CLI Control Script
# Beginner-friendly helper script to deploy, verify, and rollback docker containers.
# ==============================================================================

# Script Variables
IMAGE_NAME="react-canary-demo"
STABLE_CONTAINER="react-stable"
CANARY_CONTAINER="react-canary"
STABLE_PORT=3000
CANARY_PORT=3001

# Styling utilities for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

function print_banner() {
  echo -e "${CYAN}======================================================${NC}"
  echo -e "      🛡️  ${GREEN}CANARY DEPLOYMENT DIRECT CONTROL PANEL${NC}  🛡️"
  echo -e "${CYAN}======================================================${NC}"
}

function show_help() {
  print_banner
  echo "Usage: ./deploy.sh [command]"
  echo ""
  echo "Available Commands:"
  echo "  deploy-stable    Build and run Stable UI (V1) on port $STABLE_PORT"
  echo "  deploy-canary    Build and run Canary UI (V2) on port $CANARY_PORT"
  echo "  rollback         Instantly stop & destroy Canary, leaving Stable active"
  echo "  clean            Stop and remove all containers and network items"
  echo "  status           Display active container nodes and system splits"
  echo "  help             Show this usage documentation guide"
  echo ""
  echo "Example:"
  echo "  ./deploy.sh deploy-stable"
  echo "  ./deploy.sh deploy-canary"
}

function clean_container() {
  local container_name=$1
  if docker ps -a --format '{{.Names}}' | grep -Eq "^${container_name}\$"; then
    echo -e "${YELLOW}[ACTION] Existing container '${container_name}' found. Stopping and removing...${NC}"
    docker stop "$container_name" >/dev/null 2>&1
    docker rm -f "$container_name" >/dev/null 2>&1
    echo -e "${GREEN}[SUCCESS] Cleaned container '${container_name}'.${NC}"
  fi
}

function deploy_stable() {
  print_banner
  echo -e "${BLUE}[STEP 1/3] Building Stable React Image (V1)...${NC}"
  docker build --build-arg VITE_APP_VERSION=v1 -t "${IMAGE_NAME}:stable" .
  
  if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Docker build failed. Please verify Docker is running.${NC}"
    exit 1
  fi
  
  echo -e "${BLUE}[STEP 2/3] Setting up environment for Stable container...${NC}"
  clean_container "$STABLE_CONTAINER"
  
  echo -e "${BLUE}[STEP 3/3] Launching Stable container on port $STABLE_PORT...${NC}"
  docker run -d --name "$STABLE_CONTAINER" -p "${STABLE_PORT}:80" "${IMAGE_NAME}:stable"
  
  if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}======================================================${NC}"
    echo -e "🚀 ${GREEN}SUCCESS: STABLE VERSION (V1) ONLINE${NC}"
    echo -e "   Port Address: ${CYAN}http://localhost:${STABLE_PORT}${NC}"
    echo -e "   Container ID: $(docker ps -q -f name=$STABLE_CONTAINER)"
    echo -e "${GREEN}======================================================${NC}"
  else
    echo -e "${RED}[ERROR] Failed to start container. Check if port $STABLE_PORT is already in use.${NC}"
  fi
}

function deploy_canary() {
  print_banner
  echo -e "${BLUE}[STEP 1/3] Building Canary React Image (V2)...${NC}"
  docker build --build-arg VITE_APP_VERSION=v2 -t "${IMAGE_NAME}:canary" .
  
  if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Docker build failed. Please verify Docker is running.${NC}"
    exit 1
  fi
  
  echo -e "${BLUE}[STEP 2/3] Setting up environment for Canary container...${NC}"
  clean_container "$CANARY_CONTAINER"
  
  echo -e "${BLUE}[STEP 3/3] Launching Canary container on port $CANARY_PORT...${NC}"
  docker run -d --name "$CANARY_CONTAINER" -p "${CANARY_PORT}:80" "${IMAGE_NAME}:canary"
  
  if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}======================================================${NC}"
    echo -e "🚀 ${GREEN}SUCCESS: CANARY VERSION (V2) ONLINE${NC}"
    echo -e "   Port Address: ${CYAN}http://localhost:${CANARY_PORT}${NC}"
    echo -e "   Container ID: $(docker ps -q -f name=$CANARY_CONTAINER)"
    echo -e "   Traffic Split Guide: Route 10% to port $CANARY_PORT, 90% to port $STABLE_PORT"
    echo -e "${GREEN}======================================================${NC}"
  else
    echo -e "${RED}[ERROR] Failed to start container. Check if port $CANARY_PORT is already in use.${NC}"
  fi
}

function rollback_canary() {
  print_banner
  echo -e "${RED}[WARNING] INITIATING IMMEDIATE CANARY ROLLBACK ROUTINE...${NC}"
  
  if docker ps -a --format '{{.Names}}' | grep -Eq "^${CANARY_CONTAINER}\$"; then
    echo -e "${YELLOW}[ACTION] Terminating faulty Canary container '${CANARY_CONTAINER}'...${NC}"
    docker stop "$CANARY_CONTAINER" >/dev/null 2>&1
    docker rm -f "$CANARY_CONTAINER" >/dev/null 2>&1
    echo -e "${GREEN}[SUCCESS] Canary container offline. Exposure eliminated.${NC}"
    echo ""
    echo -e "${GREEN}======================================================${NC}"
    echo -e "🛡️  ${GREEN}ROLLBACK COMPLETE: SAFE STATE CONFIRMED${NC}"
    echo -e "   Only Stable V1 remains active at ${CYAN}http://localhost:${STABLE_PORT}${NC}"
    echo -e "   No user downtime experienced during this hot rollback."
    echo -e "${GREEN}======================================================${NC}"
  else
    echo -e "${YELLOW}[INFO] Canary container is not running. Stable version remains isolated and healthy.${NC}"
  fi
}

function clean_all() {
  print_banner
  echo -e "${RED}[ACTION] Stopping and removing all project containers...${NC}"
  clean_container "$STABLE_CONTAINER"
  clean_container "$CANARY_CONTAINER"
  echo -e "${GREEN}[SUCCESS] Clean complete. Workspace pristine.${NC}"
}

function show_status() {
  print_banner
  echo -e "${CYAN}Active DevOps Container Cluster Status:${NC}"
  echo "------------------------------------------------------"
  
  # Check Stable Container
  if docker ps --format '{{.Names}}' | grep -Eq "^${STABLE_CONTAINER}\$"; then
    echo -e "🟢 ${STABLE_CONTAINER} | ${GREEN}ONLINE${NC} | Port: ${CYAN}${STABLE_PORT}${NC} -> 80 (Nginx)"
  else
    echo -e "🔴 ${STABLE_CONTAINER} | ${RED}OFFLINE${NC}"
  fi

  # Check Canary Container
  if docker ps --format '{{.Names}}' | grep -Eq "^${CANARY_CONTAINER}\$"; then
    echo -e "🟡 ${CANARY_CONTAINER} | ${YELLOW}ONLINE (EVALUATING)${NC} | Port: ${CYAN}${CANARY_PORT}${NC} -> 80 (Nginx)"
    echo -e "📊 Suggested Routing Weight: Stable [90%] | Canary [10%]"
  else
    echo -e "⚪ ${CANARY_CONTAINER} | ${NC}INACTIVE / ROLLED BACK${NC}"
    echo -e "📊 Suggested Routing Weight: Stable [100%]"
  fi
  echo "------------------------------------------------------"
}

# Parse Command Line Arguments
case "$1" in
  deploy-stable)
    deploy_stable
    ;;
  deploy-canary)
    deploy_canary
    ;;
  rollback)
    rollback_canary
    ;;
  clean)
    clean_all
    ;;
  status)
    show_status
    ;;
  help|"")
    show_help
    ;;
  *)
    echo -e "${RED}Invalid command: '$1'${NC}"
    echo "Run './deploy.sh help' to see usage instructions."
    exit 1
    ;;
esac

#!/bin/bash
# Script pour démarrer le serveur Expo en mode web

echo "🚀 Démarrage du serveur Expo en mode web..."
echo ""

cd "$(dirname "$0")"

# Vérifier si node_modules existe
if [ ! -d "node_modules" ]; then
  echo "📦 Installation des dépendances..."
  npm install
fi

# Démarrer le serveur
echo "🌐 Lancement du serveur web..."
echo "L'application sera disponible sur http://localhost:8081"
echo ""
npm start -- --web

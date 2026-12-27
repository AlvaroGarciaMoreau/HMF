#!/usr/bin/env bash
set -euo pipefail

# Firebase CLI v16 requiere Java >= 25 para los emuladores de Firestore.
if [[ -x /usr/lib/jvm/java-25-openjdk-amd64/bin/java ]]; then
  export JAVA_HOME=/usr/lib/jvm/java-25-openjdk-amd64
  export PATH="${JAVA_HOME}/bin:${PATH}"
elif [[ -x /usr/lib/jvm/default-java/bin/java ]]; then
  export JAVA_HOME=/usr/lib/jvm/default-java
  export PATH="${JAVA_HOME}/bin:${PATH}"
fi

exec npx -y firebase-tools@latest "$@"

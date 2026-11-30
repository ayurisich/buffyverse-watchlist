#!/usr/bin/env bash
# Create/refresh the workflow labels on the repo (idempotent).
set -euo pipefail
R="${1:-ayurisich/buffyverse-watchlist}"
mk() { gh label create "$1" --repo "$R" --color "$2" --description "$3" --force >/dev/null; echo "label: $1"; }
mk kind:feature 1d76db "New feature"
mk kind:bug d73a4a "Bug"
mk kind:chore cfd3d7 "Maintenance / tech debt"
mk phase:requirements fbca04 "Phase 1: requirements"
mk phase:design fbca04 "Phase 2: design"
mk phase:tasking fbca04 "Phase 3: tasking"
mk phase:development 0e8a16 "Phase 4: claimed by an implementation session"
mk phase:in-production 5319e7 "Phase 5: merged to main"
mk ready-for-dev 0e8a16 "Planning approved; available for pickup"
mk blocked b60205 "Needs a human decision; excluded from pickup"

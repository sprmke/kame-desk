#!/usr/bin/env bash
# Install UI/UX agent skills for KameDesk and wire Cursor/Claude/OpenCode symlinks.
# Vuexy DESIGN.md + design-review remain authoritative; these skills critique/polish
# under that constraint (see .agent/skills/design-polish/SKILL.md).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

AGENTS_SKILLS=".agents/skills"
LIBRARY="${HOME}/.agents/skill-library"

info() { printf '→ %s\n' "$*"; }
ok() { printf '✓ %s\n' "$*"; }
warn() { printf '⚠ %s\n' "$*" >&2; }

link_skill() {
  local name="$1"
  local side="$2"
  local link=".${side}/skills/${name}"
  local target="../../.agents/skills/${name}"
  mkdir -p ".${side}/skills"
  if [[ -L "$link" ]]; then
    if [[ "$(readlink "$link")" == "$target" ]]; then
      return 0
    fi
    rm "$link"
  elif [[ -e "$link" ]]; then
    echo "ERROR: $link exists and is not a symlink — remove manually"
    exit 1
  fi
  ln -s "$target" "$link"
  ok "Linked $link"
}

link_library_skill() {
  local name="$1"
  local src="${LIBRARY}/${name}"
  local dest="${AGENTS_SKILLS}/${name}"
  if [[ ! -f "${src}/SKILL.md" ]]; then
    warn "Library skill missing: ${src}"
    return 1
  fi
  mkdir -p "$AGENTS_SKILLS"
  if [[ -e "$dest" || -L "$dest" ]]; then
    rm -rf "$dest"
  fi
  ln -s "$src" "$dest"
  ok "Linked ${dest} -> ${src}"
}

mkdir -p "$AGENTS_SKILLS"

info "Impeccable (pbakaus/impeccable)"
if [[ ! -f "${AGENTS_SKILLS}/impeccable/SKILL.md" ]] || [[ ! -f "${AGENTS_SKILLS}/impeccable/scripts/impeccable" ]]; then
  npx --yes skills add pbakaus/impeccable@impeccable -p -y --agent cursor claude-code || {
    warn "skills add impeccable failed; trying copy from sibling if present"
    SIBLING=""
    for cand in \
      "${HOME}/orca/workspaces/kame-homes/houndshark/.agents/skills/impeccable" \
      "${HOME}/orca/workspaces/kame-homes/lungfish-help-support/.agents/skills/impeccable"; do
      if [[ -f "${cand}/SKILL.md" && -f "${cand}/scripts/impeccable" ]]; then
        SIBLING="$cand"
        break
      fi
    done
    if [[ -n "$SIBLING" ]]; then
      rm -rf "${AGENTS_SKILLS}/impeccable"
      cp -R "$SIBLING" "${AGENTS_SKILLS}/impeccable"
      ok "Copied impeccable from ${SIBLING}"
    else
      echo "ERROR: could not install impeccable"
      exit 1
    fi
  }
fi

info "Library design skills"
for name in ui-ux-pro-max frontend-design web-design-guidelines hallmark design-system; do
  link_library_skill "$name" || true
done

info "Agent symlinks (cursor + claude)"
for skill_dir in "${AGENTS_SKILLS}"/*/; do
  [[ -d "$skill_dir" ]] || continue
  name="$(basename "$skill_dir")"
  [[ -f "${skill_dir}SKILL.md" ]] || continue
  link_skill "$name" cursor
  link_skill "$name" claude
done

# Also keep canonical .agent/skills (project skills) linked
if [[ -d .agent/skills ]]; then
  for skill_dir in .agent/skills/*/; do
    [[ -d "$skill_dir" ]] || continue
    name="$(basename "$skill_dir")"
    [[ -f "${skill_dir}SKILL.md" ]] || continue
    for side in cursor claude; do
      link=".${side}/skills/${name}"
      target="../../.agent/skills/${name}"
      mkdir -p ".${side}/skills"
      if [[ -L "$link" ]]; then
        [[ "$(readlink "$link")" == "$target" ]] && continue
        rm "$link"
      elif [[ -e "$link" ]]; then
        continue
      fi
      ln -s "$target" "$link"
      ok "Linked $link -> project skill"
    done
  done
fi

ok "Design skills ready under ${AGENTS_SKILLS}"
printf '\nUse with Vuexy constraint:\n  .agent/skills/design-polish/SKILL.md\n  .agent/skills/design-review/SKILL.md\n  DESIGN.md\n'

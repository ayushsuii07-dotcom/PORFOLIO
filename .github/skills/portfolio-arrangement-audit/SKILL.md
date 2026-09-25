---
name: portfolio-arrangement-audit
description: "Use when checking whether a portfolio project is arranged correctly, validating the folder layout, entry points, README consistency, and launch structure before previewing or deploying the site."
---

# Portfolio Arrangement Audit

## Goal

Confirm that the project structure, file placement, and runtime setup are internally consistent and ready to open, serve, or deploy without confusion.

## Workflow

1. Identify the expected project root and the intended app structure.
2. Compare the actual folder layout to the stated README or project description.
3. Check whether the HTML, CSS, JS, backend, and dependency files are located where the project expects them.
4. Validate that entry points such as `index.html`, `app.py`, and static assets actually exist and are referenced correctly.
5. Review the README for stale paths, renamed folders, or instructions that no longer match the repo.
6. Check if the runtime commands still work from the repo root and subfolders.
7. Report any mismatches, duplicates, missing files, or broken assumptions.
8. Suggest the minimal fix or cleanup needed to make the project coherent.

## Decision Points

- If the README describes a different folder structure than the repo contains, flag it as a layout mismatch.
- If an HTML file references CSS/JS files from a location that does not exist, treat it as a broken path issue.
- If the app expects a Flask or backend folder but code sits at the root, note the inconsistency and its impact on run instructions.
- If there are duplicate dependency files or outdated project instructions, mark them as maintenance issues.
- If everything lines up and the launch steps are accurate, label the project as properly arranged.

## Quality Checks

The audit is complete only when all of the following are true:

- The folder structure matches the actual use of the project.
- Entry points and asset references are present and valid.
- README instructions reflect the live repo layout.
- Dependencies and run commands are not stale or misleading.
- There are no obvious missing, duplicated, or misplaced files.
- The project can be understood quickly by a new contributor.

## Expected Output

Return a concise audit with:

- project state: arranged or needs fixes
- key structure findings
- missing or mismatched items
- recommended clean-up or correction steps

## Example prompt

"Audit this portfolio repo and tell me whether the file arrangement is coherent, then flag any README or folder mismatches."

# CPR-014 — Formal closure (EN)

Date: 2026-02-20  
Location: Lima, Peru  

## Identification
- Artifact: CPR-014
- Operative condition: Saturation detection via failed recovery cycles
- Terminal state: CLAMPED
- Status: FROZEN

Frozen means: no new traces can be produced by execution.  
Any execution that produces new traces constitutes a different run and is not CPR-014.

## Intended condition
The regulator must permanently stop intervening if repeated recovery cycles fail to produce structural improvement.

Recovery alone is insufficient. Improvement must be measurable.

## Observed evidence
- Multiple full cycles were observed:
  ACTIVE → WITHDRAWN → RECOVERED → ACTIVE
- Recovery baselines showed diminishing relative improvement.
- failedCycles incremented coherently across cycles.
- CLAMPED was reached exactly when failedCycles ≥ max_failed_cycles.

Evidence: see logs in `CPR-014/logs/`.

## What is NOT proven (explicit negatives)
- No claim of optimal thresholds.
- No claim of generalization across environments.
- No proof the attractor is globally minimal.
- No claim the system should ever unclamp.
- No claim of learning or adaptation beyond detection.

## Failures / limits
- Limit: baseline improvement depends on averaging window.
- Limit: pressure is a proxy, not full system load.
- Limit: clamp policy is absolute under current rules.

## Freeze decision
CPR-014 is frozen as an operational fossil because:
- Saturation was empirically detected.
- Terminal state was reached without oscillation or collapse.
- The artifact testifies the limit without interpretation.

## CPR invariants (operative layer)
1) Saturation must be detected, not assumed.
2) Terminal states are explicit.
3) No optimization after clamp.
4) Failure is preserved as evidence.
5) Editing breaks fossil status.

## Final state
CPR-014 is sealed.  
Any post-clamp policy belongs to CPR-015+.
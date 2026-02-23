# CPR-014 — Cierre formal (ES)

Fecha: 20-02-2026  
Lugar: Lima, Perú  

## Identificación
- Artefacto: CPR-014
- Condición operativa: detección de saturación por ciclos fallidos
- Estado terminal: CLAMPED
- Estado: FROZEN

Congelado significa: no pueden generarse nuevas trazas por ejecución.  
Cualquier ejecución que genere trazas nuevas no es CPR-014.

## Condición prevista
El regulador debe dejar de intervenir definitivamente si ciclos repetidos de recuperación no producen mejora estructural.

Recuperar no es suficiente. La mejora debe ser verificable.

## Evidencia observada
- Se observaron múltiples ciclos completos:
  ACTIVE → WITHDRAWN → RECOVERED → ACTIVE
- Las recuperaciones mostraron mejoras relativas decrecientes.
- failedCycles incrementó de forma coherente.
- CLAMPED se alcanzó exactamente cuando failedCycles ≥ max_failed_cycles.

Evidencia: ver logs en `CPR-014/logs/`.

## Lo que NO se demuestra (negativos explícitos)
- No hay afirmación de umbrales óptimos.
- No hay generalización entre entornos.
- No se prueba que el attractor sea mínimo global.
- No se afirma que el sistema deba desellarse.
- No hay aprendizaje ni adaptación posterior.

## Fallos / límites
- Límite: la mejora depende del promedio usado.
- Límite: la presión es un proxy, no carga total.
- Límite: el clamp es absoluto bajo estas reglas.

## Decisión de congelado
CPR-014 se congela como fósil operativo porque:
- La saturación fue detectada empíricamente.
- El estado terminal se alcanzó sin colapso.
- El artefacto testimonia el límite sin narrativa.

## Invariantes CPR (capa operativa)
1) La saturación se detecta, no se asume.
2) Los estados terminales son explícitos.
3) No hay optimización tras el clamp.
4) El fallo se preserva como evidencia.
5) Editar rompe el estado fósil.

## Estado final
CPR-014 queda sellado.  
Cualquier política post-clamp pertenece a CPR-015+.
# AGENTS.md — Food Store (Punto de Entrada)

> Este archivo es un **índice de navegación**. Toda la especificación, arquitectura, convenciones y workflow SDD viven en [`CLAUDE.md`](CLAUDE.md).
> **No duplicar contenido aquí.** Si necesitás detalle, consultá la sección correspondiente de CLAUDE.md.

---

## Referencia Rápida → CLAUDE.md

| Necesitás... | Ir a |
|-------------|------|
| Entender el proyecto | CLAUDE.md §1 (Project Overview) |
| Conocer el stack técnico | CLAUDE.md §2 (Tech Stack) |
| Ejecutar comandos | CLAUDE.md §3 (Commands) |
| Entender la arquitectura backend/frontend | CLAUDE.md §4 (Architecture) |
| Conocer el modelo de datos | CLAUDE.md §5 (Database Domains) |
| Entender patrones de dominio (FSM, pagos, auth) | CLAUDE.md §6 (Key Domain Patterns) |
| Convenciones de API | CLAUDE.md §7 (API Conventions) |
| Variables de entorno | CLAUDE.md §8 (Environment Variables) |
| Convenciones de código | CLAUDE.md §9 (Coding Conventions) |
| Skills que cargar antes de codificar | CLAUDE.md §10 (Skills Auto-load) |
| Criterios de entrega académica | CLAUDE.md §11 (Delivery Checklist) |
| **Mapa de dependencias (qué implementar y en qué orden)** | CLAUDE.md §12 (SDD — Mapa de Dependencias) |
| **Workflow OPSX (cómo trabajar)** | CLAUDE.md §13 (SDD Workflow) |
| **Reglas del agente (qué hacer y qué NO hacer)** | CLAUDE.md §14 (Reglas para el Agente) |

---

## Knowledge Base

Toda la especificación del proyecto vive en `/knowledge-base/` (12 archivos markdown).
El orden de lectura está en CLAUDE.md §1.

---

## Workflow SDD (Resumen)

```
/opsx:explore   → pensar antes de codificar
/opsx:propose   → crear change (proposal + design + tasks)
/opsx:apply     → implementar tareas del change
/opsx:archive   → sync specs + cerrar change
```

Detalle completo: CLAUDE.md §13.

---

## Regla de Oro

> **Spec primero, código después.**
> No se escribe código sin un change OPSX con proposal + tasks.
> El mapa de dependencias (CLAUDE.md §12) define el orden — respetarlo siempre.

# Kanban Task Management Workspace (Angular 21)

[![Angular](https://img.shields.io/badge/Angular_21-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://kanban-angular-project.vercel.app)

Interactive multi-board **Kanban Task Management Application** built with **Angular 21**, **Angular Signals**, **Reactive Forms**, and **Tailwind CSS**.

**Live Demo:** [https://kanban-angular-project.vercel.app](https://kanban-angular-project.vercel.app)

---

## Core Engineering Highlights

- **Multi-Board & Task CRUD Architecture:** Full lifecycle management (Create, Read, Update, Delete) for project boards, columns, tasks, and nested subtasks.
- **Native HTML5 Drag & Drop Engine:** Smooth card dragging across status columns and intra-column reordering without heavy third-party drag libraries.
- **Reactive State Persistence (`Signals`):** Fine-grained state updates powered by Angular Signals (`signal`, `computed`, `effect`) with automatic synchronization to browser `localStorage`.
- **Validated Reactive Forms:** Dynamic form arrays for multi-column board creation and multi-subtask task modals with real-time validation feedback.
- **Subtask Progress Telemetry:** Instant subtask completion toggling inside the task detail modal with live column/card progress counters.
- **Responsive Layout & Semantic Dark/Light Theme:** Collapsible desktop workspace sidebar, mobile slide-over drawer, and persistent dark/light theme toggle.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Angular 21 (Standalone Components), TypeScript |
| **State Management** | Angular Signals (`signal`, `computed`, `effect`) + `localStorage` sync |
| **Forms & Validation** | Angular Reactive Forms (`FormBuilder`, `FormArray`, custom validators) |
| **Interactions** | Native HTML5 Drag and Drop API |
| **Styling** | Tailwind CSS, Responsive Dark/Light Theme |
| **Deployment** | Vercel |

---

## Run Locally

```bash
npm install
npm start       # Starts local dev server at http://localhost:4200
npm run build   # Builds optimized production bundle
```

# 🚀 gRPC en Node.js — Proyecto Piloto

> **Microservicio de gestión de tareas con los 4 patrones gRPC: Unary, Server Streaming, Client Streaming y Bidirectional. Todo en vivo, funcional y listo para ejecutar.**

[![Node.js](https://img.shields.io/badge/Node.js-22.x-green)](https://nodejs.org/)
[![gRPC](https://img.shields.io/badge/gRPC-1.66-blue)](https://grpc.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)
[![gRPC-Web Ready](https://img.shields.io/badge/gRPC--Web-Compatible-purple)](https://github.com/grpc/grpc-web)

---

## 📖 ¿Qué es gRPC?

**gRPC** (gRPC Remote Procedure Call) es un framework moderno de alto rendimiento creado por Google en 2015 y mantenido por la Cloud Native Computing Foundation (CNCF). En 2026 es el estándar *de facto* para comunicación entre microservicios, con soporte nativo en los principales clouds (GCP, AWS, Azure).

### 🧬 ¿Cómo funciona?

1. **Defines un contrato** en un archivo `.proto` con Protocol Buffers — un lenguaje IDL (Interface Definition Language) binario de Google
2. **Generas stubs** (clientes y servidores) automáticamente para múltiples lenguajes
3. **Te comunicas** sobre HTTP/2 con serialización binaria — 10× más rápido que REST/JSON

```
Cliente (Node.js)  ←─── HTTP/2 + Protobuf ───→  Servidor (Node.js)
   client.js                                        server.js
       │                                                │
       │  1. GetTask(id)         [Unary]                │
       │────────────────────────────────────────────→   │
       │                              {task}             │
       │←────────────────────────────────────────────   │
       │                                                │
       │  2. ListTasks()          [Server Stream]        │
       │────────────────────────────────────────────→   │
       │                    {task1} {task2} {task3}...   │
       │←────────────────────────────────────────────   │
       │                                                │
       │  3. CreateTasks()        [Client Stream]       │
       │────────────────────{t1}{t2}{t3}─────────────→  │
       │                          {summary}            │
       │←────────────────────────────────────────────   │
       │                                                │
       │  4. TaskChat()           [Bidirectional]       │
       │──────────────────msg ↔ msg ↔ msg────────────→  │
```

### ⚡ Por qué gRPC en 2026

| Característica | REST/JSON | gRPC |
|---|---|---|
| **Serialización** | Texto (JSON) | Binario (Protobuf) |
| **Protocolo** | HTTP/1.1 | HTTP/2 (multiplexado) |
| **Streaming** | No nativo | Nativo (4 patrones) |
| **Esquema** | OpenAPI / Swagger | Protobuf (.proto) |
| **Rendimiento** | 1× | 7-10× más rápido |
| **Tamaño payload** | Grande | 60-80% más pequeño |
| **Generación de código** | Manual | Automática |
| **Navegadores** | Nativo | gRPC-Web / Connect |
| **Timeout/Deadlines** | Manual | Nativo en el framework |
| **Load balancing** | Proxy L7 | L7 + client-side |

### 🆕 Novedades 2025-2026

- **gRPC sobre HTTP/3 (QUIC)** — reducción de latencia en un 30% adicional
- **Connect Protocol** — compatibilidad total con navegadores sin proxy
- **OpenTelemetry nativo** — tracing, métricas y logs out-of-the-box
- **Protobuf Editions** — evolución más flexible del esquema sin breaking changes
- **gRPC-Web GA** — llamadas gRPC desde el frontend a producción

---

## 🧪 Proyecto Piloto

### Arquitectura del proyecto

```
grpc-node-pilot/
├── proto/
│   └── tasks.proto        # Definición IDL del servicio
├── server.js              # Servidor gRPC (4 patrones implementados)
├── client.js              # Cliente que demuestra los 4 patrones
├── report.html            # 📄 Informe detallado con infografía
├── assets/
│   └── grpc_infographic.png  # 🖼️ Infografía visual
├── package.json
└── README.md              # Este archivo
```

### 🛠️ Requisitos

- **Node.js** ≥ 18.x (recomendado 22 LTS)
- **npm** ≥ 9.x

### 📦 Instalación

```bash
git clone https://github.com/YuniorGlez/grpc-node-pilot.git
cd grpc-node-pilot
npm install
```

### 🚀 Ejecución

**Terminal 1 — Servidor:**
```bash
npm run start:server
```

Verás:
```
🚀 Servidor gRPC escuchando en http://0.0.0.0:50051
   Métodos disponibles:
   • GetTask (Unary)
   • ListTasks (Server Streaming)
   • CreateTasks (Client Streaming)
   • TaskChat (Bidirectional)
```

**Terminal 2 — Cliente:**
```bash
npm run start:client
```

El cliente ejecuta automáticamente los 4 patrones y muestra los resultados.

---

## 📋 Los 4 Patrones gRPC

### 1️⃣ Unary — Petición/Respuesta simple
Equivalente a REST. Ideal para consultas puntuales.
```protobuf
rpc GetTask(TaskRequest) returns (Task);
```

### 2️⃣ Server Streaming — Una petición, muchas respuestas
El servidor envía un stream de datos al cliente. Ideal para feeds, dashboards, notificaciones.
```protobuf
rpc ListTasks(ListRequest) returns (stream Task);
```

### 3️⃣ Client Streaming — Muchas peticiones, una respuesta
El cliente envía un stream y recibe una confirmación al final. Ideal para uploads, batch processing.
```protobuf
rpc CreateTasks(stream NewTask) returns (CreateSummary);
```

### 4️⃣ Bidirectional — Stream ↔ Stream
Ambos envían simultáneamente. Ideal para chat en tiempo real, colaboración, IoT.
```protobuf
rpc TaskChat(stream ChatMessage) returns (stream ChatMessage);
```

---

## 📊 Informe Completo

Abre [`report.html`](./report.html) en tu navegador para ver el informe detallado con infografía, comparativas de rendimiento y explicaciones técnicas.

---

## 🧠 ¿Cuándo usar gRPC?

| Caso de uso | Recomendación |
|---|---|
| Microservicios internos | ✅ **gRPC** |
| Comunicación entre servicios en K8s | ✅ **gRPC** |
| APIs públicas / third-party | ✅ REST o GraphQL + gRPC gateway |
| Streaming en tiempo real | ✅ **gRPC** (bidirectional) |
| IoT / dispositivos limitados | ✅ **gRPC** (protobuf ligero) |
| Frontend ↔ Backend directo | ✅ gRPC-Web / Connect |

---

## 📚 Recursos

- [Documentación oficial gRPC](https://grpc.io/docs/)
- [gRPC Node.js Quickstart](https://grpc.io/docs/languages/node/quickstart/)
- [Protocol Buffers](https://protobuf.dev/)
- [Connect Protocol (Buf)](https://connectrpc.com/)
- [gRPC-Web](https://github.com/grpc/grpc-web)
- [Curso Google: gRPC Fundamentals](https://grpc.io/docs/)

---

## 📄 Licencia

MIT © 2026 [SQUAADS](https://squaads.com)

---

<p align="center">
  <sub>Proyecto generado por <b>Hermes Agent</b> (Nous Research) — Julio 2026</sub>
</p>
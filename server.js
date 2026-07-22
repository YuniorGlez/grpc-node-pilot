const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

// ─── Cargar definición .proto ───────────────────────────────────────
const PROTO_PATH = path.join(__dirname, 'proto', 'tasks.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const tasksProto = grpc.loadPackageDefinition(packageDefinition).tasks;

// ─── Datos en memoria ───────────────────────────────────────────────
const tasks = [
  { id: '1', title: 'Aprender gRPC',       description: 'Entender los fundamentos de gRPC y protobuf',    status: 'COMPLETED', created_at: '2026-07-20T10:00:00Z' },
  { id: '2', title: 'Proyecto piloto',     description: 'Crear un proyecto funcional con los 4 patrones', status: 'IN_PROGRESS', created_at: '2026-07-21T09:00:00Z' },
  { id: '3', title: 'Benchmark REST vs gRPC', description: 'Comparar latencia y throughput con REST',    status: 'PENDING',   created_at: '2026-07-22T08:00:00Z' },
  { id: '4', title: 'Desplegar en K8s',    description: 'Crear manifiestos para desplegar el microservicio',  status: 'PENDING',   created_at: '2026-07-22T12:00:00Z' },
];

// ─── Handlers ───────────────────────────────────────────────────────

// 1. Unary: una petición → una respuesta
function getTask(call, callback) {
  const task = tasks.find(t => t.id === call.request.id);
  if (!task) {
    return callback({ code: grpc.status.NOT_FOUND, message: `Tarea ${call.request.id} no encontrada` });
  }
  console.log(`[UNARY] Tarea solicitada: ${task.title}`);
  callback(null, task);
}

// 2. Server Streaming: una petición → stream de respuestas
function listTasks(call) {
  const { filter } = call.request;

  console.log(`[SERVER STREAM] Listando tareas${filter ? ` (filtro: ${filter})` : ''}`);
  const filtered = filter ? tasks.filter(t => t.status === filter) : tasks;

  // Simulamos envío escalonado (útil para dashboards en tiempo real)
  filtered.forEach((task, i) => {
    setTimeout(() => {
      call.write(task);
      console.log(`  → Enviada: ${task.title}`);
    }, i * 300);
  });

  setTimeout(() => {
    call.end();
    console.log(`[SERVER STREAM] Completado: ${filtered.length} tareas enviadas`);
  }, filtered.length * 300 + 100);
}

// 3. Client Streaming: stream de peticiones → una respuesta
function createTasks(call, callback) {
  const created = [];
  const ids = [];

  call.on('data', (newTask) => {
    const task = {
      id: String(tasks.length + created.length + 1),
      title: newTask.title,
      description: newTask.description,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    created.push(task);
    ids.push(task.id);
    console.log(`[CLIENT STREAM] Recibida: ${task.title}`);
  });

  call.on('end', () => {
    tasks.push(...created);
    console.log(`[CLIENT STREAM] ${created.length} tareas creadas`);
    callback(null, { created: created.length, ids });
  });
}

// 4. Bidirectional Streaming: stream ↔ stream (chat en tiempo real)
function taskChat(call) {
  const participant = `Server-${Date.now()}`;

  call.on('data', (msg) => {
    console.log(`[BIDI] ${msg.sender}: ${msg.text}`);

    // Echo con timestamp
    call.write({
      sender: participant,
      text: `🤖 Recibido: "${msg.text}" — procesando...`,
      timestamp: new Date().toISOString(),
    });
  });

  call.on('end', () => {
    call.write({
      sender: participant,
      text: '✅ Chat finalizado. ¡Todas las tareas procesadas!',
      timestamp: new Date().toISOString(),
    });
    call.end();
  });
}

// ─── Arrancar servidor ──────────────────────────────────────────────
function main() {
  const server = new grpc.Server();

  server.addService(tasksProto.TaskService.service, {
    GetTask: getTask,
    ListTasks: listTasks,
    CreateTasks: createTasks,
    TaskChat: taskChat,
  });

  const PORT = 50051;
  server.bindAsync(
    `0.0.0.0:${PORT}`,
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) {
        console.error('Error al iniciar servidor:', err);
        return;
      }
      console.log(`🚀 Servidor gRPC escuchando en http://0.0.0.0:${port}`);
      console.log('   Métodos disponibles:');
      console.log('   • GetTask (Unary)');
      console.log('   • ListTasks (Server Streaming)');
      console.log('   • CreateTasks (Client Streaming)');
      console.log('   • TaskChat (Bidirectional)');
    }
  );
}

main();
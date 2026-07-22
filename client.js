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

// ─── Crear cliente ──────────────────────────────────────────────────
const client = new tasksProto.TaskService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// ─── Helper: esperar N ms ───────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ─── Ejecutar los 4 patrones secuencialmente ────────────────────────
async function run() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║   🧪 CLIENTE gRPC — Probando los 4 patrones   ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // ── 1. UNARY: GetTask ─────────────────────────────────────────────
  console.log('┌─ 1️⃣  UNARY — GetTask ─────────────────────────┐');
  const task = await new Promise((resolve, reject) => {
    client.GetTask({ id: '2' }, (err, response) => {
      if (err) return reject(err);
      resolve(response);
    });
  });
  console.log('│  ✅ Tarea recibida:');
  console.log(`│     ID:     ${task.id}`);
  console.log(`│     Título: ${task.title}`);
  console.log(`│     Estado: ${task.status}`);
  console.log('└────────────────────────────────────────────────┘\n');

  // ── 2. SERVER STREAMING: ListTasks ────────────────────────────────
  console.log('┌─ 2️⃣  SERVER STREAMING — ListTasks ─────────────┐');
  const streamList = client.ListTasks({ filter: '' });
  streamList.on('data', (t) => {
    const emoji = { COMPLETED: '✅', IN_PROGRESS: '🔄', PENDING: '⏳' }[t.status] || '❓';
    console.log(`│  Streaming → ${emoji} [${t.id}] ${t.title} (${t.status})`);
  });
  await new Promise((resolve) => { streamList.on('end', () => { console.log('│  🏁 Stream completado'); resolve(); }); });
  console.log('└────────────────────────────────────────────────┘\n');

  // ── 3. CLIENT STREAMING: CreateTasks ──────────────────────────────
  console.log('┌─ 3️⃣  CLIENT STREAMING — CreateTasks ────────────┐');
  const summary = await new Promise((resolve, reject) => {
    const streamCreate = client.CreateTasks((err, response) => {
      if (err) return reject(err);
      resolve(response);
    });

    const nuevas = [
      { title: 'Escribir tests unitarios', description: 'Coverage > 80% con Jest' },
      { title: 'Configurar CI/CD',          description: 'GitHub Actions para deploy automático' },
      { title: 'Añadir autenticación mTLS', description: 'Seguridad con certificados TLS mutuos' },
    ];

    nuevas.forEach((t, i) => {
      setTimeout(() => {
        console.log(`│  Enviando → ${t.title}`);
        streamCreate.write(t);
        if (i === nuevas.length - 1) streamCreate.end();
      }, i * 200);
    });
  });
  console.log('│');
  console.log(`│  ✅ Creadas: ${summary.created} tareas`);
  console.log(`│     IDs: ${summary.ids.join(', ')}`);
  console.log('└────────────────────────────────────────────────┘\n');

  // ── 4. BIDIRECTIONAL STREAMING: TaskChat ──────────────────────────
  console.log('┌─ 4️⃣  BIDIRECTIONAL — TaskChat ─────────────────┐');
  const bidiStream = client.TaskChat();

  bidiStream.on('data', (msg) => {
    console.log(`│  📩 ${msg.sender}: ${msg.text}`);
  });

  const messages = [
    { sender: 'Cliente', text: 'Hola! ¿Cuál es el estado del proyecto piloto?' },
    { sender: 'Cliente', text: '¿Hay deadlines pendientes?' },
    { sender: 'Cliente', text: 'Perfecto, gracias. Eso es todo por ahora.' },
  ];

  for (const msg of messages) {
    console.log(`│  📤 ${msg.sender}: ${msg.text}`);
    bidiStream.write({ ...msg, timestamp: new Date().toISOString() });
    await sleep(400);
  }

  bidiStream.end();
  await new Promise((resolve) => { bidiStream.on('end', resolve); });
  console.log('└────────────────────────────────────────────────┘\n');

  console.log('✅ Los 4 patrones gRPC ejecutados con éxito.\n');
}

run().catch(err => {
  console.error('❌ Error:', err.details || err.message);
  process.exit(1);
});
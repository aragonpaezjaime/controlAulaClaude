require("dotenv").config();
const mongoose = require("mongoose");
const Alumno = require("../src/models/Alumno");
const Actividad = require("../src/models/Actividad");
const Evento = require("../src/models/Evento");
const ProgresoSnapshot = require("../src/models/ProgresoSnapshot");
const Ajuste = require("../src/models/Ajuste");
const Asistencia = require("../src/models/Asistencia");

// ==============================================
// RESET DE TRIMESTRE
// ==============================================
// Resetea TODO para iniciar un nuevo trimestre:
// - XP → 0, HP → 100
// - Borra: actividades, eventos, snapshots, ajustes, asistencias
// ==============================================

const resetTrimestre = async () => {
  try {
    console.log("🔄 Conectando a MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB\n");

    // Mostrar estado actual
    const alumnos = await Alumno.find({ activo: true });
    const totalActividades = await Actividad.countDocuments();
    const totalEventos = await mongoose.connection.db.collection('eventos').countDocuments();
    const totalSnapshots = await ProgresoSnapshot.countDocuments();
    const totalAjustes = await Ajuste.countDocuments();
    const totalAsistencias = await Asistencia.countDocuments();

    console.log("📊 ESTADO ACTUAL:");
    console.log("=".repeat(50));
    console.log(`  Alumnos activos:      ${alumnos.length}`);
    console.log(`  Actividades:          ${totalActividades}`);
    console.log(`  Eventos (todos):      ${totalEventos}`);
    console.log(`  Snapshots progreso:   ${totalSnapshots}`);
    console.log(`  Ajustes XP/HP:        ${totalAjustes}`);
    console.log(`  Asistencias:          ${totalAsistencias}`);
    console.log("=".repeat(50) + "\n");

    // Confirmacion
    const readline = require("readline").createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    readline.question(
      "⚠️  ¿RESET DE TRIMESTRE? Se borrará TODO y XP/HP se reinician. (sí/no): ",
      async (respuesta) => {
        if (respuesta.toLowerCase() !== "sí" && respuesta.toLowerCase() !== "si") {
          console.log("\n❌ Operación cancelada.\n");
          readline.close();
          await mongoose.connection.close();
          process.exit(0);
        }

        console.log("\n🔄 Ejecutando reset de trimestre...\n");

        // 1. Resetear XP y HP de todos los alumnos
        const resAlumnos = await Alumno.updateMany(
          { activo: true },
          { $set: { xp: 0, salud: 100 } }
        );
        console.log(`✅ ${resAlumnos.modifiedCount} alumnos → XP=0, HP=100`);

        // 2. Borrar actividades
        const resActividades = await Actividad.deleteMany({});
        console.log(`✅ ${resActividades.deletedCount} actividades eliminadas`);

        // 3. Borrar TODOS los eventos (salidas, disciplinarios, actividad)
        const resEventos = await mongoose.connection.db.collection('eventos').deleteMany({});
        console.log(`✅ ${resEventos.deletedCount} eventos eliminados (salidas, disciplina, calificaciones)`);

        // 4. Borrar snapshots de progreso
        const resSnapshots = await ProgresoSnapshot.deleteMany({});
        console.log(`✅ ${resSnapshots.deletedCount} snapshots de progreso eliminados`);

        // 5. Borrar ajustes
        const resAjustes = await Ajuste.deleteMany({});
        console.log(`✅ ${resAjustes.deletedCount} ajustes XP/HP eliminados`);

        // 6. Borrar asistencias
        const resAsistencias = await Asistencia.deleteMany({});
        console.log(`✅ ${resAsistencias.deletedCount} asistencias eliminadas`);

        console.log("\n" + "=".repeat(50));
        console.log("✨ RESET DE TRIMESTRE COMPLETADO");
        console.log("   Todos los alumnos inician con 0 XP y 100 HP");
        console.log("   Historial limpio — listo para nuevo trimestre");
        console.log("=".repeat(50) + "\n");

        readline.close();
        await mongoose.connection.close();
        console.log("👋 Desconectado de MongoDB");
        process.exit(0);
      }
    );
  } catch (error) {
    console.error("❌ Error:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

resetTrimestre();

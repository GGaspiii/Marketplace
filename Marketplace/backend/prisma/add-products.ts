import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Agregando productos nuevos y usados...\n');

  // Obtener datos necesarios
  const [equipos, colores, estados, grados, disponibilidades] = await Promise.all([
    prisma.equipos.findMany({
      where: {
        Nombre: {
          contains: 'iPhone',
          mode: 'insensitive'
        }
      }
    }),
    prisma.colores.findMany(),
    prisma.estados.findMany(),
    prisma.grados.findMany(),
    prisma.disponibilidades.findMany()
  ]);

  console.log(`📱 Equipos encontrados: ${equipos.length}`);
  console.log(`🎨 Colores encontrados: ${colores.length}`);
  console.log(`📋 Estados encontrados: ${estados.length}`);
  console.log(`⭐ Grados encontrados: ${grados.length}`);
  console.log(`📦 Disponibilidades encontradas: ${disponibilidades.length}\n`);

  // Encontrar IDs necesarios
  const estadoNuevo = estados.find(e => e.Nombre.toUpperCase() === 'NUEVO');
  const estadoUsado = estados.find(e => e.Nombre.toUpperCase() === 'USADO');
  const disponibilidadDeposito = disponibilidades.find(d => d.Nombre === 'Deposito');
  const disponibilidadLocal = disponibilidades.find(d => d.Nombre === 'Local');
  const gradoA = grados.find(g => g.Nombre === 'A');
  const gradoB = grados.find(g => g.Nombre === 'B');
  const gradoC = grados.find(g => g.Nombre === 'C');

  if (!estadoNuevo || !estadoUsado) {
    console.error('❌ Error: No se encontraron los estados NUEVO o USADO');
    return;
  }

  if (!disponibilidadDeposito || !disponibilidadLocal) {
    console.error('❌ Error: No se encontraron las disponibilidades Deposito o Local');
    return;
  }

  // Colores comunes de iPhone
  const coloresComunes = ['Negro', 'Blanco', 'Azul', 'Rojo', 'Rosa', 'Verde', 'Amarillo', 'Morado'];
  const coloresDisponibles = colores.filter(c => 
    coloresComunes.some(comun => c.Nombre.toLowerCase().includes(comun.toLowerCase()))
  );

  // Capacidades comunes
  const capacidades = [64, 128, 256, 512];

  // Función para generar IMEI único
  let imeiCounter = 100000000000000;
  function generateIMEI() {
    return (imeiCounter++).toString();
  }

  // Función para generar batería aleatoria
  function randomBattery(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Función para generar precio base según modelo
  function getBasePrice(modelName: string): number {
    if (modelName.includes('15')) return 800000;
    if (modelName.includes('14')) return 700000;
    if (modelName.includes('13')) return 600000;
    if (modelName.includes('12')) return 500000;
    if (modelName.includes('11')) return 400000;
    return 300000;
  }

  const productosCreados: string[] = [];

  // Agregar productos NUEVOS (mínimo 5 de cada modelo)
  console.log('📦 Agregando productos NUEVOS...');
  
  // Modelos a excluir (modelos nuevos y mini/SE que no deben agregarse)
  const modelosExcluidos = [
    'iPhone 16', 'iPhone 16e', 'iPhone 17', 'iPhone Air',
    '12 mini', '13 mini', 'SE'
  ];
  
  for (const equipo of equipos) {
    // Excluir modelos nuevos y mini/SE
    if (modelosExcluidos.some(modelo => equipo.Nombre.includes(modelo))) {
      continue;
    }
    
    // Solo procesar modelos base (sin variantes como Pro, Pro Max)
    if (equipo.Nombre.includes('Pro') || equipo.Nombre.includes('Max') || equipo.Nombre.includes('Plus')) {
      continue;
    }

    const productosPorModelo = 5; // Mínimo 5 productos por modelo
    let creados = 0;

    for (let i = 0; i < productosPorModelo; i++) {
      const color = coloresDisponibles[Math.floor(Math.random() * coloresDisponibles.length)];
      const capacidad = capacidades[Math.floor(Math.random() * capacidades.length)];
      const disponibilidad = Math.random() > 0.5 ? disponibilidadDeposito : disponibilidadLocal;
      const grado = gradoA || grados[0]; // Usar grado A para productos nuevos
      const bateria = randomBattery(95, 100); // Batería alta para productos nuevos
      const precioBase = getBasePrice(equipo.Nombre);
      const coste = Math.floor(precioBase * (0.7 + Math.random() * 0.2)); // 70-90% del precio base

      try {
        const producto = await prisma.producto.create({
          data: {
            IMEI: generateIMEI(),
            IdEquipo: equipo.IdEquipo,
            Capacidad: capacidad,
            IdColor: color.IdColor,
            Bateria: bateria,
            IdGrado: grado.IdGrado,
            IdEstado: estadoNuevo.IdEstado,
            IdDisponibilidad: disponibilidad.IdDisponibilidad,
            Coste: coste,
            Fecha: new Date(),
          }
        });
        creados++;
        productosCreados.push(`${equipo.Nombre} - ${color.Nombre} - ${capacidad}GB`);
      } catch (error: any) {
        if (error.code !== 'P2002') { // Ignorar errores de IMEI duplicado
          console.error(`Error creando producto ${equipo.Nombre}:`, error.message);
        }
      }
    }
    console.log(`  ✅ ${creados} productos creados para ${equipo.Nombre}`);
  }

  // Agregar productos USADOS (2-3 de cada modelo con diferentes condiciones)
  console.log('\n📦 Agregando productos USADOS...');
  
  // Modelos a excluir (modelos nuevos y mini/SE que no deben agregarse)
  const modelosExcluidosUsados = [
    'iPhone 16', 'iPhone 16e', 'iPhone 17', 'iPhone Air',
    '12 mini', '13 mini', 'SE'
  ];
  
  for (const equipo of equipos) {
    // Excluir modelos nuevos y mini/SE
    if (modelosExcluidosUsados.some(modelo => equipo.Nombre.includes(modelo))) {
      continue;
    }
    
    // Solo procesar modelos base
    if (equipo.Nombre.includes('Pro') || equipo.Nombre.includes('Max') || equipo.Nombre.includes('Plus')) {
      continue;
    }

    const productosUsados = 2; // 2 productos usados por modelo
    let creados = 0;

    for (let i = 0; i < productosUsados; i++) {
      const color = coloresDisponibles[Math.floor(Math.random() * coloresDisponibles.length)];
      const capacidad = capacidades[Math.floor(Math.random() * capacidades.length)];
      const disponibilidad = Math.random() > 0.5 ? disponibilidadDeposito : disponibilidadLocal;
      // Variar grados para productos usados
      const gradosUsados = [gradoA, gradoB, gradoC].filter(Boolean);
      const grado = gradosUsados[Math.floor(Math.random() * gradosUsados.length)] || grados[0];
      const bateria = randomBattery(70, 95); // Batería variable para productos usados
      const precioBase = getBasePrice(equipo.Nombre);
      const coste = Math.floor(precioBase * (0.4 + Math.random() * 0.3)); // 40-70% del precio base (más barato)

      try {
        const producto = await prisma.producto.create({
          data: {
            IMEI: generateIMEI(),
            IdEquipo: equipo.IdEquipo,
            Capacidad: capacidad,
            IdColor: color.IdColor,
            Bateria: bateria,
            IdGrado: grado.IdGrado,
            IdEstado: estadoUsado.IdEstado,
            IdDisponibilidad: disponibilidad.IdDisponibilidad,
            Coste: coste,
            Fecha: new Date(),
          }
        });
        creados++;
        productosCreados.push(`${equipo.Nombre} USADO - ${color.Nombre} - ${capacidad}GB - Grado ${grado.Nombre}`);
      } catch (error: any) {
        if (error.code !== 'P2002') {
          console.error(`Error creando producto usado ${equipo.Nombre}:`, error.message);
        }
      }
    }
    console.log(`  ✅ ${creados} productos usados creados para ${equipo.Nombre}`);
  }

  console.log(`\n✅ Total de productos creados: ${productosCreados.length}`);
  console.log('\n📋 Resumen:');
  console.log(`  - Productos nuevos: ${productosCreados.filter(p => !p.includes('USADO')).length}`);
  console.log(`  - Productos usados: ${productosCreados.filter(p => p.includes('USADO')).length}`);
}

main()
  .catch(e => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());


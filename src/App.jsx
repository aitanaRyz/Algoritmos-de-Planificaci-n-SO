// ============================================================
// PROYECTO: Algoritmos de Planificación de Procesos
// Universidad Autónoma del Estado de Hidalgo
// ============================================================


import { useState, useEffect, useRef, useCallback } from "react";

// ---- Fix global: elimina márgenes del body para que el fondo cubra toda la pantalla ----
const globalStyle = document.createElement("style");
globalStyle.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body, #root { min-height: 100vh; width: 100%; background: #0d1117; }
`;
document.head.appendChild(globalStyle);


const ALGORITMOS = [
  {
    id: "fifo",
    nombre: "FIFO",
    nombreCompleto: "First In, First Out",
    color: "#60a5fa",
    icono: "🚦",
    descripcion: "El primer proceso en llegar es el primero en ejecutarse. Como una fila de autos esperando en un semáforo.",
    explicacion: `FIFO (First In, First Out) es el algoritmo más simple. Algoritmo que es a base del como vaya llegando el proceso a ejecutarse.. 
    No hay interrupciones: cada proceso corre hasta terminar antes de que el siguiente comience.
    
    VENTAJAS: 
    • Muy fácil de implementar.
    • Justo en el sentido de que los procesos se atienden en el orden de llegada..
    DESVENTAJAS:Puede causar el efecto convoy: si un proceso largo entra primero, los
demás procesos cortos deben esperar mucho tiempo.`,
  },
  {
    id: "prioridad",
    nombre: "Por Prioridad",
    nombreCompleto: "Planificación por Prioridad",
    color: "#f59e0b",
    icono: "⭐",
    descripcion: "Los procesos con mayor prioridad se ejecutan primero, sin importar el orden de llegada.",
    explicacion: `la parte de Prioridad es
porque se le asigna un numero o un nivel, el cual el sistema elige siempre el proceso
con la prioridad más alta.
    
    VERDE = prioridad baja (poco urgente)
    AMARILLO = prioridad media
    ROJO = prioridad alta (muy urgente, pasa primero)
    
    VENTAJAS:
    • Permite dar preferencia a procesos críticos o urgentes.
    • Útil en sistemas en tiempo real donde ciertos procesos no pueden esperar..
    DESVENTAJAS: 
    • Puede ocurrir inanición: procesos de baja prioridad nunca se ejecutan si
      siempre llegan procesos de mayor prioridad.
    • Para evitarlo, se usan técnicas como envejecimiento (aumentar la prioridad
      de un proceso cuanto más tiempo espera).`,
  },
  {
    id: "sjf",
    nombre: "Trabajo Más Corto",
    nombreCompleto: "Shortest Job First (SJF)",
    color: "#34d399",
    icono: "⚡",
    descripcion: "El proceso con menor tiempo de ejecución va primero. Minimiza el tiempo de espera promedio.",
    explicacion: `Cada proceso tiene un tiempo de ejecución estimado, lo que diga la
    CPU de cuanto se tardara en usar la CPU, se dice que el planificador selecciona
    siempre el proceso con menor tiempo de ejecución.
    
    VERDE = procesos cortos (pasan primero)
    AMARILLO = procesos medianos
    ROJO = procesos largos (esperan al final)
    
    VENTAJAS: 
    • Minimiza el tiempo promedio de espera en la cola.
    • Es óptimo en ese sentido: ningún otro algoritmo consigue un tiempo de
      espera promedio menor.
    DESVENTAJAS: 
    • Requiere conocer o estimar la duración de cada proceso, lo cual no siempre
      es posible.
    • Puede causar inanición: procesos largos pueden quedar esperando
      indefinidamente si siempre llegan procesos cortos.`,
  },
  {
    id: "roundrobin",
    nombre: "Round Robin",
    nombreCompleto: "Round Robin",
    color: "#a78bfa",
    icono: "🔄",
    descripcion: "Cada proceso recibe un quantum de tiempo (ej. 3 unidades). Si no termina, regresa al final de la fila.",
    explicacion: `Round Robin es el más usado en sistemas modernos. La idea de este algoritmo de
    planificación es reparar el tiempo de CPU de manera equitativa entre todos los
    procesos listos. Cada proceso recibe un quantum fijo (ej. 3 unidades de tiempo).
    
    Si el proceso termina dentro del quantum → sale del sistema.
    Si NO termina → regresa al FINAL de la fila y espera otra vuelta.
    
    VERDE = necesita 1 quantum (termina en la primera vuelta)
    AMARILLO = necesita 2 quantums (da 2 vueltas)
    ROJO = necesita 3+ quantums (da muchas vueltas)
    
    VENTAJAS: 
    • Justo: todos los procesos reciben tiempo de CPU de manera equitativa.
    • Ideal para sistemas interactivos, ya que evita que un proceso monopolice la CPU.
    DESVENTAJAS: 
    • El rendimiento depende mucho del tamaño del quantum:
    o Si es muy grande, se parece a FIFO.
    o Si es muy pequeño, hay demasiados cambios de contexto y se pierde eficiencia.`,
  },
  {
    id: "politica",
    nombre: "Por Política",
    nombreCompleto: "Planificación por Política",
    color: "#f87171",
    icono: "📋",
    descripcion: "Combina múltiples criterios: prioridad, tiempo de espera y tipo de proceso para decidir quién va primero.",
    explicacion: `La planificación por política usa reglas combinadas. Por ejemplo: un proceso puede subir de prioridad si lleva mucho tiempo esperando (envejecimiento).
    usa algo llamado “ política definida por el administrador o el propio sistema” quien va a decidir como asigna el CPU a cada uno de los procesos que serán ejecutados.
    
    Este algoritmo es más complejo pero más justo y realista.
    
    VENTAJAS: 
    • Flexibilidad: se adapta a las necesidades del sistema o de la organización.
    • Puede equilibrar justicia, eficiencia y tiempos de respuesta.
    DESVENTAJAS: 
    • Complejidad: requiere definir reglas claras y mecanismos para aplicarlas.
    • Puede ser difícil de implementar y mantener si la política es muy elaborada.`,
  },
];


const COLORES_PROCESO = {
  verde: { bg: "#22c55e", shadow: "#16a34a", label: "Ligero", quantums: 1 },
  amarillo: { bg: "#eab308", shadow: "#ca8a04", label: "Medio", quantums: 5 },
  rojo: { bg: "#ef4444", shadow: "#dc2626", label: "Pesado", quantums: 7 },
};


function Carro({ color, label, posX, posY = 0, escala = 1, opacidad = 1, activo = false }) {
  const colorInfo = COLORES_PROCESO[color] || COLORES_PROCESO.verde;

  return (
    <div
      style={{
        position: "absolute",
        left: `${posX}%`,
        top: `${posY}px`,
        transform: `translateX(-50%) scale(${escala})`,
        opacity: opacidad,
        transition: "left 0.6s cubic-bezier(0.4,0,0.2,1), opacity 0.3s",
        zIndex: activo ? 10 : 5,
        textAlign: "center",
      }}
    >
      {/* Cuerpo del carro */}
      <div style={{ position: "relative", display: "inline-block" }}>
        {/* Etiqueta del proceso */}
        <div style={{
          background: activo ? "#fff" : "rgba(255,255,255,0.7)",
          color: "#111",
          fontSize: "10px",
          fontWeight: "bold",
          borderRadius: "4px",
          padding: "1px 5px",
          marginBottom: "2px",
          boxShadow: activo ? `0 0 8px ${colorInfo.bg}` : "none",
          fontFamily: "monospace",
        }}>
          {label}
        </div>

        {/* SVG del auto */}
        <svg width={60 * escala} height={30 * escala} viewBox="0 0 60 30">
          {/* Sombra */}
          <ellipse cx="30" cy="28" rx="22" ry="4" fill="rgba(0,0,0,0.2)" />
          {/* Cuerpo principal */}
          <rect x="5" y="14" width="50" height="12" rx="3" fill={colorInfo.bg} />
          {/* Cabina */}
          <rect x="14" y="6" width="30" height="12" rx="4" fill={colorInfo.bg} />
          {/* Ventana */}
          <rect x="17" y="8" width="24" height="8" rx="2" fill="rgba(200,240,255,0.8)" />
          {/* Ruedas */}
          <circle cx="15" cy="26" r="5" fill="#1f2937" />
          <circle cx="15" cy="26" r="2.5" fill="#6b7280" />
          <circle cx="45" cy="26" r="5" fill="#1f2937" />
          <circle cx="45" cy="26" r="2.5" fill="#6b7280" />
          {/* Luces */}
          <rect x="52" y="17" width="4" height="4" rx="1" fill="#fef08a" />
          <rect x="4" y="17" width="4" height="4" rx="1" fill="#fca5a5" />
          {/* Brillo si está activo */}
          {activo && <ellipse cx="30" cy="15" rx="20" ry="8" fill="rgba(255,255,255,0.15)" />}
        </svg>
      </div>
    </div>
  );
}


function PistaCarreras({ procesos, titulo, cuantum = null }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
      borderRadius: "12px",
      padding: "16px",
      marginTop: "12px",
      border: "1px solid #334155",
      position: "relative",
      overflow: "hidden",
    }}>
      <p style={{ color: "#94a3b8", fontSize: "12px", margin: "0 0 8px 0" }}>{titulo}</p>

      {/* Carretera */}
      <div style={{
        background: "#374151",
        borderRadius: "8px",
        position: "relative",
        height: `${Math.max(procesos.length * 50 + 20, 80)}px`,
        border: "2px solid #4b5563",
        overflow: "hidden",
      }}>
        {/* Líneas de la carretera */}
        {[20, 40, 60, 80].map(p => (
          <div key={p} style={{
            position: "absolute", left: `${p}%`, top: 0, bottom: 0,
            width: "2px", background: "repeating-linear-gradient(180deg, #6b7280 0px, #6b7280 10px, transparent 10px, transparent 20px)",
            opacity: 0.3,
          }} />
        ))}

        {/* Meta */}
        <div style={{
          position: "absolute", right: "2%", top: 0, bottom: 0,
          width: "4px", background: "repeating-linear-gradient(180deg, #fff 0px, #fff 5px, #000 5px, #000 10px)",
          opacity: 0.6,
        }} />
        <div style={{ position: "absolute", right: "3%", top: "4px", color: "#fbbf24", fontSize: "10px", fontWeight: "bold" }}>META</div>

        {/* Inicio */}
        <div style={{ position: "absolute", left: "2%", top: "4px", color: "#94a3b8", fontSize: "10px" }}>START</div>

        {/* Quantum label si aplica */}
        {cuantum && (
          <div style={{ position: "absolute", left: "50%", top: "4px", color: "#a78bfa", fontSize: "10px", transform: "translateX(-50%)" }}>
            ⏱ Quantum = {cuantum}
          </div>
        )}

        {/* Los carros */}
        {procesos.map((proc, i) => (
          <Carro
            key={proc.id}
            color={proc.color}
            label={proc.nombre}
            posX={proc.posicion}
            posY={i * 50 + 10}
            activo={proc.activo}
          />
        ))}
      </div>

      {/* Leyenda de colores */}
      <div style={{ display: "flex", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
        {Object.entries(COLORES_PROCESO).map(([key, val]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: val.bg }} />
            <span style={{ color: "#94a3b8", fontSize: "11px" }}>{val.label} ({val.quantums} quantum{val.quantums > 1 ? "s" : ""})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE: Tabla PCB (Process Control Block)
// ============================================================
function TablaPCB({ procesos }) {
  return (
    <div style={{
      marginTop: "20px",
      background: "#0f172a",
      borderRadius: "12px",
      padding: "16px",
      border: "1px solid #334155",
    }}>
      <h3 style={{ color: "#60a5fa", margin: "0 0 12px 0", fontSize: "14px", letterSpacing: "2px", textTransform: "uppercase" }}>
        📋 PCB — Process Control Block
      </h3>
      <p style={{ color: "#64748b", fontSize: "12px", margin: "0 0 12px 0" }}>
        El PCB es la "ficha técnica" de cada proceso. El sistema operativo la usa para saber todo sobre cada proceso.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ background: "#1e293b" }}>
              {["PID", "Nombre", "Estado", "Prioridad", "Quantums", "Tiempo CPU", "Peso"].map(h => (
                <th key={h} style={{ padding: "8px 10px", color: "#60a5fa", textAlign: "left", borderBottom: "1px solid #334155" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {procesos.map((proc, i) => {
              const colorInfo = COLORES_PROCESO[proc.color];
              return (
                <tr key={proc.id} style={{ borderBottom: "1px solid #1e293b" }}>
                  <td style={{ padding: "8px 10px", color: "#94a3b8", fontFamily: "monospace" }}>P{String(i + 1).padStart(3, "0")}</td>
                  <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{proc.nombre}</td>
                  <td style={{ padding: "8px 10px" }}>
                    <span style={{
                      background: proc.activo ? "#16a34a" : proc.terminado ? "#374151" : "#1e3a5f",
                      color: proc.activo ? "#bbf7d0" : proc.terminado ? "#6b7280" : "#93c5fd",
                      padding: "2px 8px", borderRadius: "999px", fontSize: "11px"
                    }}>
                      {proc.activo ? "🟢 Ejecución" : proc.terminado ? "⬛ Terminado" : "🔵 Listo"}
                    </span>
                  </td>
                  <td style={{ padding: "8px 10px", color: colorInfo.bg }}>
                    {proc.color === "rojo" ? "Alta" : proc.color === "amarillo" ? "Media" : "Baja"}
                  </td>
                  <td style={{ padding: "8px 10px", color: "#e2e8f0", fontFamily: "monospace" }}>{colorInfo.quantums}</td>
                  <td style={{ padding: "8px 10px", color: "#a78bfa", fontFamily: "monospace" }}>{proc.tiempoCPU || 0} ms</td>
                  <td style={{ padding: "8px 10px" }}>
                    <span style={{ color: colorInfo.bg }}>● {colorInfo.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}


function AnimacionCarroPonchado() {

  const ESCENAS = [
    {
      id: "nuevo",
      titulo: "Nuevo",
      badge: "#6366f1",
      descripcion: "El proceso acaba de ser creado por el sistema operativo. Aún no está listo para ejecutarse — se está preparando su PCB.",
      metafora: "🏎️ El carro acaba de llegar al paddock. El equipo lo está alistando: revisando motor, llenando tanque, colocando al piloto.",
      carroX: 5,
      estado: "preparando",
      mostrarMecanico: false,
      mostrarMeta: false,
    },
    {
      id: "listo",
      titulo: "Listo",
      badge: "#3b82f6",
      descripcion: "El proceso está en la cola de listos. Tiene todo lo necesario para correr, solo espera que el planificador le asigne el CPU.",
      metafora: "🚦 El carro está en la parrilla de salida, motor encendido, esperando la luz verde del semáforo. Puede arrancar en cualquier momento.",
      carroX: 22,
      estado: "esperando",
      mostrarMecanico: false,
      mostrarMeta: false,
    },
    {
      id: "ejecucion",
      titulo: "En Ejecución",
      badge: "#22c55e",
      descripcion: "El proceso está usando el CPU. Es el único en este estado a la vez (en un sistema de un solo núcleo). Está ejecutando instrucciones activamente.",
      metafora: "💨 ¡Luz verde! El carro sale disparado por la pista. El motor ruge, las ruedas giran — está corriendo a toda velocidad.",
      carroX: 52,
      estado: "corriendo",
      mostrarMecanico: false,
      mostrarMeta: false,
    },
    {
      id: "bloqueado",
      titulo: "Bloqueado",
      badge: "#f59e0b",
      descripcion: "El proceso necesita algo externo (leer un archivo, esperar una señal de red, input del usuario). No puede continuar solo — debe esperar.",
      metafora: "💥 ¡Ponchazo! A mitad de la pista, el carro sufre una llanta tronada. No puede seguir corriendo. Se orilla y espera al mecánico de emergencias.",
      carroX: 52,
      estado: "ponchado",
      mostrarMecanico: true,
      mecanicoLlegando: true,
      mostrarMeta: false,
    },
    {
      id: "suspendido_bloqueado",
      titulo: "Suspendido-Bloqueado",
      badge: "#ef4444",
      descripcion: "El proceso fue sacado de memoria principal (swapped out) mientras esperaba un evento. Está en disco, bloqueado. Necesita que llegue el evento Y que lo regresen a RAM.",
      metafora: "🔧 El mecánico llegó pero la refacción no está en el pit lane — hay que pedirla a la bodega. El carro es remolcado a los boxes para no estorbar la pista. Suspendido: fuera de pista Y esperando pieza.",
      carroX: 30,
      estado: "remolcado",
      mostrarMecanico: true,
      mecanicoLlegando: false,
      mostrarMeta: false,
      suspendido: true,
    },
    {
      id: "suspendido_listo",
      titulo: "Suspendido-Listo",
      badge: "#a78bfa",
      descripcion: "El proceso ya puede ejecutarse (el evento que esperaba ocurrió), PERO no hay espacio en memoria RAM. Está listo en lógica, pero en disco físicamente.",
      metafora: "🛠️ ¡Llegó la refacción! El mecánico arregló la llanta en los boxes. El carro está listo para correr, pero la pista está llena. Espera a que le den un carril libre para reincorporarse.",
      carroX: 30,
      estado: "listo_boxes",
      mostrarMecanico: true,
      mecanicoLlegando: false,
      mostrarMeta: false,
      suspendido: true,
    },
    {
      id: "regreso_listo",
      titulo: "Listo (de nuevo)",
      badge: "#3b82f6",
      descripcion: "El proceso regresó a la cola de listos. El evento ocurrió, volvió a memoria. Espera nuevamente que el planificador le asigne CPU.",
      metafora: "🏁 El carro regresa a la parrilla con la llanta reparada. El piloto está concentrado. En cuanto haya turno, sale de nuevo a la pista a retomar la carrera.",
      carroX: 22,
      estado: "esperando",
      mostrarMecanico: false,
      mostrarMeta: false,
    },
    {
      id: "terminado",
      titulo: "Terminado",
      badge: "#6b7280",
      descripcion: "El proceso completó su ejecución. El sistema operativo libera todos sus recursos: memoria, archivos abiertos, su PCB. Ya no existe.",
      metafora: "🏆 ¡El carro cruza la línea de meta! Banderas de cuadros, el piloto levanta el puño. La carrera terminó — el equipo recoge todo y se va del paddock.",
      carroX: 96,
      estado: "terminado",
      mostrarMecanico: false,
      mostrarMeta: true,
    },
  ];

  const [escenaIdx, setEscenaIdx] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const intervalRef = useRef(null);
  const escena = ESCENAS[escenaIdx];

  // Avance automático
  useEffect(() => {
    if (corriendo) {
      intervalRef.current = setInterval(() => {
        setEscenaIdx(prev => {
          if (prev >= ESCENAS.length - 1) {
            setCorriendo(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2800);
    }
    return () => clearInterval(intervalRef.current);
  }, [corriendo]);

  function siguiente() {
    if (escenaIdx < ESCENAS.length - 1) setEscenaIdx(i => i + 1);
  }
  function anterior() {
    if (escenaIdx > 0) setEscenaIdx(i => i - 1);
  }
  function reiniciar() {
    clearInterval(intervalRef.current);
    setCorriendo(false);
    setEscenaIdx(0);
  }

  // ---- Render del carro SVG con animación según estado ----
  function CarroEscena({ estado, x, suspendido }) {
    const isMoving = estado === "corriendo";
    const isPonchado = estado === "ponchado";
    const isRemolcado = estado === "remolcado" || estado === "listo_boxes";
    const isTerminado = estado === "terminado";

    return (
      <g transform={`translate(${x}, 38)`}>
        {/* Sombra */}
        <ellipse cx="30" cy="32" rx={isMoving ? 28 : 20} ry="4" fill="rgba(0,0,0,0.25)" />

        {/* Humo de velocidad */}
        {isMoving && (
          <g opacity="0.5">
            <circle cx="-8" cy="20" r="5" fill="#9ca3af"><animate attributeName="cx" values="-8;-25" dur="0.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.5;0" dur="0.6s" repeatCount="indefinite"/></circle>
            <circle cx="-5" cy="24" r="3" fill="#9ca3af"><animate attributeName="cx" values="-5;-18" dur="0.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.4;0" dur="0.4s" repeatCount="indefinite"/></circle>
          </g>
        )}

        {/* Cuerpo del carro */}
        <rect x="5" y="14" width="50" height="12" rx="3"
          fill={isPonchado ? "#ef4444" : isRemolcado ? "#6b7280" : isTerminado ? "#fbbf24" : "#22c55e"} />
        <rect x="14" y="6" width="30" height="12" rx="4"
          fill={isPonchado ? "#dc2626" : isRemolcado ? "#4b5563" : isTerminado ? "#f59e0b" : "#16a34a"} />
        {/* Ventana */}
        <rect x="17" y="8" width="24" height="8" rx="2" fill="rgba(200,240,255,0.85)" />

        {/* Ruedas — la trasera ponchada si aplica */}
        <circle cx="15" cy="26" r="5" fill="#1f2937" />
        <circle cx="15" cy="26" r="2.5" fill={isPonchado || isRemolcado ? "#ef4444" : "#6b7280"} />
        {/* Rueda delantera - normal siempre */}
        <circle cx="45" cy="26" r="5" fill="#1f2937" />
        <circle cx="45" cy="26" r="2.5" fill="#6b7280" />

        {/* Llanta ponchada visual (aplastada) */}
        {(isPonchado || isRemolcado) && (
          <ellipse cx="15" cy="30" rx="7" ry="2.5" fill="#7f1d1d" opacity="0.7" />
        )}

        {/* Luces */}
        <rect x="52" y="17" width="4" height="4" rx="1" fill={isTerminado ? "#fef08a" : "#fef08a"} />
        <rect x="4" y="17" width="4" height="4" rx="1" fill="#fca5a5" />

        {/* Símbolo de suspendido (Z Z Z) */}
        {suspendido && (
          <g fill="#a78bfa" fontSize="9" fontWeight="bold">
            <text x="60" y="5">Z</text>
            <text x="68" y="0">Z</text>
            <text x="76" y="-4">Z</text>
          </g>
        )}

        {/* Bandera de meta */}
        {isTerminado && (
          <g>
            <line x1="65" y1="0" x2="65" y2="-20" stroke="#fff" strokeWidth="1.5"/>
            <rect x="65" y="-20" width="14" height="10" fill="none" stroke="#fff" strokeWidth="1"/>
            <rect x="65" y="-20" width="7" height="5" fill="#fff"/>
            <rect x="72" y="-15" width="7" height="5" fill="#fff"/>
          </g>
        )}

        {/* Vibración si está corriendo */}
        {isMoving && (
          <animateTransform attributeName="transform" type="translate"
            values={`${x},38; ${x},36; ${x},38`} dur="0.15s" repeatCount="indefinite" additive="replace"/>
        )}
      </g>
    );
  }

  // ---- Mecánico SVG ----
  function Mecanico({ llegando, x }) {
    return (
      <g transform={`translate(${x}, 30)`}>
        {/* Cuerpo */}
        <circle cx="0" cy="-12" r="6" fill="#fbbf24" /> {/* cabeza */}
        <rect x="-5" y="-6" width="10" height="14" rx="2" fill="#1d4ed8" /> {/* torso overol */}
        <line x1="-5" y1="8" x2="-7" y2="22" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round"/> {/* pierna izq */}
        <line x1="5" y1="8" x2="7" y2="22" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round"/> {/* pierna der */}
        {/* Llave de tuercas */}
        <line x1="6" y1="0" x2="16" y2="-8" stroke="#9ca3af" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="17" cy="-9" r="3" fill="none" stroke="#9ca3af" strokeWidth="2"/>
        {/* Texto */}
        <text x="-14" y="-22" fill="#fbbf24" fontSize="8" fontWeight="bold">🔧 Mecánico</text>
        {/* Animación de llegar corriendo */}
        {llegando && (
          <animateTransform attributeName="transform" type="translate"
            values={`${x + 40},30; ${x},30`} dur="1s" fill="freeze" additive="replace"/>
        )}
      </g>
    );
  }

  // Posición del carro en px dentro del SVG (el SVG mide 700px de ancho, carril es ~600px)
  const carroSVGx = 40 + (escena.carroX / 100) * 560;
  const mecanicoSVGx = carroSVGx + 60;

  return (
    <div style={{
      marginTop: "24px",
      background: "#0f172a",
      borderRadius: "16px",
      padding: "20px",
      border: "1px solid #334155",
    }}>
      {/* Título */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
        <h3 style={{ color: "#60a5fa", margin: 0, fontSize: "14px", letterSpacing: "2px", textTransform: "uppercase" }}>
          🏎️ Estados del Proceso — La Metáfora de la Carrera
        </h3>
        <span style={{
          background: escena.badge, color: "#fff",
          padding: "2px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "bold",
        }}>
          {escena.titulo}
        </span>
      </div>
      <p style={{ color: "#475569", fontSize: "11px", margin: "0 0 14px 0" }}>
        Paso {escenaIdx + 1} de {ESCENAS.length} — usa los botones para navegar
      </p>

      {/* Barra de progreso de pasos */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "16px" }}>
        {ESCENAS.map((e, i) => (
          <button
            key={e.id}
            onClick={() => { clearInterval(intervalRef.current); setCorriendo(false); setEscenaIdx(i); }}
            style={{
              flex: 1, height: "6px", borderRadius: "3px", border: "none", cursor: "pointer",
              background: i === escenaIdx ? escena.badge : i < escenaIdx ? "#334155" : "#1e293b",
              transition: "background 0.3s",
            }}
            title={e.titulo}
          />
        ))}
      </div>

      {/* Pista animada */}
      <div style={{ overflowX: "auto" }}>
        <svg width="700" height="100" style={{ display: "block", background: "#1e293b", borderRadius: "10px", minWidth: "500px" }}>
          {/* Asfalto */}
          <rect x="0" y="0" width="700" height="100" fill="#1f2937" rx="10"/>

          {/* Líneas de carretera */}
          {[140,210,280,350,420,490,560].map(x => (
            <rect key={x} x={x} y="46" width="30" height="4" rx="2" fill="#374151"/>
          ))}

          {/* Inicio */}
          <rect x="30" y="0" width="4" height="100"
            fill="url(#checker)" opacity="0.5"/>

          {/* Meta */}
          <rect x="655" y="0" width="6" height="100"
            fill="url(#checkerMeta)" opacity="0.8"/>
          <text x="645" y="14" fill="#fbbf24" fontSize="10" fontWeight="bold">META</text>

          {/* Zona de boxes (suspendido) */}
          {(escena.suspendido) && (
            <g>
              <rect x="160" y="55" width="120" height="40" rx="4" fill="#1e293b" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4,3"/>
              <text x="220" y="72" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">BOXES</text>
              <text x="220" y="84" textAnchor="middle" fill="#6d28d9" fontSize="8">(fuera de RAM)</text>
            </g>
          )}

          <defs>
            <pattern id="checker" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#fff"/><rect x="4" y="4" width="4" height="4" fill="#fff"/>
            </pattern>
            <pattern id="checkerMeta" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="5" height="5" fill="#fff"/><rect x="5" y="5" width="5" height="5" fill="#fff"/>
              <rect x="5" y="0" width="5" height="5" fill="#000"/><rect x="0" y="5" width="5" height="5" fill="#000"/>
            </pattern>
          </defs>

          {/* Carro */}
          <CarroEscena estado={escena.estado} x={carroSVGx - 30} suspendido={escena.suspendido} />

          {/* Mecánico */}
          {escena.mostrarMecanico && (
            <Mecanico llegando={escena.mecanicoLlegando} x={mecanicoSVGx} />
          )}

          {/* Texto de evento encima del carro si está ponchado */}
          {escena.estado === "ponchado" && (
            <g>
              <text x={carroSVGx} y="18" textAnchor="middle" fill="#ef4444" fontSize="13" fontWeight="bold">
                💥 ¡PONCHAZO!
              </text>
              <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite"/>
            </g>
          )}
        </svg>
      </div>

      {/* Descripción técnica + metáfora */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "14px" }}>
        {/* Lado técnico */}
        <div style={{
          background: "#0d1117", borderRadius: "10px", padding: "14px",
          border: `1px solid ${escena.badge}44`,
        }}>
          <p style={{ color: escena.badge, fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 6px 0", fontWeight: "bold" }}>
            💻 Qué pasa en el SO
          </p>
          <p style={{ color: "#cbd5e1", fontSize: "13px", margin: 0, lineHeight: 1.6 }}>
            {escena.descripcion}
          </p>
        </div>
        {/* Lado metáfora */}
        <div style={{
          background: "#0d1117", borderRadius: "10px", padding: "14px",
          border: "1px solid #374151",
        }}>
          <p style={{ color: "#fbbf24", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 6px 0", fontWeight: "bold" }}>
            🏎️ En la carrera
          </p>
          <p style={{ color: "#cbd5e1", fontSize: "13px", margin: 0, lineHeight: 1.6 }}>
            {escena.metafora}
          </p>
        </div>
      </div>

      {/* Diferencia entre Suspendido-Bloqueado y Suspendido-Listo */}
      {(escena.id === "suspendido_bloqueado" || escena.id === "suspendido_listo") && (
        <div style={{
          marginTop: "12px", background: "#1a0a2e", borderRadius: "10px", padding: "12px",
          border: "1px solid #7c3aed",
        }}>
          <p style={{ color: "#a78bfa", fontSize: "12px", fontWeight: "bold", margin: "0 0 6px 0" }}>
            📌 ¿Diferencia entre Suspendido-Bloqueado y Suspendido-Listo?
          </p>
          <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0, lineHeight: 1.6 }}>
            <strong style={{ color: "#ef4444" }}>Suspendido-Bloqueado</strong> = El carro está en boxes Y la pieza no ha llegado. Dos problemas a la vez: fuera de memoria RAM + esperando evento.<br/>
            <strong style={{ color: "#a78bfa" }}>Suspendido-Listo</strong> = La pieza llegó, el carro está reparado en boxes, PERO la pista está llena (no hay RAM libre). Solo un problema: esperar espacio en memoria.
          </p>
        </div>
      )}

      {/* Controles */}
      <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={anterior} disabled={escenaIdx === 0}
          style={{ background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: "8px", padding: "8px 16px", cursor: escenaIdx === 0 ? "not-allowed" : "pointer", opacity: escenaIdx === 0 ? 0.4 : 1 }}>
          ← Anterior
        </button>
        <button onClick={siguiente} disabled={escenaIdx === ESCENAS.length - 1}
          style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 16px", cursor: escenaIdx === ESCENAS.length - 1 ? "not-allowed" : "pointer", fontWeight: "bold", opacity: escenaIdx === ESCENAS.length - 1 ? 0.4 : 1 }}>
          Siguiente →
        </button>
        <button onClick={() => setCorriendo(c => !c)} disabled={escenaIdx === ESCENAS.length - 1}
          style={{ background: corriendo ? "#7f1d1d" : "#166534", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 16px", cursor: "pointer", fontWeight: "bold", opacity: escenaIdx === ESCENAS.length - 1 ? 0.4 : 1 }}>
          {corriendo ? "⏸ Pausar" : "▶ Auto"}
        </button>
        <button onClick={reiniciar}
          style={{ background: "#374151", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 16px", cursor: "pointer" }}>
          🔄 Reiniciar
        </button>

        {/* Indicador de estado actual */}
        <div style={{ marginLeft: "auto", display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {ESCENAS.map((e, i) => (
            <div key={e.id} style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: i === escenaIdx ? e.badge : "#1e293b",
              border: `1px solid ${i <= escenaIdx ? e.badge : "#334155"}`,
              transition: "all 0.3s",
            }} title={e.titulo} />
          ))}
        </div>
      </div>

      {/* Diagrama formal de estados (compacto, referencia) */}
      <details style={{ marginTop: "16px" }}>
        <summary style={{ color: "#64748b", fontSize: "12px", cursor: "pointer", userSelect: "none" }}>
          📐 Ver diagrama formal de estados (referencia)
        </summary>
        <div style={{ overflowX: "auto", marginTop: "10px" }}>
          <svg width="680" height="280" style={{ display: "block", margin: "0 auto" }}>
            <defs>
              <marker id="arrowFormal" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#4b5563" />
              </marker>
            </defs>
            {/* Nodos */}
            {[
              { id:"nuevo", label:"Nuevo", x:55, y:80, color:"#6366f1" },
              { id:"listo", label:"Listo", x:200, y:80, color:"#3b82f6" },
              { id:"ejecucion", label:"Ejecución", x:370, y:80, color:"#22c55e" },
              { id:"terminado", label:"Terminado", x:540, y:80, color:"#6b7280" },
              { id:"bloqueado", label:"Bloqueado", x:200, y:190, color:"#f59e0b" },
              { id:"susp_bloq", label:"Susp-Bloq", x:370, y:190, color:"#ef4444" },
              { id:"susp_listo", label:"Susp-Listo", x:370, y:260, color:"#a78bfa" },
            ].map(n => (
              <g key={n.id}>
                <ellipse cx={n.x} cy={n.y} rx="42" ry="20"
                  fill={n.id === escena.id || (n.id === "listo" && escena.id === "regreso_listo") ? n.color + "33" : "#1e293b"}
                  stroke={n.id === escena.id || (n.id === "listo" && escena.id === "regreso_listo") ? n.color : "#334155"}
                  strokeWidth={n.id === escena.id ? 2.5 : 1.5}/>
                <text x={n.x} y={n.y+1} textAnchor="middle" dominantBaseline="middle"
                  fill={n.id === escena.id || (n.id === "listo" && escena.id === "regreso_listo") ? n.color : "#64748b"}
                  fontSize="10" fontWeight="bold">{n.label}</text>
              </g>
            ))}
            {/* Flechas principales */}
            <line x1="97" y1="80" x2="155" y2="80" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrowFormal)"/>
            <text x="110" y="74" fill="#475569" fontSize="8">Admitir</text>
            <line x1="242" y1="80" x2="324" y2="80" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrowFormal)"/>
            <text x="258" y="74" fill="#475569" fontSize="8">Expedir</text>
            <line x1="416" y1="80" x2="494" y2="80" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrowFormal)"/>
            <text x="427" y="74" fill="#475569" fontSize="8">Salir</text>
            {/* Ejecución → Listo (fin de tiempo) */}
            <path d="M 370 62 Q 285 30 205 62" stroke="#4b5563" strokeWidth="1.5" fill="none" markerEnd="url(#arrowFormal)"/>
            <text x="270" y="38" fill="#475569" fontSize="8">Fin tiempo</text>
            {/* Ejecución → Bloqueado */}
            <path d="M 370 98 Q 320 155 245 185" stroke="#f59e0b" strokeWidth="1.5" fill="none" markerEnd="url(#arrowFormal)"/>
            <text x="335" y="148" fill="#f59e0b" fontSize="8">Bloquear</text>
            {/* Bloqueado → Listo */}
            <path d="M 195 172 Q 180 130 195 102" stroke="#4b5563" strokeWidth="1.5" fill="none" markerEnd="url(#arrowFormal)"/>
            <text x="148" y="140" fill="#475569" fontSize="8">Suceso</text>
            {/* Bloqueado → Susp-Bloq */}
            <line x1="242" y1="190" x2="325" y2="190" stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#arrowFormal)"/>
            <text x="255" y="184" fill="#ef4444" fontSize="8">Suspender</text>
            {/* Susp-Bloq → Susp-Listo */}
            <line x1="370" y1="210" x2="370" y2="241" stroke="#a78bfa" strokeWidth="1.5" markerEnd="url(#arrowFormal)"/>
            <text x="375" y="228" fill="#a78bfa" fontSize="8">Suceso</text>
            {/* Susp-Listo → Listo */}
            <path d="M 330 260 Q 220 255 205 208" stroke="#a78bfa" strokeWidth="1.5" fill="none" markerEnd="url(#arrowFormal)"/>
            <text x="230" y="268" fill="#a78bfa" fontSize="8">Activar</text>
            {/* Listo → Susp-Listo */}
            <path d="M 205 98 Q 210 200 328 255" stroke="#4b5563" strokeWidth="1" strokeDasharray="4,3" fill="none" markerEnd="url(#arrowFormal)"/>
            <text x="185" y="185" fill="#374151" fontSize="7">Suspender</text>
          </svg>
        </div>
      </details>
    </div>
  );
}


function generarProcesos(algoritmoId) {
  // Lista base de procesos — edita aquí los nombres si quieres
  const base = [
    { id: 1, nombre: "P1", color: "verde" },
    { id: 2, nombre: "P2", color: "rojo" },
    { id: 3, nombre: "P3", color: "amarillo" },
    { id: 4, nombre: "P4", color: "verde" },
    { id: 5, nombre: "P5", color: "rojo" },
  ];

  // Según el algoritmo, los ordenamos diferente
  let ordenados = [...base];
  if (algoritmoId === "prioridad") {
    // Rojo (alta prioridad) va primero
    ordenados.sort((a, b) => {
      const orden = { rojo: 0, amarillo: 1, verde: 2 };
      return orden[a.color] - orden[b.color];
    });
  } else if (algoritmoId === "sjf") {
    // Verde (cortos) van primero
    ordenados.sort((a, b) => {
      const orden = { verde: 0, amarillo: 1, rojo: 2 };
      return orden[a.color] - orden[b.color];
    });
  }

  return ordenados.map((p, i) => ({
    ...p,
    posicion: 3,           // Posición en la pista (0-100%)
    activo: false,
    terminado: false,
    tiempoCPU: 0,
    quantumsRestantes: COLORES_PROCESO[p.color].quantums,
    carrilY: i,
  }));
}


function Simulador({ algoritmo }) {
  const QUANTUM = 3; // Quantum para Round Robin — puedes cambiar este valor

  // Estado de los procesos en la simulación
  const [procesos, setProcesos] = useState(() => generarProcesos(algoritmo.id));
  const [paso, setPaso] = useState(0);              // Paso actual de la simulación
  const [corriendo, setCorriendo] = useState(false); // Si está en modo automático
  const [estadoDiagrama, setEstadoDiagrama] = useState("listo"); // Para el diagrama de estados
  const [log, setLog] = useState([]);               // Registro de eventos
  const [terminado, setTerminado] = useState(false);
  const intervalRef = useRef(null);

  // -------------------------------------------------------
  // Lógica de un paso de simulación
  // Esta es la parte más importante — aquí está la lógica de cada algoritmo
  // -------------------------------------------------------
  const ejecutarPaso = useCallback(() => {
    setProcesos(prev => {
      const nuevos = prev.map(p => ({ ...p })); // Copiamos para no mutar el estado
      const pendientes = nuevos.filter(p => !p.terminado);

      if (pendientes.length === 0) {
        setTerminado(true);
        setCorriendo(false);
        setEstadoDiagrama("terminado");
        return prev;
      }

      if (algoritmo.id === "roundrobin") {
        // ---- ROUND ROBIN ----
        // Tomamos el primero de la fila
        const actual = pendientes[0];
        const idx = nuevos.findIndex(p => p.id === actual.id);

        nuevos[idx].activo = true;
        nuevos[idx].tiempoCPU += QUANTUM;
        setEstadoDiagrama("ejecucion");
        setLog(l => [...l, `⚙️ ${actual.nombre} ejecuta por ${QUANTUM} quantum(s). Quedan: ${Math.max(0, nuevos[idx].quantumsRestantes - 1)} quantum(s)`]);

        if (nuevos[idx].quantumsRestantes <= 1) {
          // El proceso terminó
          nuevos[idx].posicion = 96;
          nuevos[idx].terminado = true;
          nuevos[idx].activo = false;
          setLog(l => [...l, `✅ ${actual.nombre} TERMINÓ`]);
          setEstadoDiagrama("terminado");
        } else {
          // El proceso regresa al final de la fila
          nuevos[idx].quantumsRestantes -= 1;
          nuevos[idx].posicion = Math.min(nuevos[idx].posicion + 30, 70); // Avanza un poco
          nuevos[idx].activo = false;
          setEstadoDiagrama("listo");
          setLog(l => [...l, `🔄 ${actual.nombre} regresa a la fila (le falta ${nuevos[idx].quantumsRestantes} quantum(s))`]);
          // Lo movemos al final de la cola de pendientes (simulado con posición)
        }

      } else {
        // ---- FIFO, PRIORIDAD, SJF, POLÍTICA ----
        // Tomamos el primer proceso que no ha terminado
        const actual = pendientes[0];
        const idx = nuevos.findIndex(p => p.id === actual.id);

        nuevos.forEach(p => p.activo = false); // Solo uno activo a la vez
        nuevos[idx].activo = true;
        nuevos[idx].posicion = Math.min(96, nuevos[idx].posicion + 30);
        nuevos[idx].tiempoCPU += 10;
        setEstadoDiagrama("ejecucion");
        setLog(l => [...l, `⚙️ Ejecutando ${actual.nombre} (${COLORES_PROCESO[actual.color].label})`]);

        if (nuevos[idx].posicion >= 96) {
          nuevos[idx].terminado = true;
          nuevos[idx].activo = false;
          setEstadoDiagrama("terminado");
          setLog(l => [...l, `✅ ${actual.nombre} TERMINÓ`]);
        }
      }

      return nuevos;
    });

    setPaso(p => p + 1);
  }, [algoritmo.id]);

  // -------------------------------------------------------
  // Control automático — avanza un paso cada 1.2 segundos
  // -------------------------------------------------------
  useEffect(() => {
    if (corriendo && !terminado) {
      intervalRef.current = setInterval(ejecutarPaso, 1200);
    }
    return () => clearInterval(intervalRef.current);
  }, [corriendo, terminado, ejecutarPaso]);

  // Resetear cuando cambia el algoritmo
  useEffect(() => {
    resetear();
  }, [algoritmo.id]);

  function resetear() {
    clearInterval(intervalRef.current);
    setProcesos(generarProcesos(algoritmo.id));
    setPaso(0);
    setCorriendo(false);
    setTerminado(false);
    setEstadoDiagrama("listo");
    setLog([]);
  }

  return (
    <div>
      {/* Pista de carreras */}
      <PistaCarreras
        procesos={procesos}
        titulo={`Pista de ejecución — ${algoritmo.nombreCompleto}`}
        cuantum={algoritmo.id === "roundrobin" ? QUANTUM : null}
      />

      {/* Controles de simulación */}
      <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
        {/* Botón paso a paso */}
        <button
          onClick={ejecutarPaso}
          disabled={terminado || corriendo}
          style={{
            background: "#1e40af", color: "#fff", border: "none", borderRadius: "8px",
            padding: "8px 18px", cursor: terminado ? "not-allowed" : "pointer",
            fontSize: "13px", fontWeight: "bold", opacity: (terminado || corriendo) ? 0.5 : 1,
          }}
        >
          ⏭ Siguiente paso
        </button>

        {/* Botón automático */}
        <button
          onClick={() => setCorriendo(c => !c)}
          disabled={terminado}
          style={{
            background: corriendo ? "#7f1d1d" : "#166534", color: "#fff", border: "none", borderRadius: "8px",
            padding: "8px 18px", cursor: terminado ? "not-allowed" : "pointer",
            fontSize: "13px", fontWeight: "bold", opacity: terminado ? 0.5 : 1,
          }}
        >
          {corriendo ? "⏸ Pausar" : "▶ Automático"}
        </button>

        {/* Botón reset */}
        <button
          onClick={resetear}
          style={{
            background: "#374151", color: "#fff", border: "none", borderRadius: "8px",
            padding: "8px 18px", cursor: "pointer", fontSize: "13px", fontWeight: "bold",
          }}
        >
          🔄 Reiniciar
        </button>

        {terminado && (
          <span style={{ color: "#4ade80", alignSelf: "center", fontSize: "13px", fontWeight: "bold" }}>
            🏁 ¡Todos los procesos terminaron!
          </span>
        )}
      </div>

      {/* Log de eventos */}
      <div style={{
        marginTop: "12px", background: "#0f172a", borderRadius: "8px", padding: "12px",
        border: "1px solid #334155", maxHeight: "120px", overflowY: "auto",
      }}>
        <p style={{ color: "#60a5fa", fontSize: "11px", margin: "0 0 6px 0", textTransform: "uppercase", letterSpacing: "1px" }}>
          Log del planificador
        </p>
        {log.length === 0 && <p style={{ color: "#475569", fontSize: "11px" }}>Presiona "Siguiente paso" o "Automático" para iniciar...</p>}
        {log.map((entry, i) => (
          <p key={i} style={{ color: "#94a3b8", fontSize: "11px", margin: "2px 0", fontFamily: "monospace" }}>
            [{String(i + 1).padStart(2, "0")}] {entry}
          </p>
        ))}
      </div>

      {/* PCB */}
      <TablaPCB procesos={procesos} />

      {/* Animación de estados del proceso con metáfora del carro ponchado */}
      <AnimacionCarroPonchado />
    </div>
  );
}

// ============================================================
// COMPONENTE: Página de inicio con los botones de algoritmos
// ============================================================
function PaginaInicio({ onSeleccionar }) {
  return (
    <div style={{
      minHeight: "100vh",
      width: "100%",
      background: "radial-gradient(ellipse at 20% 50%, #0f2027 0%, #203a43 50%, #2c5364 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      boxSizing: "border-box",
    }}>
      {/* Logo / Título */}
      <div style={{ textAlign: "center", marginBottom: "48px" }}>
        <div style={{ fontSize: "48px", marginBottom: "8px" }}>🖥️</div>
        <h1 style={{
          fontSize: "clamp(24px, 5vw, 42px)",
          fontWeight: 900,
          color: "#fff",
          margin: 0,
          letterSpacing: "-1px",
          textShadow: "0 2px 20px rgba(96,165,250,0.4)",
        }}>
          Algoritmos de Planificación
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "16px", marginTop: "8px" }}>
          Sistemas Operativos — Universidad Autónoma del Estado de Hidalgo
        </p>
        <p style={{ color: "#64748b", fontSize: "13px", marginTop: "4px" }}>
          Selecciona un algoritmo para ver su simulación interactiva
        </p>
      </div>

      {/* Grid de botones de algoritmos */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "16px",
        maxWidth: "900px",
        width: "100%",
      }}>
        {ALGORITMOS.map(alg => (
          <button
            key={alg.id}
            onClick={() => onSeleccionar(alg)}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: `1px solid rgba(255,255,255,0.1)`,
              borderRadius: "16px",
              padding: "24px 16px",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.2s ease",
              backdropFilter: "blur(10px)",
              outline: "none",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `rgba(${alg.color === "#60a5fa" ? "96,165,250" : alg.color === "#f59e0b" ? "245,158,11" : alg.color === "#34d399" ? "52,211,153" : alg.color === "#a78bfa" ? "167,139,250" : "248,113,113"},0.2)`;
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.3)`;
              e.currentTarget.style.borderColor = alg.color;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>{alg.icono}</div>
            <h3 style={{ color: alg.color, margin: "0 0 4px 0", fontSize: "16px", fontWeight: "bold" }}>{alg.nombre}</h3>
            <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0, lineHeight: 1.4 }}>{alg.nombreCompleto}</p>
          </button>
        ))}
      </div>

      {/* Leyenda de colores de procesos */}
      <div style={{
        marginTop: "40px",
        background: "rgba(255,255,255,0.05)",
        borderRadius: "12px",
        padding: "16px 24px",
        display: "flex",
        gap: "24px",
        flexWrap: "wrap",
        justifyContent: "center",
        border: "1px solid rgba(255,255,255,0.08)",
      }}>
        <p style={{ color: "#64748b", fontSize: "12px", width: "100%", textAlign: "center", margin: "0 0 8px 0" }}>
          🚗 Código de colores de los procesos:
        </p>
        {Object.entries(COLORES_PROCESO).map(([key, val]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "20px", height: "12px", borderRadius: "3px", background: val.bg, boxShadow: `0 0 8px ${val.bg}` }} />
            <span style={{ color: "#94a3b8", fontSize: "13px" }}>
              <strong style={{ color: val.bg }}>{val.label}</strong> — {val.quantums} quantum{val.quantums > 1 ? "s" : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE: Página de detalle de un algoritmo
// Muestra la explicación + simulador + PCB + diagrama
// ============================================================
function PaginaAlgoritmo({ algoritmo, onVolver }) {
  const [tabActiva, setTabActiva] = useState("simulacion"); // "explicacion" | "simulacion"

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d1117",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      color: "#e2e8f0",
    }}>
      {/* Header */}
      <header style={{
        background: "rgba(15,23,42,0.95)",
        borderBottom: "1px solid #1e293b",
        padding: "16px 24px",
        position: "sticky",
        top: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        gap: "16px",
        backdropFilter: "blur(10px)",
      }}>
        <button
          onClick={onVolver}
          style={{
            background: "#1e293b", color: "#94a3b8", border: "none",
            borderRadius: "8px", padding: "6px 14px", cursor: "pointer", fontSize: "13px",
          }}
        >
          ← Volver
        </button>
        <span style={{ fontSize: "24px" }}>{algoritmo.icono}</span>
        <div>
          <h2 style={{ margin: 0, color: algoritmo.color, fontSize: "18px" }}>{algoritmo.nombre}</h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: "12px" }}>{algoritmo.nombreCompleto}</p>
        </div>
      </header>

      {/* Contenido principal */}
      <main style={{ maxWidth: "860px", margin: "0 auto", padding: "24px 16px" }}>

        {/* Descripción rápida */}
        <div style={{
          background: `linear-gradient(135deg, rgba(${algoritmo.id === "fifo" ? "96,165,250" : algoritmo.id === "prioridad" ? "245,158,11" : algoritmo.id === "sjf" ? "52,211,153" : algoritmo.id === "roundrobin" ? "167,139,250" : "248,113,113"},0.15) 0%, transparent 100%)`,
          border: `1px solid ${algoritmo.color}33`,
          borderRadius: "12px",
          padding: "16px 20px",
          marginBottom: "20px",
        }}>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: "14px", lineHeight: 1.6 }}>
            {algoritmo.descripcion}
          </p>
        </div>

        {/* Tabs: Explicación / Simulación */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "20px", background: "#1e293b", padding: "4px", borderRadius: "10px", width: "fit-content" }}>
          {["explicacion", "simulacion"].map(tab => (
            <button
              key={tab}
              onClick={() => setTabActiva(tab)}
              style={{
                background: tabActiva === tab ? "#334155" : "transparent",
                color: tabActiva === tab ? "#fff" : "#64748b",
                border: "none", borderRadius: "7px",
                padding: "8px 20px", cursor: "pointer", fontSize: "13px", fontWeight: "bold",
              }}
            >
              {tab === "explicacion" ? "📖 Explicación" : "🎮 Simulación"}
            </button>
          ))}
        </div>

        {/* Tab: Explicación */}
        {tabActiva === "explicacion" && (
          <div style={{
            background: "#0f172a", borderRadius: "12px", padding: "20px",
            border: "1px solid #1e293b", lineHeight: 1.8,
          }}>
            {/* AQUÍ puedes agregar la información detallada de cada algoritmo */}
            {/* Por ahora muestra el texto de explicacion del objeto ALGORITMOS */}
            <p style={{ color: "#cbd5e1", fontSize: "14px", whiteSpace: "pre-line" }}>
              {algoritmo.explicacion}
            </p>
            <div style={{
              marginTop: "16px", padding: "12px", background: "#1e293b",
              borderRadius: "8px", border: "1px solid #334155"
            }}>
            </div>
          </div>
        )}

        {/* Tab: Simulación */}
        {tabActiva === "simulacion" && (
          <Simulador algoritmo={algoritmo} />
        )}
      </main>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL: App
// Controla qué página se muestra (inicio o detalle de algoritmo)
// ============================================================
export default function App() {
  // null = página de inicio, objeto = algoritmo seleccionado
  const [algoritmoSeleccionado, setAlgoritmoSeleccionado] = useState(null);

  if (algoritmoSeleccionado) {
    return (
      <PaginaAlgoritmo
        algoritmo={algoritmoSeleccionado}
        onVolver={() => setAlgoritmoSeleccionado(null)}
      />
    );
  }

  return <PaginaInicio onSeleccionar={setAlgoritmoSeleccionado} />;
}

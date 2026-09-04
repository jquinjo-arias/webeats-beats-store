"use client";
import { useState, useRef } from "react";
const beats = [
  {
    nombre: "Perreo Nocturno",
    genero: "Reggaeton",
    bpm: 96,
    duracion: "01:25",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 29.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 79.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 499.99 },
    ],
  },
  {
    nombre: "Tambó",
    genero: "Afrobeat",
    bpm: 104,
    duracion: "02:08",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 24.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 69.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 449.99 },
    ],
  },
  {
    nombre: "Dembow Sucio",
    genero: "Dembow",
    bpm: 110,
    duracion: "01:48",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    licencias: [
      { tipo: "MP3", detalle: "Hasta 1M streams", precio: 34.99 },
      { tipo: "WAV", detalle: "Hasta 5M streams", precio: 89.99 },
      { tipo: "Exclusiva", detalle: "Derechos completos", precio: 599.99 },
    ],
  },
];


export default function Home() {
  const [beatSonando, setBeatSonando] = useState(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [carrito, setCarrito] = useState([]);
  const [beatSeleccionado, setBeatSeleccionado] = useState(null);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  function manejarClick(beat) {
    if (beatSonando === beat.nombre) {
      audioRef.current.pause();
      setBeatSonando(null);
    } else {
      audioRef.current.src = beat.audio;
      audioRef.current.play();
      setBeatSonando(beat.nombre);
    }
  }
function agregarAlCarrito(beat, licencia) {
  const yaEstaEnCarrito = carrito.some(
    (item) => item.nombre === beat.nombre && item.tipo === licencia.tipo
  );
  if (yaEstaEnCarrito) {
    alert(`Ya tienes "${beat.nombre}" (${licencia.tipo}) en tu carrito`);
    return;
  }
  setCarrito([...carrito, { nombre: beat.nombre, tipo: licencia.tipo, precio: licencia.precio }]);
  setBeatSeleccionado(null);
}

function quitarDelCarrito(index) {
  const nuevoCarrito = carrito.filter((_, i) => i !== index);
  setCarrito(nuevoCarrito);
}
const total = carrito.reduce((acumulador, item) => acumulador + item.precio, 0);

  return (
    <main>
      <nav className="flex justify-between items-center px-10 py-6">
        <span className="font-display text-2x1 tracking-wide">
          MOSAR<span className="text-mango">BEATS</span>
        </span>
        <div className="flex gap-7 text-sm text-hueso-suave">
          <span>Catálogo</span>
          <span>Licencias</span>
          <span>Contacto</span>
<button
  onClick={() => setCarritoAbierto(!carritoAbierto)}
  className="text-hueso font-bold"
>
  🛒 {carrito.length}
</button>
        </div>
      </nav>

      <section className="px-10 py-16">
        <h1 className="font-display uppercase text-6xl leading-none">
          El ritmo que <br />
          <span className="text-hibisco">te mueve</span> primero.
        </h1>
      </section>

      <section className="px-10 py-16 bg-noche-fuerte">
        <h2 className="font-display uppercase text-3x1 mb-8">
          Beats destacados
        </h2>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-4 py-2 text-xs text-hueso-suave uppercase tracking-wide">
            <span>Título</span>
            <span>Duración</span>
            <span>BPM</span>
            <span>Género</span>
            <span></span>
          </div>

          {beats.map((beat) => (
            <div
              key={beat.nombre}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center gap-4 bg-[#1E0F16] rounded-xl px-4 py-3"
            >
              <span className="flex items-center gap-3">
                  <button
                    onClick={() => manejarClick(beat)}
                    className="w-8 h-8 rounded-full bg-hibisco/20 flex items-center justify-center text-sm shrink-0"
                  >
                    {beatSonando === beat.nombre ? "⏸" : "▶"}
                  </button>
                  
                {beat.nombre}
              </span>
              <span className="text-hueso-suave text-sm">{beat.duracion}</span>
              <span className="text-hueso-suave text-sm">{beat.bpm}</span>
              <span className="text-xs font-bold text-hibisco">
                {beat.genero.toUpperCase()}
              </span>
                <button
                  onClick={() => setBeatSeleccionado(beat)}
                  className="justify-self-end border border-hibisco text-hibisco text-sm font-bold px-4 py-1.5 rounded-full"
                >
                  Ver precios
                </button>
            </div>
          ))}
        </div>
      </section>
      {carritoAbierto && (
  <div className="fixed top-20 right-10 bg-noche border border-white/10 rounded-2xl p-5 w-80 z-50">
    <h3 className="font-display uppercase text-xl mb-4">Tu carrito</h3>

    {carrito.length === 0 ? (
      <p className="text-sm text-hueso-suave">Aún no has agregado nada.</p>
    ) : (
      
      <div className="flex flex-col gap-3">
        {carrito.map((item, index) => (
          <div key={index} className="flex justify-between items-center">
            <div>
              <p className="text-sm font-bold">{item.nombre}</p>
              <p className="text-xs text-hueso-suave">{item.tipo}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">${item.precio}</span>
              <button
                onClick={() => quitarDelCarrito(index)}
                className="text-hibisco text-xs"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
       )}
      {carrito.length > 0 && (
      <div className="border-t border-white/10 mt-4 pt-4 flex justify-between font-display text-lg">
        <span>Total</span>
        <span>${total.toFixed(2)}</span>
      </div>
    )}
  </div>
)}
      {beatSeleccionado && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-noche border border-white/10 rounded-2xl p-6 w-full max-w-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-display text-2xl uppercase">
          {beatSeleccionado.nombre}
        </h3>
        <button onClick={() => setBeatSeleccionado(null)} className="text-hueso-suave text-xl">
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {beatSeleccionado.licencias.map((licencia) => (
          <div
            key={licencia.tipo}
            className="flex justify-between items-center bg-[#1E0F16] rounded-xl px-4 py-3"
          >
            <div>
              <p className="font-bold">{licencia.tipo}</p>
              <p className="text-xs text-hueso-suave">{licencia.detalle}</p>
            </div>
                  <button
                    onClick={() => agregarAlCarrito(beatSeleccionado, licencia)}
                    className="bg-mango text-noche font-bold text-sm px-4 py-1.5 rounded-full"
                  >
                    ${licencia.precio}
                  </button>
          </div>
        ))}
      </div>
    </div>
  </div>
)}
      <audio ref={audioRef}></audio>
    </main>
  );
}
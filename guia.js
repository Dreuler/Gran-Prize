// Guía 2D para tu página. Uso: <script src="guia.js"></script> antes de </body>
(() => {
  // 1. CAMBIA ESTO: tus imágenes (PNG con fondo transparente) y tus textos.
  const IMG = {
    saluda: "img/saluda.png",
    habla: "img/habla.png",
    celebra: "img/celebra.png",
  };
  // destino = id de la sección de tu página (ej. <section id="pistas">)
  const PASOS = {
    inicio: { img: "saluda", texto: "¡Hola, piloto! ¿A dónde vamos?" },
    autos: { img: "habla", texto: "Este es el garaje. Mira los autos.", destino: "autos" },
    pistas: { img: "habla", texto: "Estas son las pistas.", destino: "pistas" },
    jugar: { img: "celebra", texto: "¡A correr!", destino: "jugar" },
  };
  const BOTONES = { autos: "Ver autos", pistas: "Ver pistas", jugar: "Jugar" };

  // 2. Desde aquí no necesitas cambiar nada.
  const css = document.createElement("style");
  css.textContent = `
    #guia{position:fixed;right:12px;bottom:0;z-index:9999;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font:1rem/1.4 "Atkinson Hyperlegible",system-ui,sans-serif}
    #guia-caja,#guia-avatar{pointer-events:auto}
    #guia-caja{width:min(280px,80vw);background:#fff;color:#14213d;border:3px solid #14213d;border-top:10px solid #e10600;border-radius:4px 16px 4px 16px;padding:12px}
    #guia[hidden],#guia-caja[hidden]{display:none}
    @media(max-width:700px){#guia #guia-avatar img{width:72px}}
    #guia-caja p{margin:0 0 10px;color:inherit}
    #guia button{cursor:pointer;font:inherit}
    #guia-caja button{margin:0 6px 6px 0;padding:8px 12px;background:#ffd60a;color:#14213d;border:2px solid #14213d;border-radius:6px}
    #guia-avatar{background:none;border:0;padding:0}
    #guia-avatar img{width:clamp(110px,14vw,190px);height:auto;display:block}
    #guia-avatar img.cambia{animation:guia-salto .35s ease-out}
    @keyframes guia-salto{40%{transform:translateY(-10px)}}
    #guia-avatar{overflow:hidden}`;
  document.head.append(css);

  const raiz = document.createElement("div");
  raiz.id = "guia";
  raiz.innerHTML = `
    <div id="guia-caja"><p aria-live="polite"></p><div></div></div>
    <button id="guia-avatar" aria-label="Abrir o cerrar guía" aria-expanded="true" aria-controls="guia-caja"><img alt="" width="480" height="470"></button>`;
  document.body.append(raiz);

  const caja = raiz.querySelector("#guia-caja");
  const texto = caja.querySelector("p");
  const avatar = raiz.querySelector("img");

  function mostrar(clave) {
    const paso = PASOS[clave];
    texto.textContent = paso.texto;
    avatar.src = IMG[paso.img];
    avatar.classList.remove("cambia");
    void avatar.offsetWidth; // reinicia el saltito
    avatar.classList.add("cambia");
    const seccion = document.getElementById(paso.destino);
    if (!seccion) return;
    // Si estás en otra página (Planes, Configuración…), primero vuelve a Inicio
    if (seccion.closest("[hidden]")) location.hash = paso.destino;
    else seccion.scrollIntoView({ behavior: document.body.classList.contains("quieto") ? "auto" : "smooth" });
  }

  for (const [clave, nombre] of Object.entries(BOTONES)) {
    const b = document.createElement("button");
    b.textContent = nombre;
    b.onclick = () => {
      mostrar(clave);
      recoger(5000);
    };
    caja.lastElementChild.append(b);
  }
  const boton = raiz.querySelector("#guia-avatar");
  const abrir = (si) => {
    caja.hidden = !si;
    boton.setAttribute("aria-expanded", si);
    clearTimeout(reloj);
  };
  // Se recoge sola para no tapar la página, salvo que el ratón esté encima
  let reloj;
  function recoger(ms) {
    clearTimeout(reloj);
    reloj = setTimeout(() => {
      if (caja.matches(":hover")) return recoger(2000);
      if (caja.contains(document.activeElement)) boton.focus({ preventScroll: true });
      abrir(false);
    }, ms);
  }
  boton.onclick = () => abrir(caja.hidden);
  // Solo aparece en Inicio, y se puede ocultar aquí o en Configuración
  const ajuste = document.getElementById("verguia");
  let visible = true;
  try { visible = localStorage.getItem("gpn-guia") !== "no"; } catch (e) {}
  function colocar() {
    raiz.hidden = !visible || document.getElementById("inicio").hidden;
    ajuste?.setAttribute("aria-pressed", visible);
  }
  function verGuia(si) {
    visible = si;
    try { localStorage.setItem("gpn-guia", si ? "si" : "no"); } catch (e) {}
    colocar();
  }
  const ocultar = document.createElement("button");
  ocultar.textContent = "Ocultar guía";
  ocultar.onclick = () => verGuia(false);
  caja.lastElementChild.append(ocultar);
  if (ajuste) ajuste.onclick = () => verGuia(!visible);
  new MutationObserver(colocar).observe(document.getElementById("inicio"), { attributes: true, attributeFilter: ["hidden"] });
  colocar();
  if (innerWidth < 700) abrir(false); // en el celular empieza cerrada para no tapar la página
  else recoger(9000);
  for (const src of Object.values(IMG)) new Image().src = src; // para que cambien sin parpadeo

  mostrar("inicio");
})();

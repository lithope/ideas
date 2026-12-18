const tarjetas = document.querySelectorAll(".tarjeta");

tarjetas.forEach(iniciarTarjeta);

function iniciarTarjeta(tarjeta) {
  const canvas = tarjeta.querySelector(".raspa");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let raspando = false;
  let revelada = false;

  // Dibuja la capa plateada
  function pintarCapa() {
    canvas.width = tarjeta.clientWidth;
    canvas.height = tarjeta.clientHeight;
    revelada = false;
    canvas.classList.remove("revelada");

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#c9c9c9");
    grad.addColorStop(0.5, "#f1f1f1");
    grad.addColorStop(1, "#a8a8a8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#666";
    ctx.font = "bold 22px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎁 ¡RASPA AQUÍ! 🎁", canvas.width / 2, canvas.height / 2);
  }

  // Borra la capa donde pasa el mouse
  function raspar(e) {
    if (!raspando || revelada) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Calcula qué porcentaje ya fue raspado
  function porcentajeRaspado() {
    const datos = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentes = 0;
    let total = 0;
    for (let i = 3; i < datos.length; i += 16) { // revisa 1 de cada 4 píxeles
      total++;
      if (datos[i] === 0) transparentes++;
    }
    return (transparentes / total) * 100;
  }

  function revelar() {
    revelada = true;
    canvas.classList.add("revelada");
    tarjeta.classList.add("ganada");
    setTimeout(() => tarjeta.classList.remove("ganada"), 500);
  }

  canvas.addEventListener("pointerdown", (e) => {
    raspando = true;
    canvas.setPointerCapture(e.pointerId);
    raspar(e);
  });

  canvas.addEventListener("pointermove", raspar);

  canvas.addEventListener("pointerup", () => {
    raspando = false;
    if (!revelada && porcentajeRaspado() > 50) revelar();
  });

  // Permite reiniciar desde afuera
  tarjeta.reiniciar = pintarCapa;

  pintarCapa();
}

// Botón para volver a cubrir todas las tarjetas
document.getElementById("reiniciar").addEventListener("click", () => {
  tarjetas.forEach((t) => t.reiniciar());
});
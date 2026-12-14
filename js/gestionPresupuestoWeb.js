import * as gestionP from "./gestionPresupuesto.js";

function mostrarDatoEnId(idElemento, valor)
{
    let elemento = document.getElementById(idElemento);
    elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto)
{
    let elemento = document.getElementById(idElemento);

    let divGasto = document.createElement("div");
    divGasto.className = "gasto";


    let divDescripcion = document.createElement("div");
    divDescripcion.className = "gasto-descripcion";
    divDescripcion.textContent = gasto.descripcion;
    divGasto.appendChild(divDescripcion);

    let divFecha = document.createElement("div");
    divFecha.className = "gasto-fecha";
    let fechaObj = new Date(gasto.fecha);
    divFecha.textContent = fechaObj.toLocaleDateString('es-ES');
    divGasto.appendChild(divFecha);

    let divValor = document.createElement("div");
    divValor.className = "gasto-valor";
    divValor.textContent = gasto.valor;
    divGasto.appendChild(divValor);

    let divEtiquetas = document.createElement("div");
    divEtiquetas.className = "gasto-etiquetas";
    divGasto.appendChild(divEtiquetas);

    if (gasto.etiquetas) {
        for (let i = 0; i < gasto.etiquetas.length; i++) {
            let etiqueta = gasto.etiquetas[i];
            
            let spanEtiqueta = document.createElement("span");
            spanEtiqueta.className = "gasto-etiquetas-etiqueta";
            spanEtiqueta.textContent = etiqueta;

            let manejadorBorrarEtiqueta = new BorrarEtiquetasHandle();
            manejadorBorrarEtiqueta.gasto = gasto;
            manejadorBorrarEtiqueta.etiqueta = etiqueta;
            spanEtiqueta.addEventListener("click", manejadorBorrarEtiqueta);

            divEtiquetas.appendChild(spanEtiqueta);
        }
    }

    let btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "gasto-editar";
    btnEditar.textContent = "Editar";

    let manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    btnEditar.addEventListener("click", manejadorEditar);

    divGasto.appendChild(btnEditar);

    let btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "gasto-borrar";
    btnBorrar.textContent = "Borrar";

    let manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    btnBorrar.addEventListener("click", manejadorBorrar);

    let btnEditarForm = document.createElement("button");
    btnEditarForm.type = "button";
    btnEditarForm.className = "gasto-editar-formulario";
    btnEditarForm.textContent = "Editar (con formulario)";

    let manejadorEditarForm = new EditarHandleFormulario();
    manejadorEditarForm.gasto = gasto;
    btnEditarForm.addEventListener("click", manejadorEditarForm);


    divGasto.appendChild(btnBorrar);
    divGasto.appendChild(btnEditarForm);

    elemento.appendChild(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo)
{
    let elemento = document.getElementById(idElemento);
    

    let divAgrup = document.createElement("div");
    divAgrup.className = "agrupacion";

    let h1Periodo = document.createElement("h1");
    h1Periodo.textContent = `Gastos agrupados por ${periodo}`;

    divAgrup.appendChild(h1Periodo);

    for (let clave in agrup) {
        let valor = agrup[clave]; 

        let divDato = document.createElement("div");
        divDato.className = "agrupacion-dato";

        let spanClave = document.createElement("span");
        spanClave.className = "agrupacion-dato-clave";
        spanClave.textContent = clave + " - ";
        divDato.appendChild(spanClave);

        let spanValor = document.createElement("span");
        spanValor.className = "agrupacion-dato-valor";
        spanValor.textContent = `${Number(valor).toFixed(2)} €`;
        divDato.appendChild(spanValor);

        divAgrup.appendChild(divDato);
    }

    elemento.appendChild(divAgrup);
}

function repintar()
{
    mostrarDatoEnId("presupuesto", gestionP.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gestionP.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gestionP.calcularBalance());
    
    let listadoGastos = document.getElementById("listado-gastos-completo");
    listadoGastos.innerHTML = "";

    let listaGastos = gestionP.listarGastos();
    for(let i = 0; i < listaGastos.length; i++)
    {
        mostrarGastoWeb("listado-gastos-completo", listaGastos[i]);
    }
}

function actualizarPresupuestoWeb()
{
    let presupuesto = parseFloat(prompt("Introduzca un presupuesto"));
    if(!Number.isNaN(presupuesto))
    {
        gestionP.actualizarPresupuesto(presupuesto);
        repintar();
    }
}

let btnActualizarPresupuesto = document.getElementById("actualizarpresupuesto");
btnActualizarPresupuesto.addEventListener("click", actualizarPresupuestoWeb);

function nuevoGastoWeb()
{
    let descripcion = prompt("Introduzca la descripcion del gasto: ");
    let valor = parseFloat(prompt("Introduzca el valor del gato"));

    let fecha = prompt("Introduzca la fecha del gasto");
    let fechaObj = new Date(fecha);

    let etiquetasTxt = prompt("Introduce las etiquetass del gasto separadas por comas");
    let etiquetas = etiquetasTxt.split(",");

    let gasto = new gestionP.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestionP.anyadirGasto(gasto);

    repintar();
}

let btnAnyadirGasto = document.getElementById("anyadirgasto");
btnAnyadirGasto.addEventListener("click", nuevoGastoWeb);

function EditarHandle() {
  this.handleEvent = function (evento) {
    let nuevaDescripcion = prompt(
      "Introduce la nueva descripción del gasto:",
      this.gasto.descripcion
    );
    let nuevoValorTexto = prompt(
      "Introduce el nuevo valor del gasto:",
      this.gasto.valor
    );
    let nuevaFecha = prompt(
      "Introduce la nueva fecha (yyyy-mm-dd):",
      this.gasto.fecha
    );
    let nuevasEtiquetasTexto = prompt(
      "Introduce las etiquetas separadas por comas (ej. etiqueta1,etiqueta2,etiqueta3):",
      this.gasto.etiquetas.join(",")
    );

    let nuevoValor = Number(nuevoValorTexto);

    let nuevasEtiquetas = nuevasEtiquetasTexto.split(",");

    this.gasto.actualizarDescripcion(nuevaDescripcion);
    this.gasto.actualizarValor(nuevoValor);
    this.gasto.actualizarFecha(nuevaFecha);
    this.gasto.anyadirEtiquetas(...nuevasEtiquetas);

    repintar();
  };
}

function BorrarHandle() {
  this.handleEvent = function (evento) {
    gestionP.borrarGasto(this.gasto.id);
    repintar();
  };
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function (evento) {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

function EditarSubmitHandle() {
  this.handleEvent = function (event) {
    event.preventDefault();
    let form = event.currentTarget;

    let nuevaDescripcion = form.elements.descripcion.value.trim();
    let nuevoValor = parseFloat(form.elements.valor.value);
    let nuevaFecha = form.elements.fecha.value;
    let nuevasEtiquetas = form.elements.etiquetas.value.split(",");

    this.gasto.actualizarDescripcion(nuevaDescripcion);
    this.gasto.actualizarValor(nuevoValor);
    this.gasto.actualizarFecha(nuevaFecha);
    this.gasto.anyadirEtiquetas(...nuevasEtiquetas);

    repintar();
  };
}

function EditarHandleFormulario() {
  this.handleEvent = function (event) {
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector("form");

    // Rellenar los campos con los datos actuales de this.gasto
    formulario.elements.descripcion.value = this.gasto.descripcion;
    formulario.elements.valor.value = this.gasto.valor;
    formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().substring(0, 10);
    formulario.elements.etiquetas.value = this.gasto.etiquetas.join(",");

    let botonEditarForm = event.currentTarget;

    // Objeto manejador para el evento submit
    let manejadorSubmit = new EditarSubmitHandle();
    manejadorSubmit.gasto = this.gasto;
    formulario.addEventListener("submit", manejadorSubmit);

    // Objeto manejador para el botón Cancelar (reutilizando ManejadorCancelar)
    let botonCancelar = formulario.querySelector("button.cancelar");
    let manejadorCancelar = new ManejadorCancelar();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.botonAnyadir = botonEditarForm;
    botonCancelar.addEventListener("click", manejadorCancelar);

    // Desactivar el botón Editar y mostrar el formulario dentro del div del gasto
    botonEditarForm.disabled = true;
    botonEditarForm.parentElement.appendChild(plantillaFormulario);
  };
}

function enviarFormularioGasto(event) {
  event.preventDefault();
  let form = event.currentTarget;

  let descripcion = form.elements.descripcion.value.trim();
  let valor = parseFloat(form.elements.valor.value);
  let fecha = form.elements.fecha.value;
  let etiquetas = form.elements.etiquetas.value.split(",");

  let gasto1 = new gestionP.CrearGasto(descripcion, valor, fecha, ...etiquetas);
  gestionP.anyadirGasto(gasto1);
  repintar();

  let botonAnyadir = document.getElementById("anyadirgasto-formulario");
  botonAnyadir.removeAttribute("disabled");
}

function ManejadorCancelar() {
  this.handleEvent = function (event) {
    this.formulario.remove();
    this.botonAnyadir.removeAttribute("disabled");
  };
}

function nuevoGastoWebFormulario() {
  let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
  let formulario = plantillaFormulario.querySelector("form");

  formulario.addEventListener("submit", enviarFormularioGasto);

  let botonAnyadir = document.getElementById("anyadirgasto-formulario");
  let botonCancelar = formulario.querySelector("button.cancelar");

  let manejadorCancelar = new ManejadorCancelar();
  manejadorCancelar.formulario = formulario;
  manejadorCancelar.botonAnyadir = botonAnyadir;

  botonCancelar.addEventListener("click", manejadorCancelar);

  botonAnyadir.disabled = true;

  document.getElementById("controlesprincipales").appendChild(plantillaFormulario);
}
let btnAnyadirGastoFormulario = document.getElementById("anyadirgasto-formulario");
if (btnAnyadirGastoFormulario) {
  btnAnyadirGastoFormulario.addEventListener("click", nuevoGastoWebFormulario);
}

export{
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
}
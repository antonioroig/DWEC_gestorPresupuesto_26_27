import * as gestionPresupuesto from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor) {
    document.getElementById(idElemento).textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto) {
    let contenedor = document.getElementById(idElemento);

    let divGasto = document.createElement("div");
    divGasto.className = "gasto";

    let divDescripcion = document.createElement("div");
    divDescripcion.className = "gasto-descripcion";
    divDescripcion.textContent = gasto.descripcion;
    divGasto.appendChild(divDescripcion);

    let divFecha = document.createElement("div");
    divFecha.className = "gasto-fecha";
    divFecha.textContent = new Date(gasto.fecha).toLocaleDateString();
    divGasto.appendChild(divFecha);

    let divValor = document.createElement("div");
    divValor.className = "gasto-valor";
    divValor.textContent = gasto.valor;
    divGasto.appendChild(divValor);

    let divEtiquetas = document.createElement("div");
    divEtiquetas.className = "gasto-etiquetas";

    for (let etiqueta of gasto.etiquetas) {
        let spanEtiqueta = document.createElement("span");
        spanEtiqueta.className = "gasto-etiquetas-etiqueta";
        spanEtiqueta.textContent = etiqueta;

        let handleBorrarEtiqueta = new BorrarEtiquetasHandle();
        handleBorrarEtiqueta.gasto = gasto;
        handleBorrarEtiqueta.etiqueta = etiqueta;
        spanEtiqueta.addEventListener("click", handleBorrarEtiqueta);

        divEtiquetas.appendChild(spanEtiqueta);
    }
    divGasto.appendChild(divEtiquetas);

    let btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "gasto-editar";
    btnEditar.textContent = "Editar";

    let handleEditar = new EditarHandle();
    handleEditar.gasto = gasto;
    btnEditar.addEventListener("click", handleEditar);
    divGasto.appendChild(btnEditar);

    let btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "gasto-borrar";
    btnBorrar.textContent = "Borrar";

    let handleBorrar = new BorrarHandle();
    handleBorrar.gasto = gasto;
    btnBorrar.addEventListener("click", handleBorrar);
    divGasto.appendChild(btnBorrar);

    let btnEditarForm = document.createElement("button");
    btnEditarForm.type = "button";
    btnEditarForm.className = "gasto-editar-formulario";
    btnEditarForm.textContent = "Editar (formulario)";

    let handleEditarForm = new EditarHandleFormulario();
    handleEditarForm.gasto = gasto;
    btnEditarForm.addEventListener("click", handleEditarForm);
    divGasto.appendChild(btnEditarForm);

    contenedor.appendChild(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    const nombres = { mes: "mes", dia: "día", anyo: "año" };

    let contenedor = document.getElementById(idElemento);

    let agrupacion = document.createElement("div");
    agrupacion.classList.add("agrupacion");

    let titulo = document.createElement("h1");
    titulo.textContent = "Gastos agrupados por " + nombres[periodo];
    agrupacion.appendChild(titulo);

    for (const [clave, valor] of Object.entries(agrup)) {
        let dato = document.createElement("div");
        dato.classList.add("agrupacion-dato");

        let spanClave = document.createElement("span");
        spanClave.classList.add("agrupacion-dato-clave");
        spanClave.textContent = clave;

        let spanValor = document.createElement("span");
        spanValor.classList.add("agrupacion-dato-valor");
        spanValor.textContent = valor;

        dato.appendChild(spanClave);
        dato.appendChild(spanValor);

        agrupacion.appendChild(dato);
    }

    contenedor.appendChild(agrupacion);
}

function repintar() {
    mostrarDatoEnId("presupuesto", gestionPresupuesto.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gestionPresupuesto.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gestionPresupuesto.calcularBalance());

    let divListado = document.getElementById("listado-gastos-completo");
    divListado.innerHTML = "";

    let listaGastos = gestionPresupuesto.listarGastos();
    for (let gasto of listaGastos) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

function actualizarPresupuestoWeb() {
    let nuevoPresupuestoStr = prompt("Introduce el nuevo presupuesto:");
    let nuevoPresupuesto = Number(nuevoPresupuestoStr);
    gestionPresupuesto.actualizarPresupuesto(nuevoPresupuesto);
    repintar();
}

let btnActualizarPresupuesto = document.getElementById("actualizarpresupuesto");
if (btnActualizarPresupuesto) {
    btnActualizarPresupuesto.addEventListener("click", actualizarPresupuestoWeb);
}

function nuevoGastoWeb() {
    let descripcion = prompt("Introduce la descripción del gasto:");
    let valorStr = prompt("Introduce el valor del gasto:");
    let fecha = prompt("Introduce la fecha del gasto (yyyy-mm-dd):");
    let etiquetasStr = prompt("Introduce las etiquetas separadas por comas:");

    let valor = Number(valorStr);
    let etiquetas = etiquetasStr ? etiquetasStr.split(",") : [];

    let nuevoGasto = new gestionPresupuesto.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestionPresupuesto.anyadirGasto(nuevoGasto);
    repintar();
}

let btnAnyadirGasto = document.getElementById("anyadirgasto");
if (btnAnyadirGasto) {
    btnAnyadirGasto.addEventListener("click", nuevoGastoWeb);
}

function EditarHandle() {
    this.handleEvent = function (event) {
        let descripcion = prompt("Introduce la nueva descripción:", this.gasto.descripcion);
        let valorStr = prompt("Introduce el nuevo valor:", this.gasto.valor);
        let fecha = prompt("Introduce la nueva fecha (yyyy-mm-dd):", new Date(this.gasto.fecha).toISOString().slice(0, 10));
        let etiquetasStr = prompt("Introduce las nuevas etiquetas separadas por comas:", this.gasto.etiquetas.join(","));

        let valor = Number(valorStr);
        let etiquetas = etiquetasStr ? etiquetasStr.split(",") : [];

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

function BorrarHandle() {
    this.handleEvent = function (event) {
        gestionPresupuesto.borrarGasto(this.gasto.id);
        repintar();
    };
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function (event) {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

function CancelarFormularioHandle() {
    this.handleEvent = function (event) {
        this.formulario.remove();
        this.botonAbrir.removeAttribute("disabled");
    };
}

function nuevoGastoWebFormulario(event) {
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector("form");

    formulario.addEventListener("submit", function (e) {
        e.preventDefault();

        let form = e.currentTarget;
        let descripcion = form.elements.descripcion.value;
        let valor = Number(form.elements.valor.value);
        let fecha = form.elements.fecha.value;
        let etiquetasStr = form.elements.etiquetas.value;
        let etiquetas = etiquetasStr ? etiquetasStr.split(",") : [];

        let nuevoGasto = new gestionPresupuesto.CrearGasto(descripcion, valor, fecha, ...etiquetas);
        gestionPresupuesto.anyadirGasto(nuevoGasto);

        repintar();
        document.getElementById("anyadirgasto-formulario").removeAttribute("disabled");
        form.remove();
    });

    let btnCancelar = formulario.querySelector("button.cancelar");
    let handleCancelar = new CancelarFormularioHandle();
    handleCancelar.formulario = formulario;
    handleCancelar.botonAbrir = event.currentTarget;
    btnCancelar.addEventListener("click", handleCancelar);

    event.currentTarget.setAttribute("disabled", "");
    document.getElementById("controlesprincipales").appendChild(plantillaFormulario);
}

let btnAnyadirGastoForm = document.getElementById("anyadirgasto-formulario");
if (btnAnyadirGastoForm) {
    btnAnyadirGastoForm.addEventListener("click", nuevoGastoWebFormulario);
}

function SubmitEditarHandle() {
    this.handleEvent = function (event) {
        event.preventDefault();

        let form = event.currentTarget;
        let descripcion = form.elements.descripcion.value;
        let valor = Number(form.elements.valor.value);
        let fecha = form.elements.fecha.value;
        let etiquetasStr = form.elements.etiquetas.value;
        let etiquetas = etiquetasStr ? etiquetasStr.split(",") : [];

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

function EditarHandleFormulario() {
    this.handleEvent = function (event) {
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector("form");

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().slice(0, 10);
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(",");

        let handleSubmit = new SubmitEditarHandle();
        handleSubmit.gasto = this.gasto;
        formulario.addEventListener("submit", handleSubmit);

        let btnCancelar = formulario.querySelector("button.cancelar");
        let handleCancelar = new CancelarFormularioHandle();
        handleCancelar.formulario = formulario;
        handleCancelar.botonAbrir = event.currentTarget;
        btnCancelar.addEventListener("click", handleCancelar);

        event.currentTarget.setAttribute("disabled", "");
        event.currentTarget.parentElement.appendChild(plantillaFormulario);
    };
}

export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb,
    repintar,
    actualizarPresupuestoWeb,
    nuevoGastoWeb,
    EditarHandle,
    BorrarHandle,
    BorrarEtiquetasHandle,
    nuevoGastoWebFormulario,
    EditarHandleFormulario
};
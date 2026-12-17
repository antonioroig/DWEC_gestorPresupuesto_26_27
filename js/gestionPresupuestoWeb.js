import * as gestion from "./gestionPresupuesto.js";

function mostrarDatoEnId(idElemento, valor) {
    const elemento = document.getElementById(idElemento);
    elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto) {
    const destino = document.getElementById(idElemento);

    const contenedor = document.createElement("div");
    contenedor.classList.add("gasto");

    const descripcion = document.createElement("div");
    descripcion.classList.add("gasto-descripcion");
    descripcion.textContent = gasto.descripcion;

    const fecha = document.createElement("div");
    fecha.classList.add("gasto-fecha");
    fecha.textContent = new Date(gasto.fecha).toLocaleString();

    const valor = document.createElement("div");
    valor.classList.add("gasto-valor");
    valor.textContent = gasto.valor;

    const etiquetas = document.createElement("div");
    etiquetas.classList.add("gasto-etiquetas");

    for (const etiqueta of gasto.etiquetas) {
        const span = document.createElement("span");
        span.classList.add("gasto-etiquetas-etiqueta");
        span.textContent = etiqueta;

        const borrarEtiquetas = new BorrarEtiquetasHandle();
        borrarEtiquetas.gasto = gasto;
        borrarEtiquetas.etiqueta = etiqueta;
        span.addEventListener("click", borrarEtiquetas);

        etiquetas.append(span);
    }

    const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.classList.add("gasto-editar");
    botonEditar.textContent = "Editar";
    const editar = new EditarHandle();
    editar.gasto = gasto;
    botonEditar.addEventListener("click", editar);

    const botonBorrar = document.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.classList.add("gasto-borrar");
    botonBorrar.textContent = "Borrar";
    const borrar = new BorrarHandle();
    borrar.gasto = gasto;
    botonBorrar.addEventListener("click", borrar);

    const botonEditarFormulario = document.createElement("button");
    botonEditarFormulario.type = "button";
    botonEditarFormulario.classList.add("gasto-editar-formulario");
    botonEditarFormulario.textContent = "Editar (formulario)";
    const editarFormulario = new EditarHandleFormulario();
    editarFormulario.gasto = gasto;
    botonEditarFormulario.addEventListener("click", editarFormulario);

    contenedor.append(descripcion, fecha, valor, etiquetas, botonEditar, botonBorrar, botonEditarFormulario);
    destino.append(contenedor);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    const destino = document.getElementById(idElemento);

    const contenedor = document.createElement("div");
    contenedor.classList.add("agrupacion");

    let nombrePeriodo = periodo;

    if (periodo === "dia") {
        nombrePeriodo = "día";
    } else if (periodo === "anyo") {
        nombrePeriodo = "año";
    }

    const titulo = document.createElement("h1");
    titulo.textContent = "Gastos agrupados por " + nombrePeriodo;
    contenedor.append(titulo);

    for (const clave of Object.keys(agrup)) {
        const dato = document.createElement("div");
        dato.classList.add("agrupacion-dato");

        const periodoTexto = document.createElement("span");
        periodoTexto.classList.add("agrupacion-dato-clave");
        periodoTexto.textContent = clave;

        const valor = document.createElement("span");
        valor.classList.add("agrupacion-dato-valor");
        valor.textContent = agrup[clave];

        dato.append(periodoTexto, valor);
        contenedor.append(dato);
    }

    destino.append(contenedor);
}

function repintar() {
    mostrarDatoEnId("presupuesto", gestion.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gestion.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gestion.calcularBalance());

    document.getElementById("listado-gastos-completo").innerHTML = "";

    for (const gasto of gestion.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

function actualizarPresupuestoWeb() {
    const respuesta = prompt("Introduce un presupuesto:");
    const presupuesto = parseFloat(respuesta);
    gestion.actualizarPresupuesto(presupuesto);
    repintar();
}

document
    .getElementById("actualizarpresupuesto")
    .addEventListener("click", actualizarPresupuestoWeb);

function nuevoGastoWeb() {
    const descripcion = prompt("Descripción del gasto:");
    const valor = parseFloat(prompt("Valor del gasto:"));
    const fecha = prompt("Fecha del gasto (yyyy-mm-dd):");
    const etiquetas = prompt("Etiquetas (separadas por comas):").split(",");

    const gasto = new gestion.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestion.anyadirGasto(gasto);
    repintar();
}

document
    .getElementById("anyadirgasto")
    .addEventListener("click", nuevoGastoWeb);

function enviarGastoFormulario(event) {
    event.preventDefault();

    const formulario = event.currentTarget;

    const descripcion = formulario.elements.descripcion.value;
    const valor = parseFloat(formulario.elements.valor.value);
    const fecha = formulario.elements.fecha.value;
    const etiquetas = formulario.elements.etiquetas.value.split(",");

    const gasto = new gestion.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestion.anyadirGasto(gasto);
    repintar();

    formulario.remove();
    document.getElementById("anyadirgasto-formulario").removeAttribute("disabled");
}

function CancelarFormularioHandle() {
    this.handleEvent = function () {
        this.formulario.remove();
        this.boton.removeAttribute("disabled");
    };
}

function nuevoGastoWebFormulario(event) {
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    var formulario = plantillaFormulario.querySelector("form");

    formulario.addEventListener("submit", enviarGastoFormulario);

    const botonCancelar = formulario.querySelector("button.cancelar");
    const cancelar = new CancelarFormularioHandle();
    cancelar.formulario = formulario;
    cancelar.boton = event.currentTarget;
    botonCancelar.addEventListener("click", cancelar);

    event.currentTarget.setAttribute("disabled", "");

    document.getElementById("controlesprincipales").append(plantillaFormulario);
}

document
    .getElementById("anyadirgasto-formulario")
    .addEventListener("click", nuevoGastoWebFormulario);

function EditarHandle() {
    this.handleEvent = function () {
        const descripcion = prompt("Descripción del gasto:", this.gasto.descripcion);
        const valor = parseFloat(prompt("Valor del gasto:", this.gasto.valor));
        const fecha = prompt(
            "Fecha del gasto (yyyy-mm-dd):",
            new Date(this.gasto.fecha).toISOString().slice(0, 10)
        );
        const etiquetas = prompt(
            "Etiquetas (separadas por comas):",
            this.gasto.etiquetas.join(",")
        ).split(",");

        this.gasto.actualizarValor(valor);
        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

function BorrarHandle() {
    this.handleEvent = function () {
        gestion.borrarGasto(this.gasto.id);
        repintar();
    };
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function () {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

function EditarHandleFormulario() {
    this.handleEvent = function (event) {
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        var formulario = plantillaFormulario.querySelector("form");

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().slice(0, 10);
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(",");

        const enviar = new EnviarEditarFormularioHandle();
        enviar.gasto = this.gasto;
        formulario.addEventListener("submit", enviar);

        const botonCancelar = formulario.querySelector("button.cancelar");
        const cancelar = new CancelarFormularioHandle();
        cancelar.formulario = formulario;
        cancelar.boton = event.currentTarget;
        botonCancelar.addEventListener("click", cancelar);

        event.currentTarget.setAttribute("disabled", "");

        event.currentTarget.parentElement.append(plantillaFormulario);
    };
}

function EnviarEditarFormularioHandle() {
    this.handleEvent = function (event) {
        event.preventDefault();

        const formulario = event.currentTarget;

        this.gasto.actualizarDescripcion(formulario.elements.descripcion.value);
        this.gasto.actualizarValor(parseFloat(formulario.elements.valor.value));
        this.gasto.actualizarFecha(formulario.elements.fecha.value);
        this.gasto.anyadirEtiquetas(...formulario.elements.etiquetas.value.split(","));

        repintar();
    };
}

export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb,
    repintar,
    actualizarPresupuestoWeb,
    nuevoGastoWeb,
    nuevoGastoWebFormulario,
    enviarGastoFormulario,
    CancelarFormularioHandle,
    EditarHandle,
    BorrarHandle,
    BorrarEtiquetasHandle,
    EditarHandleFormulario,
    EnviarEditarFormularioHandle
};
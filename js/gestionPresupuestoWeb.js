import * as gestionPresupuesto from "./gestionPresupuesto.js";

// mostrarDatoEnId \\
function mostrarDatoEnId(idElemento, valor) {
 const elemento = document.getElementById(idElemento);  
 elemento.textContent = valor;                         
}

// crearElemento \\
function crearElemento(etiqueta, clase, texto) {
 const el = document.createElement(etiqueta); 
 el.classList.add(clase); 
 el.textContent = texto; 
 return el;
}

// mostrarGastoWeb \\
function mostrarGastoWeb(idElemento, gasto) {
    const contenedor = document.getElementById(idElemento);

    const divGasto = document.createElement("div");
    divGasto.classList.add("gasto");

    divGasto.append(crearElemento("div", "gasto-descripcion", gasto.descripcion));
    const fecha = new Date(gasto.fecha).toLocaleDateString();
    divGasto.append(crearElemento("div", "gasto-fecha", fecha));
    divGasto.append(crearElemento("div", "gasto-valor", gasto.valor));

    const divEtiquetas = document.createElement("div");
    divEtiquetas.classList.add("gasto-etiquetas");
    for (const etiqueta of gasto.etiquetas) {
        const spanEtiqueta = crearElemento("span", "gasto-etiquetas-etiqueta", etiqueta);

        const manejadorEtiqueta = new BorrarEtiquetasHandle();
        manejadorEtiqueta.gasto = gasto;
        manejadorEtiqueta.etiqueta = etiqueta;
        spanEtiqueta.addEventListener("click", manejadorEtiqueta);

        divEtiquetas.append(spanEtiqueta);
    }
    divGasto.append(divEtiquetas);

    const botonEditar = crearElemento("button", "gasto-editar", "Editar");
    botonEditar.type = "button";
    const manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    botonEditar.addEventListener("click", manejadorEditar);
    divGasto.append(botonEditar);

    const botonBorrar = crearElemento("button", "gasto-borrar", "Borrar");
    botonBorrar.type = "button";
    const manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    botonBorrar.addEventListener("click", manejadorBorrar);
    divGasto.append(botonBorrar);

    contenedor.append(divGasto);
}

// mostrarGastoWeb \\
function mostrarGastoWeb(idElemento, gasto) {
    const contenedor = document.getElementById(idElemento);

    const divGasto = document.createElement("div");
    divGasto.classList.add("gasto");

    divGasto.append(crearElemento("div", "gasto-descripcion", gasto.descripcion));
    const fecha = new Date(gasto.fecha).toLocaleDateString();
    divGasto.append(crearElemento("div", "gasto-fecha", fecha));
    divGasto.append(crearElemento("div", "gasto-valor", gasto.valor));

    const divEtiquetas = document.createElement("div");
    divEtiquetas.classList.add("gasto-etiquetas");
    for (const etiqueta of gasto.etiquetas) {
        const spanEtiqueta = crearElemento("span", "gasto-etiquetas-etiqueta", etiqueta);

        const manejadorEtiqueta = new BorrarEtiquetasHandle();
        manejadorEtiqueta.gasto = gasto;
        manejadorEtiqueta.etiqueta = etiqueta;
        spanEtiqueta.addEventListener("click", manejadorEtiqueta);

        divEtiquetas.append(spanEtiqueta);
    }
    divGasto.append(divEtiquetas);

    const botonEditar = crearElemento("button", "gasto-editar", "Editar");
    botonEditar.type = "button";
    const manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    botonEditar.addEventListener("click", manejadorEditar);
    divGasto.append(botonEditar);

    const botonBorrar = crearElemento("button", "gasto-borrar", "Borrar");
    botonBorrar.type = "button";
    const manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    botonBorrar.addEventListener("click", manejadorBorrar);
    divGasto.append(botonBorrar);

    const botonEditarFormulario = crearElemento("button", "gasto-editar-formulario", "Editar (formulario)");
    botonEditarFormulario.type = "button";
    const manejadorEditarFormulario = new EditarHandleFormulario();
    manejadorEditarFormulario.gasto = gasto;
    botonEditarFormulario.addEventListener("click", manejadorEditarFormulario);
    divGasto.append(botonEditarFormulario);

    contenedor.append(divGasto);
}

// repintar \\
function repintar() {
    mostrarDatoEnId("presupuesto", gestionPresupuesto.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gestionPresupuesto.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gestionPresupuesto.calcularBalance());

    document.getElementById("listado-gastos-completo").innerHTML = "";

    for (const gasto of gestionPresupuesto.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

// actualizarPresupuestoWeb \\
function actualizarPresupuestoWeb() {
    const entrada = prompt("Introduce un presupuesto:");
    const presupuesto = Number(entrada);
    gestionPresupuesto.actualizarPresupuesto(presupuesto);
    repintar();
}

document.getElementById("actualizarpresupuesto")
    .addEventListener("click", actualizarPresupuestoWeb);

// nuevoGastoWeb \\
function nuevoGastoWeb() {
    const descripcion = prompt("Introduce la descripción del gasto:");
    const valor = Number(prompt("Introduce el valor del gasto:"));
    const fecha = prompt("Introduce la fecha (yyyy-mm-dd):");
    const etiquetas = prompt("Introduce las etiquetas separadas por comas:").split(",");

    const gasto = new gestionPresupuesto.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestionPresupuesto.anyadirGasto(gasto);
    repintar();
}

document.getElementById("anyadirgasto")
    .addEventListener("click", nuevoGastoWeb);

// EditarHandle \\
function EditarHandle() {
    this.handleEvent = function () {
        const descripcion = prompt("Introduce la descripción del gasto:", this.gasto.descripcion);
        const valor = Number(prompt("Introduce el valor del gasto:", this.gasto.valor));
        const fecha = prompt("Introduce la fecha (yyyy-mm-dd):",
            new Date(this.gasto.fecha).toISOString().substring(0, 10));
        const etiquetas = prompt("Introduce las etiquetas separadas por comas:",
            this.gasto.etiquetas.join(",")).split(",");

        this.gasto.actualizarValor(valor);
        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

// BorrarHandle \\
function BorrarHandle() {
    this.handleEvent = function () {
        gestionPresupuesto.borrarGasto(this.gasto.id);
        repintar();
    };
}

// BorrarEtiquetasHandle \\
function BorrarEtiquetasHandle() {
    this.handleEvent = function () {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

// CancelarFormularioHandle \\
function CancelarFormularioHandle() {
    this.handleEvent = function () {
        this.formulario.remove();
        this.boton.removeAttribute("disabled");
    };
}

// manejador del submit del formulario de nuevo gasto \\
function enviarFormularioNuevoGasto(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;

    const descripcion = formulario.elements.descripcion.value;
    const valor = Number(formulario.elements.valor.value);
    const fecha = formulario.elements.fecha.value;
    const etiquetas = formulario.elements.etiquetas.value.split(",");

    const gasto = new gestionPresupuesto.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gestionPresupuesto.anyadirGasto(gasto);
    repintar();

    document.getElementById("anyadirgasto-formulario").removeAttribute("disabled");
}

// nuevoGastoWebFormulario \\
function nuevoGastoWebFormulario(evento) {
    const plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    const formulario = plantillaFormulario.querySelector("form");

    formulario.addEventListener("submit", enviarFormularioNuevoGasto);

    const botonCancelar = formulario.querySelector("button.cancelar");
    const manejadorCancelar = new CancelarFormularioHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.boton = evento.currentTarget;
    botonCancelar.addEventListener("click", manejadorCancelar);

    evento.currentTarget.setAttribute("disabled", "");

    document.getElementById("controlesprincipales").append(plantillaFormulario);
}

document.getElementById("anyadirgasto-formulario")
    .addEventListener("click", nuevoGastoWebFormulario);

// manejador del submit del formulario de edición \\
function EnviarFormularioEditarHandle() {
    this.handleEvent = function (evento) {
        evento.preventDefault();
        const formulario = evento.currentTarget;

        const descripcion = formulario.elements.descripcion.value;
        const valor = Number(formulario.elements.valor.value);
        const fecha = formulario.elements.fecha.value;
        const etiquetas = formulario.elements.etiquetas.value.split(",");

        this.gasto.actualizarValor(valor);
        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

// EditarHandleFormulario \\
function EditarHandleFormulario() {
    this.handleEvent = function (evento) {
        const plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        const formulario = plantillaFormulario.querySelector("form");

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().substring(0, 10);
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(",");

        const manejadorEnviar = new EnviarFormularioEditarHandle();
        manejadorEnviar.gasto = this.gasto;
        formulario.addEventListener("submit", manejadorEnviar);

        const botonCancelar = formulario.querySelector("button.cancelar");
        const manejadorCancelar = new CancelarFormularioHandle();
        manejadorCancelar.formulario = formulario;
        manejadorCancelar.boton = evento.currentTarget;
        botonCancelar.addEventListener("click", manejadorCancelar);

        evento.currentTarget.setAttribute("disabled", "");

        evento.currentTarget.parentNode.append(plantillaFormulario);
    };
}


export {
  mostrarDatoEnId,
  mostrarGastoWeb,
  mostrarGastosAgrupadosWeb
};
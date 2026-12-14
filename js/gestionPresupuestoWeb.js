"use strict"

import * as gp from "./gestionPresupuesto.js";

function mostrarDatoEnId(idElemento, valor) {
    const elemento = document.getElementById(idElemento);
    elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, objetoGasto) {
    const elemento = document.getElementById(idElemento);

    const gasto = document.createElement("div");
    gasto.className = "gasto";

    const gastoDescripcion = document.createElement("div");
    gastoDescripcion.className = "gasto-descripcion";
    gastoDescripcion.textContent = objetoGasto.descripcion;
    gasto.append(gastoDescripcion);

    const gastoFecha = document.createElement("div");
    gastoFecha.className = "gasto-fecha";
    gastoFecha.textContent = new Date(objetoGasto.fecha).toLocaleString().split(",")[0];
    gasto.append(gastoFecha);

    const gastoValor = document.createElement("div");
    gastoValor.className = "gasto-valor";
    gastoValor.textContent = objetoGasto.valor.toFixed(2);     
    gasto.append(gastoValor);

    const gastoEtiquetas = document.createElement("div");
    gastoEtiquetas.className = "gasto-etiquetas";
    gasto.append(gastoEtiquetas);  

    const manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = objetoGasto;
    
    const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "gasto-editar";
    botonEditar.textContent = "Editar";   
    botonEditar.addEventListener('click', manejadorEditar);
    gasto.append(botonEditar);

    const manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = objetoGasto;

    const botonBorrar = document.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.className = "gasto-borrar";
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener('click', manejadorBorrar);    
    gasto.append(botonBorrar);

    const manejadorEditarForm = new EditarHandleFormulario();
    manejadorEditarForm.gasto = objetoGasto;

    const btnEditarFormulario = document.createElement("button");
    btnEditarFormulario.type = "button";
    btnEditarFormulario.className = "gasto-editar-formulario";
    btnEditarFormulario.textContent = "Editar (formulario)";
    btnEditarFormulario.addEventListener("click", manejadorEditarForm);
    gasto.append(btnEditarFormulario);
        
    for (const etiqueta of objetoGasto.etiquetas) {
        const gastoEtiquetasEtiqueta = document.createElement("span");
        gastoEtiquetasEtiqueta.className = "gasto-etiquetas-etiqueta";
        gastoEtiquetasEtiqueta.textContent = etiqueta + " ";

        const manejadorBorrarEtiquetas = new BorrarEtiquetasHandle();
        manejadorBorrarEtiquetas.gasto = objetoGasto;
        manejadorBorrarEtiquetas.etiqueta = etiqueta;
        gastoEtiquetasEtiqueta.addEventListener('click', manejadorBorrarEtiquetas);

        gastoEtiquetas.append(gastoEtiquetasEtiqueta);
    }

    elemento.append(gasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    const elemento = document.getElementById(idElemento);

    const agrupacion = document.createElement("div");
    agrupacion.className = "agrupacion";

    let textoPeriodo;
    if (periodo === "dia") {
        textoPeriodo = "día";
    } else if (periodo === "anyo") {
            textoPeriodo = "año";
    } else {
        textoPeriodo = "mes";
    }

    const h1 = document.createElement("h1");
    h1.textContent = "Gastos agrupados por " + textoPeriodo;
    agrupacion.append(h1);

    for (let [clave, valor] of Object.entries(agrup)) {
        const agrupacionDato = document.createElement("div");
        agrupacionDato.className = "agrupacion-dato";
        agrupacion.append(agrupacionDato);

        const agrupacionDatoClave = document.createElement("span");
        agrupacionDatoClave.className = "agrupacion-dato-clave";
        agrupacionDatoClave.textContent = clave + ": "; 

        const agrupacionDatoValor = document.createElement("span");
        agrupacionDatoValor.className = "agrupacion-dato-valor";
        agrupacionDatoValor.textContent = valor.toFixed(2) + "€"; 

        agrupacionDato.append(agrupacionDatoClave, agrupacionDatoValor);
    }

    elemento.append(agrupacion);
}

function repintar() {
    const presupuesto = gp.mostrarPresupuesto();
    mostrarDatoEnId("presupuesto", presupuesto);

    const gastosTotales = gp.calcularTotalGastos();
    mostrarDatoEnId("gastos-totales", gastosTotales);

    const balanceTotal = gp.calcularBalance();
    mostrarDatoEnId("balance-total", balanceTotal);

    document.getElementById("listado-gastos-completo").innerHTML = "";

    const listadoGastos = gp.listarGastos();
    for (const gasto of listadoGastos) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

function actualizarPresupuestoWeb() {
    let nuevoPresupuesto = prompt("Introduce el nuevo prespuesto: ");
    nuevoPresupuesto = Number(nuevoPresupuesto);
    gp.actualizarPresupuesto(nuevoPresupuesto);
    repintar();
}

let botonActPres = document.getElementById("actualizarpresupuesto");
botonActPres.addEventListener('click', actualizarPresupuestoWeb);

function nuevoGastoWeb() {
    let descripcion = prompt("Introduce la descripción del nuevo gasto: ");

    let valor = prompt("Introduce el valor del nuevo gasto: ");
    valor = Number(valor);

    let fecha = prompt("Introduce la fecha (yyyy-mm-dd) del nuevo gasto: ");

    let etiquetasComas = prompt("Introduce las etiquetas del nuevo gasto separadas por comas: ");
    let etiquetas = etiquetasComas.split(',');

    let gasto = new gp.CrearGasto(descripcion, valor, fecha, ...etiquetas);

    gp.anyadirGasto(gasto);

    repintar();
}

let botonNuevoGasto = document.getElementById("anyadirgasto");
botonNuevoGasto.addEventListener('click', nuevoGastoWeb);

function EditarHandle() {
    this.handleEvent = function(evento) {
    let descripcion = prompt("Introduce la nueva descripción del gasto:");

    let valor = prompt("Escribe el nuevo valor del gasto:");
    valor = Number(valor);

    let fecha = prompt("Introduce la nueva fecha (yyyy-mm-dd) del gasto: ");

    let etiquetasComas = prompt("Introduce las neuvas etiquetas del gasto separadas por comas: ");
    let etiquetas = etiquetasComas.split(',');

    this.gasto.actualizarDescripcion(descripcion);
    this.gasto.actualizarValor(valor);
    this.gasto.actualizarFecha(fecha);
    this.gasto.anyadirEtiquetas(...etiquetas);

    repintar();
    }
}

function BorrarHandle() {
    this.handleEvent = function(evento) {
        gp.borrarGasto(this.gasto.id);
        repintar();
    }
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function(evento) {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    }
}

function nuevoGastoWebFormulario(evento) {
    evento.currentTarget.setAttribute("disabled", "");

    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector("form"); 
    
    let btnCancelar = formulario.querySelector("button.cancelar");
    let manejadorCancelar = new CancelarFormularioHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.boton = evento.currentTarget;
    btnCancelar.addEventListener("click", manejadorCancelar);
    
    formulario.addEventListener("submit", function(eventoSubmit) {
        eventoSubmit.preventDefault();

        let form = eventoSubmit.currentTarget;

        let descripcion = form.elements.descripcion.value;
        let valor = Number(form.elements.valor.value);
        let fecha = form.elements.fecha.value;
        let etiquetas = form.elements.etiquetas.value.split(",");

        let gasto = new gp.CrearGasto(descripcion, valor, fecha, ...etiquetas);
        gp.anyadirGasto(gasto);

        repintar();
        form.remove();

        let botonAnyadir = document.getElementById("anyadirgasto-formulario");
        botonAnyadir.removeAttribute("disabled");
    });
   
    let controlesPrincipales = document.getElementById("controlesprincipales");
    controlesPrincipales.append(plantillaFormulario);
}

let botonNuevoGastoForm = document.getElementById("anyadirgasto-formulario");
botonNuevoGastoForm.addEventListener("click", nuevoGastoWebFormulario);

function CancelarFormularioHandle(evento) {
    this.handleEvent = function(evento) {
        this.formulario.remove();
        this.boton.removeAttribute("disabled");
    }
}

function EditarHandleFormulario(evento) {
    this.handleEvent = function(evento) {
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector("form");

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().substring(0, 10)
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(", ");

        let btnCancelar = formulario.querySelector("button.cancelar");
        let manejadorCancelar = new CancelarFormularioHandle();
        manejadorCancelar.formulario = formulario;
        manejadorCancelar.boton = evento.currentTarget;
        btnCancelar.addEventListener("click", manejadorCancelar);

        let gastoEditar = this.gasto;
        formulario.addEventListener("submit", function(eventoSubmit) {
            eventoSubmit.preventDefault();

            let form = eventoSubmit.currentTarget;

            let descripcion = form.elements.descripcion.value;
            let valor = Number(form.elements.valor.value);
            let fecha = form.elements.fecha.value;
            let etiquetas = form.elements.etiquetas.value.split(",");

            gastoEditar.actualizarDescripcion(descripcion);
            gastoEditar.actualizarValor(valor);
            gastoEditar.actualizarFecha(fecha);
            gastoEditar.anyadirEtiquetas(...etiquetas);            

            repintar();
        });  
        
        evento.currentTarget.setAttribute("disabled", "");
        evento.currentTarget.parentElement.append(plantillaFormulario);
    }
}

export {
    mostrarDatoEnId, 
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb,
    repintar,
    actualizarPresupuestoWeb,
    nuevoGastoWeb, 
    nuevoGastoWebFormulario
}
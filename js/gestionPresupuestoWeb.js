'use strict';

import * as presupuestoLogica from './gestionPresupuesto.js';

function repintar() {
    //Mostrar presupuesto
    mostrarDatoEnId('presupuesto', presupuestoLogica.mostrarPresupuesto());

    //Mostrar gastos totales
    mostrarDatoEnId('gastos-totales', presupuestoLogica.calcularTotalGastos());

    //Mostrar balance total
    mostrarDatoEnId('balance-total', presupuestoLogica.calcularBalance());

    //Borrar el contenido de div#listado-gastos-completo
    let divListado = document.getElementById('listado-gastos-completo');
    if (divListado) {
        divListado.innerHTML = '';
    }

    //Volver a pintar el listado completo de gastos
    let listaGastos = presupuestoLogica.listarGastos();
    for (let gasto of listaGastos) {
        mostrarGastoWeb('listado-gastos-completo', gasto);
    }
}

function actualizarPresupuestoWeb() {
    let entrada = prompt("Introduce el nuevo presupuesto:");
    if (entrada !== null) {
        let nuevoPresupuesto = Number(entrada);
        presupuestoLogica.actualizarPresupuesto(nuevoPresupuesto);
        repintar();
    }
}

function nuevoGastoWeb() {
    let descripcion = prompt("Introduce la descripción del gasto:");
    let valorStr = prompt("Introduce el valor del gasto:");
    let fecha = prompt("Introduce la fecha del gasto (yyyy-mm-dd):");
    let etiquetasStr = prompt("Introduce las etiquetas separadas por comas:");

    let valor = Number(valorStr);
    let etiquetas = etiquetasStr ? etiquetasStr.split(',').map(e => e.trim()) : [];

    let nuevoGasto = new presupuestoLogica.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    presupuestoLogica.anyadirGasto(nuevoGasto);
    repintar();
}

// Registro de eventos en los botones principales
let btnActualizarPresupuesto = document.getElementById('actualizarpresupuesto');
if (btnActualizarPresupuesto) {
    btnActualizarPresupuesto.addEventListener('click', actualizarPresupuestoWeb);
}

let btnAnyadirGasto = document.getElementById('anyadirgasto');
if (btnAnyadirGasto) {
    btnAnyadirGasto.addEventListener('click', nuevoGastoWeb);
}

function EditarHandle() {
    this.handleEvent = function (event) {
        let descripcion = prompt("Introduce la nueva descripción:", this.gasto.descripcion);
        let valorStr = prompt("Introduce el nuevo valor:", this.gasto.valor);
        
        // formatear la fecha a yyyy-mm-dd para el prompt
        let fechaActual = new Date(this.gasto.fecha).toISOString().slice(0, 10);
        let fecha = prompt("Introduce la nueva fecha (yyyy-mm-dd):", fechaActual);
        
        let etiquetasActuales = this.gasto.etiquetas.join(',');
        let etiquetasStr = prompt("Introduce las etiquetas separadas por comas:", etiquetasActuales);

        let valor = Number(valorStr);
        let etiquetas = etiquetasStr ? etiquetasStr.split(',').map(e => e.trim()) : [];

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

// borrar gasto
function BorrarHandle() {
    this.handleEvent = function (event) {
        presupuestoLogica.borrarGasto(this.gasto.id);
        repintar();
    };
}

// borrar etiquetas de un gasto
function BorrarEtiquetasHandle() {
    this.handleEvent = function (event) {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

function mostrarDatoEnId(idElemento, valor) {
    let elemento = document.getElementById(idElemento);
    if (elemento) {
        elemento.textContent = valor;
    }
}

function mostrarGastoWeb(idElemento, gasto) {
    let contenedor = document.getElementById(idElemento);
    if (!contenedor) return;

    let divGasto = document.createElement('div');
    divGasto.classList.add('gasto');

    let divDesc = document.createElement('div');
    divDesc.classList.add('gasto-descripcion');
    divDesc.textContent = gasto.descripcion;

    let divFecha = document.createElement('div');
    divFecha.classList.add('gasto-fecha');
    divFecha.textContent = new Date(gasto.fecha).toLocaleString();

    let divValor = document.createElement('div');
    divValor.classList.add('gasto-valor');
    divValor.textContent = gasto.valor;

    let divEtiquetas = document.createElement('div');
    divEtiquetas.classList.add('gasto-etiquetas');

    for (let etiqueta of gasto.etiquetas) {
        let spanEtiqueta = document.createElement('span');
        spanEtiqueta.classList.add('gasto-etiquetas-etiqueta');
        spanEtiqueta.textContent = etiqueta;

        // Manejador para borrar etiqueta al dar click
        let manejadorBorrarEtiqueta = new BorrarEtiquetasHandle();
        manejadorBorrarEtiqueta.gasto = gasto;
        manejadorBorrarEtiqueta.etiqueta = etiqueta;
        spanEtiqueta.addEventListener('click', manejadorBorrarEtiqueta);

        divEtiquetas.append(spanEtiqueta);
    }

    
    // Boton paraeditar
    let btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.classList.add('gasto-editar');
    btnEditar.textContent = 'Editar';

    let manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    btnEditar.addEventListener('click', manejadorEditar);

    // Boton para Borrar
    let btnBorrar = document.createElement('button');
    btnBorrar.type = 'button';
    btnBorrar.classList.add('gasto-borrar');
    btnBorrar.textContent = 'Borrar';

    let manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    btnBorrar.addEventListener('click', manejadorBorrar);

    // Boton Editar (formulario)
    let btnEditarForm = document.createElement('button');
    btnEditarForm.type = 'button';
    btnEditarForm.classList.add('gasto-editar-formulario');
    btnEditarForm.textContent = 'Editar (formulario)';

    let manejadorEditarForm = new EditarHandleFormulario();
    manejadorEditarForm.gasto = gasto;
    btnEditarForm.addEventListener('click', manejadorEditarForm);

    divGasto.append(divDesc, divFecha, divValor, divEtiquetas, btnEditar, btnBorrar, btnEditarForm);
    contenedor.append(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    let contenedor = document.getElementById(idElemento);
    if (!contenedor) return;

    let divAgrupacion = document.createElement('div');
    divAgrupacion.classList.add('agrupacion');

    let h1 = document.createElement('h1');
    let textoPeriodo = periodo;
    if (periodo === 'dia') {
        textoPeriodo = 'día';
    } else if (periodo === 'anyo') {
        textoPeriodo = 'año';
    }
    h1.textContent = `Gastos agrupados por ${textoPeriodo}`;
    divAgrupacion.append(h1);

    for (let [clave, valor] of Object.entries(agrup)) {
        let divDato = document.createElement('div');
        divDato.classList.add('agrupacion-dato');

        let spanClave = document.createElement('span');
        spanClave.classList.add('agrupacion-dato-clave');
        spanClave.textContent = clave;

        let spanValor = document.createElement('span');
        spanValor.classList.add('agrupacion-dato-valor');
        spanValor.textContent = valor;

        divDato.append(spanClave, spanValor);
        divAgrupacion.append(divDato);
    }

    contenedor.append(divAgrupacion);
}

//Objeto manejador para cancelar y eliminar formulario abierto.
function CancelarHandle() {
    this.handleEvent = function (event) {
        this.formulario.remove();
        this.botonActivar.disabled = false;
    };
}

//Manejador de boton para crear gasto en anyadirnuevo-gasto-formulario
function nuevoGastoWebFormulario(event) {
    let botonAnyadir = event.currentTarget;
    botonAnyadir.disabled = true;

    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector("form");

    // Manejador del evento submit del formulario
    formulario.addEventListener("submit", function (e) {
        e.preventDefault();

        let form = e.currentTarget;
        let descripcion = form.elements.descripcion.value;
        let valor = Number(form.elements.valor.value);
        let fecha = form.elements.fecha.value;
        let etiquetasStr = form.elements.etiquetas.value;

        let etiquetas = etiquetasStr ? etiquetasStr.split(',').map(et => et.trim()) : [];

        let nuevoGasto = new presupuestoLogica.CrearGasto(descripcion, valor, fecha, ...etiquetas);
        presupuestoLogica.anyadirGasto(nuevoGasto);

        repintar();

        let btnAnyadir = document.getElementById("anyadirgasto-formulario");
        if (btnAnyadir) {
            btnAnyadir.disabled = false;
        }
    });
 
    // Manejador del boton del formulario
    let btnCancelar = formulario.querySelector("button.cancelar");
    let manejadorCancelar = new CancelarHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.botonActivar = botonAnyadir;
    btnCancelar.addEventListener("click", manejadorCancelar);

    // Insertar el formulario en #controlesprincipales
    let controlesPrincipales = document.getElementById("controlesprincipales");
    if (controlesPrincipales) {
        controlesPrincipales.append(plantillaFormulario);
    }
}

// Registrar evento en anyadirgasto-formulario
let btnAnyadirGastoForm = document.getElementById("anyadirgasto-formulario");
if (btnAnyadirGastoForm) {
    btnAnyadirGastoForm.addEventListener("click", nuevoGastoWebFormulario);
}

//Objeto Manejador para procesar submit del formulario de edicion de un gasto.
function EditarGastoSubmitHandle() {
    this.handleEvent = function (event) {
        event.preventDefault();

        let form = event.currentTarget;
        let descripcion = form.elements.descripcion.value;
        let valor = Number(form.elements.valor.value);
        let fecha = form.elements.fecha.value;
        let etiquetasStr = form.elements.etiquetas.value;

        let etiquetas = etiquetasStr ? etiquetasStr.split(',').map(et => et.trim()) : [];

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

function EditarHandleFormulario() {
    this.handleEvent = function (event) {
        let botonEditar = event.currentTarget;
        botonEditar.disabled = true;

        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector("form");

        // Rellenar campos con los datos de gasto
        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().slice(0, 10);
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(',');

        // Maneja submit del formulario de edicion
        let manejadorSubmit = new EditarGastoSubmitHandle();
        manejadorSubmit.gasto = this.gasto;
        formulario.addEventListener("submit", manejadorSubmit);

        // Maneja cancelar del formulario de edicion
        let btnCancelar = formulario.querySelector("button.cancelar");
        let manejadorCancelar = new CancelarHandle();
        manejadorCancelar.formulario = formulario;
        manejadorCancelar.botonActivar = botonEditar;
        btnCancelar.addEventListener("click", manejadorCancelar);

        // Añadir el formulario al final del div.gasto
        let divGasto = botonEditar.closest(".gasto");
        if (divGasto) {
            divGasto.append(plantillaFormulario);
        }
    };
}

export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
};
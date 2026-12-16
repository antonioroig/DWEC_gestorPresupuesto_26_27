"use strict";
import * as gp from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor) {
    let elemento = document.getElementById(idElemento);
    elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto) {
    let elemento = document.getElementById(idElemento);

    let divGasto = document.createElement('div');
    divGasto.classList.add('gasto');

    let divDescripcion = document.createElement('div');
    divDescripcion.classList.add('gasto-descripcion');
    divDescripcion.textContent = gasto.descripcion;
    divGasto.append(divDescripcion);

    let divFecha = document.createElement('div');
    divFecha.classList.add('gasto-fecha');
    divFecha.textContent = new Date(gasto.fecha).toLocaleString();
    divGasto.append(divFecha);

    let divValor = document.createElement('div');
    divValor.classList.add('gasto-valor');
    divValor.textContent = gasto.valor;
    divGasto.append(divValor);

    let divEtiquetas = document.createElement('div');
    divEtiquetas.classList.add('gasto-etiquetas');
    gasto.etiquetas.forEach(etiqueta => {
        let span = document.createElement('span');
        span.classList.add('gasto-etiquetas-etiqueta');
        span.textContent = etiqueta;

        let manejadorEtiqueta = new BorrarEtiquetasHandle();
        manejadorEtiqueta.gasto = gasto;
        manejadorEtiqueta.etiqueta = etiqueta;
        span.addEventListener('click', manejadorEtiqueta);

        divEtiquetas.append(span);
    });
    divGasto.append(divEtiquetas);

    let botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.classList.add('gasto-editar');
    botonEditar.textContent = 'Editar';
    let manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    botonEditar.addEventListener('click', manejadorEditar);
    divGasto.append(botonEditar);

    let botonBorrar = document.createElement('button');
    botonBorrar.type = 'button';
    botonBorrar.classList.add('gasto-borrar');
    botonBorrar.textContent = 'Borrar';
    let manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    botonBorrar.addEventListener('click', manejadorBorrar);
    divGasto.append(botonBorrar);

    let botonEditarFormulario = document.createElement('button');
    botonEditarFormulario.type = 'button';
    botonEditarFormulario.classList.add('gasto-editar-formulario');
    botonEditarFormulario.textContent = 'Editar (formulario)';
    let manejadorEditarFormulario = new EditarHandleFormulario();
    manejadorEditarFormulario.gasto = gasto;
    botonEditarFormulario.addEventListener('click', manejadorEditarFormulario);
    divGasto.append(botonEditarFormulario);

    elemento.append(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    let elemento = document.getElementById(idElemento);

    let divAgrupacion = document.createElement('div');
    divAgrupacion.classList.add('agrupacion');

    let nombresPeriodo = { dia: 'día', mes: 'mes', anyo: 'año' };

    let h1 = document.createElement('h1');
    h1.textContent = `Gastos agrupados por ${nombresPeriodo[periodo]}`;
    divAgrupacion.append(h1);

    Object.entries(agrup).forEach(([clave, valor]) => {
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
    });

    elemento.append(divAgrupacion);
}

function repintar() {
    mostrarDatoEnId('presupuesto', gp.mostrarPresupuesto());
    mostrarDatoEnId('gastos-totales', gp.calcularTotalGastos());
    mostrarDatoEnId('balance-total', gp.calcularBalance());

    document.getElementById('listado-gastos-completo').innerHTML = '';
    gp.listarGastos().forEach(gasto => {
        mostrarGastoWeb('listado-gastos-completo', gasto);
    });
}

function actualizarPresupuestoWeb() {
    let presupuesto = Number(prompt('Introduce el nuevo presupuesto:'));
    gp.actualizarPresupuesto(presupuesto);
    repintar();
}

function nuevoGastoWeb() {
    let descripcion = prompt('Descripción del gasto:');
    let valor = Number(prompt('Valor del gasto:'));
    let fecha = prompt('Fecha del gasto (yyyy-mm-dd):');
    let etiquetas = prompt('Etiquetas separadas por comas:').split(',');

    let gasto = new gp.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gp.anyadirGasto(gasto);
    repintar();
}

document.getElementById('anyadirgasto').addEventListener('click', nuevoGastoWeb);

document.getElementById('actualizarpresupuesto').addEventListener('click', actualizarPresupuestoWeb);

function CancelarHandle() {
    this.handleEvent = function (evento) {
        this.formulario.remove();
        this.boton.removeAttribute('disabled');
    };
}

function GuardarEdicionHandle() {
    this.handleEvent = function (evento) {
        evento.preventDefault();
        let form = evento.currentTarget;
        this.gasto.actualizarDescripcion(form.elements.descripcion.value);
        this.gasto.actualizarValor(Number(form.elements.valor.value));
        this.gasto.actualizarFecha(form.elements.fecha.value);
        this.gasto.etiquetas = form.elements.etiquetas.value
            .split(',').map(e => e.trim()).filter(e => e !== '');
        repintar();
    };
}

function nuevoGastoWebFormulario(evento) {
    let plantillaFormulario = document.getElementById('formulario-template').content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector('form');

    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();
        let form = evento.currentTarget;
        let etiquetas = form.elements.etiquetas.value
            .split(',').map(e => e.trim()).filter(e => e !== '');
        let gasto = new gp.CrearGasto(
            form.elements.descripcion.value,
            Number(form.elements.valor.value),
            form.elements.fecha.value,
            ...etiquetas
        );
        gp.anyadirGasto(gasto);
        repintar();
        form.remove();
        document.getElementById('anyadirgasto-formulario').removeAttribute('disabled');
    });

    let manejadorCancelar = new CancelarHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.boton = document.getElementById('anyadirgasto-formulario');
    formulario.querySelector('button.cancelar').addEventListener('click', manejadorCancelar);

    document.getElementById('anyadirgasto-formulario').setAttribute('disabled', '');
    document.getElementById('controlesprincipales').append(plantillaFormulario);
}

function EditarHandleFormulario() {
    this.handleEvent = function (evento) {
        let botonEditar = evento.currentTarget;
        let gasto = this.gasto;

        let plantillaFormulario = document.getElementById('formulario-template').content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector('form');

        formulario.elements.descripcion.value = gasto.descripcion;
        formulario.elements.valor.value = gasto.valor;
        formulario.elements.fecha.value = new Date(gasto.fecha).toISOString().slice(0, 10);
        formulario.elements.etiquetas.value = gasto.etiquetas.join(',');

        let manejadorGuardar = new GuardarEdicionHandle();
        manejadorGuardar.gasto = gasto;
        formulario.addEventListener('submit', manejadorGuardar);

        let manejadorCancelar = new CancelarHandle();
        manejadorCancelar.formulario = formulario;
        manejadorCancelar.boton = botonEditar;
        formulario.querySelector('button.cancelar').addEventListener('click', manejadorCancelar);

        botonEditar.setAttribute('disabled', '');
        botonEditar.parentNode.append(plantillaFormulario);
    };
}

function EditarHandle() {
    this.handleEvent = function (evento) {
        let descripcion = prompt('Descripción del gasto:', this.gasto.descripcion);
        let valor = Number(prompt('Valor del gasto:', this.gasto.valor));
        let fecha = prompt('Fecha del gasto (yyyy-mm-dd):', new Date(this.gasto.fecha).toISOString().slice(0, 10));
        let etiquetas = prompt('Etiquetas separadas por comas:', this.gasto.etiquetas.join(',')).split(',');

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);
        repintar();
    };
}

function BorrarHandle() {
    this.handleEvent = function (evento) {
        gp.borrarGasto(this.gasto.id);
        repintar();
    };
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function (evento) {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

document.getElementById('anyadirgasto-formulario').addEventListener('click', nuevoGastoWebFormulario);

export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
}
import * as gP from './gestionPresupuesto.js'

function mostrarDatoEnId(idElemento, valor){
let elemento = document.getElementById(idElemento);

elemento.textContent = valor;
}

function mostrarGastoWeb(idElemento, gasto){
let elementoGasto = document.getElementById(idElemento);

const divGastoDescrip = document.createElement("div");
divGastoDescrip.className = "gasto-descripcion";
divGastoDescrip.textContent = gasto.descripcion;

const divGastoFecha = document.createElement("div");
divGastoFecha.className = "gasto-fecha";
divGastoFecha.textContent = gasto.fecha;

const divGastoValor = document.createElement("div");
divGastoValor.className = "gasto-valor";
divGastoValor.textContent = gasto.valor;

const divGastoEtiqueta = document.createElement("div");
divGastoEtiqueta.className = "gasto-etiquetas"

 for (const ETIQUETA of gasto.etiquetas) {
        const spanGastoEtiqueta = document.createElement("span");
        spanGastoEtiqueta.className = "gasto-etiquetas-etiqueta";
        spanGastoEtiqueta.textContent = ETIQUETA;

        const manejadorEtiqueta = new BorrarEtiquetasHandle();
        manejadorEtiqueta.gasto = gasto;
        manejadorEtiqueta.etiqueta = ETIQUETA;
        spanGastoEtiqueta.addEventListener("click", manejadorEtiqueta);

        divGastoEtiqueta.append(spanGastoEtiqueta);
    }

const divGasto = document.createElement("div");
divGasto.className="gasto"
divGasto.append(divGastoDescrip, divGastoFecha, divGastoValor, divGastoEtiqueta);

const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.textContent = "Editar";
    botonEditar.className = "gasto-editar";

    const manejadorEditar = new EditarHandle();
    manejadorEditar.gasto = gasto;
    botonEditar.addEventListener("click", manejadorEditar);

    divGasto.append(botonEditar);

    const botonBorrar = document.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.textContent = "Borrar";
    botonBorrar.className = "gasto-borrar";

    const manejadorBorrar = new BorrarHandle();
    manejadorBorrar.gasto = gasto;
    botonBorrar.addEventListener("click", manejadorBorrar);

    divGasto.append(botonBorrar);

    const botonEditarFormulario = document.createElement("button");
    botonEditarFormulario.type = "button";
    botonEditarFormulario.textContent = "Editar (formulario)";
    botonEditarFormulario.className = "gasto-editar-formulario";

    const manejadorEditarFormulario = new EditarHandleFormulario();
    manejadorEditarFormulario.gasto = gasto;
    botonEditarFormulario.addEventListener("click", manejadorEditarFormulario);

    divGasto.append(botonEditarFormulario);

    
    elementoGasto.append(divGasto);
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo){
    let elementoGastoWeb = document.getElementById(idElemento);

    const divAgrupacion = document.createElement("div");
    divAgrupacion.className = "agrupacion";
    let textoPeriodo = periodo;

    if (periodo === "dia") 
    {
        textoPeriodo = "día";
    } else if (periodo === "anyo") 
    {
        textoPeriodo = "año";
    }

    const h1 = document.createElement("h1");
    h1.textContent = 'Gastos agrupados por ' + textoPeriodo;
    divAgrupacion.append(h1);

    for(const [clave, valor] of Object.entries(agrup)){
        const divAgrupacionDato = document.createElement("div");
        divAgrupacionDato.className = "agrupacion-dato";

        const spanAgrupDatClave = document.createElement("span");
        spanAgrupDatClave.className = "agrupacion-dato-clave";
        spanAgrupDatClave.textContent = clave;

        const spanAgrupDatValor = document.createElement("span");
        spanAgrupDatValor.className = "agrupacion-dato-valor";
        spanAgrupDatValor.textContent  = valor;

        divAgrupacionDato.append(spanAgrupDatClave, spanAgrupDatValor);
        divAgrupacion.append(divAgrupacionDato);
    }
    elementoGastoWeb.append(divAgrupacion)
}

function repintar(){
    mostrarDatoEnId("presupuesto", gP.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gP.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gP.calcularBalance());
    let borrarGasto = document.getElementById("listado-gastos-completo");
    borrarGasto.innerHTML = "";
    for (let gasto of gP.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

function actualizarPresupuestoWeb() {
    let valor = prompt("Introduce un presupuesto:");
    let presupuesto = Number(valor);

    gP.actualizarPresupuesto(presupuesto);
    repintar();
}

let botonActualizar = document.getElementById("actualizarpresupuesto");
botonActualizar.addEventListener("click", actualizarPresupuestoWeb);

function nuevoGastoWeb(){
    let descripcion = prompt("Introduce una descripcion:");
    let valor = prompt("Introduce un valor:");
    let fecha = prompt("Introduce una fecha:");
    let etiquetas = prompt("Introduce unas etiquetas:").split(",");

    let valorNumerico = Number(valor);
    let gasto = new gP.CrearGasto(descripcion, valorNumerico, fecha, ...etiquetas);
    gP.anyadirGasto(gasto);
    repintar();
}
let botonAnyadir = document.getElementById("anyadirgasto");
botonAnyadir.addEventListener("click", nuevoGastoWeb);

function EditarHandle() {
    this.handleEvent = function () {
        let descripcion = prompt("Introduce una descripción:", this.gasto.descripcion);

        let valor = prompt("Introduce un valor:", this.gasto.valor);
        let valorNumerico = Number(valor);

        let fecha = prompt("Introduce una fecha:", this.gasto.fecha);

        let etiquetasTexto = prompt("Introduce unas etiquetas:", this.gasto.etiquetas);
        let etiquetas = etiquetasTexto.split(",");

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valorNumerico);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

function BorrarHandle() {
    this.handleEvent = function () {
        gP.borrarGasto(this.gasto.id);
        repintar();
    };
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function () {
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    };
}

function nuevoGastoWebFormulario(event){
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    
    let formulario = plantillaFormulario.querySelector("form");

    let botonAnyadirFormulario = event.currentTarget;
    botonAnyadirFormulario.disabled = true;

    formulario.addEventListener("submit", enviarFormularioHandle);

    let botonCancelar = formulario.querySelector("button.cancelar");
    let manejadorCancelar = new CancelarHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.boton = botonAnyadirFormulario;
    botonCancelar.addEventListener("click", manejadorCancelar);

    document.getElementById("controlesprincipales").append(plantillaFormulario);

}


function CancelarHandle() {
    this.handleEvent = function () {
        this.formulario.remove();
        this.boton.disabled = false;
    };
}

function enviarFormularioHandle(event) {
    event.preventDefault();
    let formulario = event.currentTarget;

    let descripcion = formulario.elements.descripcion.value;
    let valor = Number(formulario.elements.valor.value);
    let fecha = formulario.elements.fecha.value;
    let etiquetas = formulario.elements.etiquetas.value.split(",");

    let gasto = new gP.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gP.anyadirGasto(gasto);
    repintar();

    document.getElementById("anyadirgasto-formulario").disabled = false;
}

function EditarHandleFormulario() {
    this.handleEvent = function (event) {
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector("form");

        let botonEditarFormulario = event.currentTarget;
        botonEditarFormulario.disabled = true;

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = this.gasto.fecha;
        formulario.elements.etiquetas.value = this.gasto.etiquetas.join(",");

        let manejadorEnviar = new EnviarHandleFormulario();
        manejadorEnviar.gasto = this.gasto;
        formulario.addEventListener("submit", manejadorEnviar);

        let botonCancelar = formulario.querySelector("button.cancelar");
        let manejadorCancelar = new CancelarHandle();
        manejadorCancelar.formulario = formulario;
        manejadorCancelar.boton = botonEditarFormulario;
        botonCancelar.addEventListener("click", manejadorCancelar);
        //Hemos cambiado esta linea
        document.getElementById("controlesprincipales").append(plantillaFormulario);
    };
}

function EnviarHandleFormulario() {
    this.handleEvent = function (event) {
        event.preventDefault();
        let formulario = event.currentTarget;

        let descripcion = formulario.elements.descripcion.value;
        let valor = Number(formulario.elements.valor.value);
        let fecha = formulario.elements.fecha.value;
        let etiquetas = formulario.elements.etiquetas.value.split(",");

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    };
}

let botonFormulario = document.getElementById("anyadirgasto-formulario");
botonFormulario.addEventListener("click", nuevoGastoWebFormulario);

export{
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb,
    repintar
}
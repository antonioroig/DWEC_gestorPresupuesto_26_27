'use strict';
import * as gp from "./gestionPresupuesto.js"

//Muestra cualquier tipo de dato
function mostrarDatoEnId(idElemento, valor) {
    const elemento = document.getElementById(idElemento);
    if (elemento) {
        elemento.textContent = valor;
    }
}

function mostrarGastoWeb(idElemento, gasto) {
    const contenedor = document.getElementById(idElemento);
    if (!contenedor) {
        return;
    }

    const divGasto = document.createElement('div');
    divGasto.classList.add('gasto');

    const divDescripcion = document.createElement('div');
    divDescripcion.classList.add('gasto-descripcion');
    divDescripcion.textContent = gasto.descripcion;
    divGasto.append(divDescripcion);

    const divFecha = document.createElement('div');
    divFecha.classList.add('gasto-fecha');
    divFecha.textContent = new Date(gasto.fecha).toLocaleDateString();
    divGasto.append(divFecha);

    const divValor = document.createElement('div');
    divValor.classList.add('gasto-valor');
    divValor.textContent = gasto.valor;
    divGasto.append(divValor);

    const divEtiquetas = document.createElement('div');
    divEtiquetas.classList.add('gasto-etiquetas');
    for (const etiqueta of gasto.etiquetas || []) {
        const span = document.createElement('span');
        span.classList.add('gasto-etiquetas-etiqueta');
        span.textContent = etiqueta;

        let borrarEtiquetas = new BorarrEtiquetasHandle();
        borrarEtiquetas.gasto = gasto;
        borrarEtiquetas.etiqueta = etiqueta;

        span.addEventListener("click", borrarEtiquetas)
        divEtiquetas.append(span);
    }
    divGasto.append(divEtiquetas);

    let botonEditar = document.createElement("button");
    botonEditar.type="button";
    botonEditar.textContent="Editar";
    botonEditar.classList = "gasto-editar";

    let editarManejador = new EditarHandle();
    editarManejador.gasto = gasto;

    botonEditar.addEventListener("click", editarManejador);
    divGasto.append(botonEditar);


    let botonBorrar = document.createElement("button");
    botonBorrar.type="button";
    botonBorrar.textContent="Borrar";
    botonBorrar.classList = "gasto-borrar";

    let borrarManejador = new BorrarHandle();
    borrarManejador.gasto = gasto; 
    
    botonBorrar.addEventListener("click", borrarManejador);
    divGasto.append(botonBorrar);


    let botonEditarForm = document.createElement("button");
    botonEditarForm.type='button';
    botonEditarForm.classList.add('gasto-editar-formulario')
    botonEditarForm.textContent  = "Editar (formulario)";

    let editarHandler = new EditarHandleFormulario();
    editarHandler.gasto = gasto;

    botonEditarForm.addEventListener("click", editarHandler);
    divGasto.append(botonEditarForm);

    contenedor.append(divGasto);

}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    const elemento = document.getElementById(idElemento);

    const divAgrupacion = document.createElement('div');
    divAgrupacion.setAttribute('class', 'agrupacion');
    elemento.append(divAgrupacion);

    let mensaje = "";

    if (periodo === "dia" || periodo === "día") {
        mensaje = "Gastos agrupados por día";
    }
    else if (periodo === "anyo" || periodo === "año") {
        mensaje = "Gastos agrupados por año";
    }
    else {
        mensaje = "Gastos agrupados por mes";
    }

    const h1 = document.createElement('h1');
    h1.textContent = mensaje;
    divAgrupacion.append(h1);

    for (let [clave, valor] of Object.entries(agrup)) {
        const divAgrupacionDato = document.createElement('div');
        divAgrupacionDato.setAttribute('class', 'agrupacion-dato');
        divAgrupacion.append(divAgrupacionDato);

        const spanAgrupacionClave = document.createElement('span');
        spanAgrupacionClave.setAttribute('class', 'agrupacion-dato-clave');
        spanAgrupacionClave.textContent = clave + ": ";
        divAgrupacionDato.append(spanAgrupacionClave);

        const spanAgrupacionValor = document.createElement('span');
        spanAgrupacionValor.setAttribute('class', 'agrupacion-dato-valor');
        spanAgrupacionValor.textContent = valor;
        divAgrupacionDato.append(spanAgrupacionValor);
    }
}

function repintar(){
    mostrarDatoEnId("presupuesto", gp.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gp.calcularTotalGastos())
    mostrarDatoEnId("balance-total", gp.calcularBalance());
    document.getElementById("listado-gastos-completo").innerHTML = "";

    for (let gasto of gp.listarGastos()){
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }
}

let botonActualizarPres = document.getElementById("actualizarpresupuesto");
    botonActualizarPres.addEventListener("click", actualizarPresupuestoWeb);

function actualizarPresupuestoWeb(){
    const presupuesto = parseInt(prompt("Introduce el presupuesto actualizado"));
    gp.actualizarPresupuesto(presupuesto);
    repintar();
}

let botonAnyadirGasto = document.getElementById("anyadirgasto");
    botonAnyadirGasto.addEventListener("click", nuevoGastoWeb);

function nuevoGastoWeb(){
    const descripcion = prompt("Introduce una descripción");
    const valor = parseInt(prompt("Introduce el valor"));
    const fecha = Date.parse(prompt("Introduce la fecha"));
    const etiquetas = prompt("Introduce la/las etiqueta/s").split(", "); //Esto convierte un string en un array

    let gasto = new gp.CrearGasto(descripcion, valor, fecha, etiquetas)
    gp.anyadirGasto(gasto);

    repintar();
}

function EditarHandle(){
    this.handleEvent = function(event){
        let descripcion = prompt("Introduce una nueva descripción", this.gasto.descripcion);
        let valor = Number(prompt("Introduce un nuevo valor", this.gasto.valor));
        let fecha = Date.parse(prompt("Introduce una nueva fecha", this.gasto.fecha));
        let etiquetas = prompt(
            "Introduce las nuevas etiquetas separadas por comas", this.gasto.etiquetas.join(", ")) ;
            //join muestra las etiquetas ya existentes separadas por una coma

        let arrayEtiquetas = etiquetas.split(", "); //split convierte las etiquetas en array separadas por una coma

        this.gasto.actualizarValor(valor);
        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);

        repintar();
    }
}

function BorrarHandle(){
    this.handleEvent = function(event){
        gp.borrarGasto(this.gasto.id);
        repintar();
    }
}

function BorarrEtiquetasHandle(){
    this.handleEvent = function(event){
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    }
}

function manejarSubmit(event){
     event.preventDefault(); //Evita que la página se recargue para que no envíe muchos formularios vacíos
    let formulario = event.currentTarget; //Este formulario es el objetivo del evento

    let desc = formulario.descripcion.value;
            let valor = Number(formulario.valor.value);
            let fecha = formulario.fecha.value;
            let etiquetas = formulario.etiquetas.value;
            
            let gasto = new gp.CrearGasto(desc, valor, fecha, ...etiquetas.split(", "))
            gp.anyadirGasto(gasto);
            repintar(); 

            document.getElementById("anyadirgasto-formulario").disabled = false; //Vuelve a activar el botón
}

function CancelarFormHandle(){
    this.handleEvent = function(event){
        this.formulario.remove();
        this.boton.disabled = false;
    }
}

function nuevoGastoWebFormulario(){
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector("form");

        formulario.addEventListener("submit", manejarSubmit) //Llama a la función de enviar (submit)

        let cancelarHandle = new CancelarFormHandle();
        cancelarHandle.formulario = formulario;
        cancelarHandle.boton = document.getElementById("anyadirgasto-formulario");
        formulario.querySelector("button.cancelar").addEventListener("click", cancelarHandle);

        document.getElementById("anyadirgasto-formulario").disabled = true;
        document.getElementById("controlesprincipales").append(plantillaFormulario);
        }

document.getElementById("anyadirgasto-formulario").addEventListener("click", nuevoGastoWebFormulario)


function ManejarEditarSubmit(){
    this.handleEvent = function(event){
        event.preventDefault();

        let form = event.currentTarget;

        let descripcion = form.descripcion.value;
        let valor = Number(form.valor.value);
        let fecha = form.fecha.value;
        let etiquetas = form.etiquetas.value.split(", ");

        this.gasto.actualizarDescripcion(descripcion);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...this.gasto.etiquetas);

        for(let etiqueta of etiquetas){
            if(etiqueta.trim() !== ""){
                this.gasto.anyadirEtiquetas(etiqueta.trim());
            }
        }
        repintar();
    }
}



function EditarHandleFormulario(){
    this.handleEvent = function(event){
        //Tiene que clonar la plantilla del formulario
        let plantillaForm = document.getElementById("formulario-template").content.cloneNode(true);
        let form = plantillaForm.querySelector("form");

        //Se iguala el value a la info del gasto para que se muestre en el formulario 
        form.descripcion.value = this.gasto.descripcion; 
        form.valor.value = Number(this.gasto.valor);
        form.fecha.value = this.gasto.fecha;
        form.etiquetas.value = this.gasto.etiquetas.join(", ");

        let manejadorSubmit = new ManejarEditarSubmit();
        manejadorSubmit.gasto = this.gasto;
        form.addEventListener("submit", manejadorSubmit)

        let cancelarHandle = new CancelarFormHandle();
        cancelarHandle.formulario = form;
        cancelarHandle.boton = event.currentTarget;
        form.querySelector("button.cancelar").addEventListener("click", cancelarHandle)

        event.currentTarget.disabled = true;
        event.currentTarget.parentElement.append(plantillaForm)

    }
}

    
document.getElementById("anyadirgasto-formulario").addEventListener("click", nuevoGastoWebFormulario);

export{
    mostrarDatoEnId,
    mostrarGastosAgrupadosWeb,
    mostrarGastoWeb,
    actualizarPresupuestoWeb
}


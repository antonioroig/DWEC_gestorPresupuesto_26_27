import * as gP from "./gestionPresupuesto.js";

function mostrarDatoEnId(idElemento, valor) {

    document.getElementById(idElemento).textContent = valor;

}

function mostrarGastoWeb(idElemento, gasto) {
    let divGasto = document.createElement("div")
    divGasto.className = "gasto";
    document.getElementById(idElemento).append(divGasto)


    let divGastoDesc = document.createElement("div")
    divGastoDesc.className = "gasto-descripcion"
    divGastoDesc.textContent = gasto.descripcion
    divGasto.append(divGastoDesc)


    let divGastoFecha = document.createElement("div")
    divGastoFecha.className = "gasto-fecha"
    divGastoFecha.textContent = new Date(gasto.fecha).toLocaleDateString("es-ES");// poner fecha legible
    divGasto.append(divGastoFecha)


    let divGastoValor = document.createElement("div")
    divGastoValor.className = "gasto-valor"
    divGastoValor.textContent = gasto.valor.toFixed(2)
    divGasto.append(divGastoValor)


    let divGastoEtiq = document.createElement("div")
    divGastoEtiq.className = "gasto-etiquetas"



    for (let etiqueta of gasto.etiquetas) {
        let spanEtiquetas = document.createElement("span")
        spanEtiquetas.className = "gasto-etiquetas-etiqueta"
        spanEtiquetas.textContent = etiqueta

        let etiquetaManejador = new BorrarEtiquetasHandle();
        etiquetaManejador.gasto = gasto;
        etiquetaManejador.etiqueta = etiqueta;

        spanEtiquetas.addEventListener("click", etiquetaManejador);
        divGastoEtiq.append(spanEtiquetas)

    };
    divGasto.append(divGastoEtiq)

    //creacion del boton EDITAR en la web
    let editarBoton = document.createElement("button");
    editarBoton.textContent = "Editar";
    editarBoton.className = "gasto-editar";

    let editarManejador = new EditarHandle();
    editarManejador.gasto = gasto;

    editarBoton.addEventListener("click", editarManejador);
    divGasto.append(editarBoton);

    //creacion del boton BORRAR en la web
    let borrarBoton = document.createElement("button")
    borrarBoton.textContent = "Borrar";
    borrarBoton.className = "gasto-borrar";

    let borrarManejador = new BorrarHandle();
    borrarManejador.gasto = gasto;

    borrarBoton.addEventListener("click", borrarManejador);
    divGasto.append(borrarBoton);

    //editar gasto con formulario

    let editarBotonForm = document.createElement("button");
    editarBotonForm.textContent = "Editar";
    editarBotonForm.className = "gasto-editar-formulario";

    let editarManejadorForm = new EditarHandleFormulario();
    editarManejadorForm.gasto = gasto;

    editarBotonForm.addEventListener("click", editarManejadorForm);
    divGasto.append(editarBotonForm);
}


function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {

    let nombres = { mes: "mes", dia: "día", anyo: "año" };

    let divMaestro = document.createElement("div");
    divMaestro.className = "agrupacion";
    document.getElementById(idElemento).append(divMaestro);

    let titulo = document.createElement("h1");
    titulo.textContent = "Gastos agrupados por " + nombres[periodo];
    divMaestro.append(titulo);

    for (let [clave, valor] of Object.entries(agrup)) {
        let divGrupo = document.createElement("div");
        divGrupo.className = "agrupacion-dato";
        divMaestro.append(divGrupo);

        let spanClave = document.createElement("span");
        spanClave.className = "agrupacion-dato-clave";
        spanClave.textContent = clave;
        divGrupo.append(spanClave);

        let spanValor = document.createElement("span");
        spanValor.className = "agrupacion-dato-valor";
        spanValor.textContent = valor;
        divGrupo.append(spanValor);
    }
}

function repintar() {
    mostrarDatoEnId("presupuesto", gP.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gP.calcularTotalGastos());
    mostrarDatoEnId("balance-total", gP.calcularBalance());
    document.getElementById("listado-gastos-completo").innerHTML = "";

    for (let gasto of gP.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }

}

// Función actualizarPresupuestoWeb y botón actualizarpresupuesto
function actualizarPresupuestoWeb() {
    gP.actualizarPresupuesto(parseInt(prompt("introduzca su presupuesto")))
    repintar();
}

let botonActualizarPresupuesto = document.getElementById("actualizarpresupuesto")
botonActualizarPresupuesto.addEventListener("click", actualizarPresupuestoWeb)

function nuevoGastoWeb() {
    let des = prompt("introduzca la descripcion");
    let valor = parseInt(prompt("introduzca el valor"));
    let fecha = prompt("introduzca la fecha");
    let etiquetas = prompt("introduzca las etiquetas").split(","); //convierte el string en un array


    let gasto = new gP.CrearGasto(des, valor, fecha, etiquetas);

    gP.anyadirGasto(gasto);
    repintar();
}
document.getElementById("anyadirgasto").addEventListener("click", nuevoGastoWeb);


function EditarHandle() {
    this.handleEvent = function () {
        let des = prompt("Descripción: " + this.gasto.descripcion);
        let valor = parseFloat(prompt("Valor: " + this.gasto.valor));
        let fecha = prompt("Fecha: " + this.gasto.fecha);
        let etiquetas = prompt("Etiquetas: " + this.gasto.etiquetas.join(",")).split(",");

        this.gasto.actualizarDescripcion(des);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
        this.gasto.anyadirEtiquetas(...etiquetas);
        repintar();
    }


}

function BorrarHandle() {
    this.handleEvent = function () {
        gP.borrarGasto(this.gasto.id)
        repintar()
    }

}

function BorrarEtiquetasHandle() {
    this.handleEvent = function () {

        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar()
    }

}


function nuevoGastoWebFormulario(event) {

    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let form = plantillaFormulario.querySelector("form");
    event.currentTarget.disabled = true // Desactiva el botón pulsado.
    // event.currentTarget es una referencia directa al elemento HTML al 
    // que le asignaste el addEventListener que se está ejecutando en ese instante.

    form.addEventListener("submit", function (e) {
        e.preventDefault(); // Evita que la pagina se recargue
        
        let des = e.currentTarget.elements.descripcion.value;
        let valor = Number(e.currentTarget.elements.valor.value);
        let fecha = e.currentTarget.elements.fecha.value;
        let etiquetas = e.currentTarget.elements.etiquetas.value.split(",");

        let nGasto = new gP.CrearGasto(des, valor, fecha, ...etiquetas)
        gP.anyadirGasto(nGasto)
        repintar()
        
        document.getElementById("anyadirgasto-formulario").disabled = false;
    });

    let botonCancelar = form.querySelector("button.cancelar");
    let cancelarObj = new CancelarHandle();// crea un objeto en memoria que contiene el método handleEvent
    cancelarObj.formCancelar = form;
    cancelarObj.botonAnyadir = event.currentTarget;
    botonCancelar.addEventListener("click", cancelarObj);

    event.currentTarget.disabled = true;
    document.getElementById("controlesprincipales").append(form);
}

function CancelarHandle(event) {
this.handleEvent = function (event) {   
        this.formCancelar.remove();
        this.botonAnyadir.disabled = false;
    };

}
document.getElementById("anyadirgasto-formulario").addEventListener("click", nuevoGastoWebFormulario);
// Le asignamos el evento a anyadirgasto-formulario.



function EditarHandleFormulario (){
    this.handleEvent = function(event){

        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        var form = plantillaFormulario.querySelector("form");
        event.currentTarget.disabled = true // Desactiva el botón pulsado.
        // event.currentTarget es una referencia directa al elemento HTML al 
        // que le asignaste el addEventListener que se está ejecutando en ese instante.

        // Mostramos datos actuales
        form.elements.descripcion.value = this.gasto.descripcion;
        form.elements.valor.value = this.gasto.valor;
        // La fecha suele guardarse en milisegundos; el input date necesita formato AAAA-MM-DD
        form.elements.fecha.value = new Date(this.gasto.fecha).toISOString().slice(0, 10);
        // Las etiquetas son un array; las unes separadas por comas
        form.elements.etiquetas.value = this.gasto.etiquetas.join(",");


        // Creamos el objeto manejador del submit y le pasamos el gasto
        let submitObj = new SubmitEditarHandleFormulario();
        submitObj.gasto = this.gasto;
        form.addEventListener("submit", submitObj);

        // Botón cancelar
        let botonCancelar = form.querySelector("button.cancelar");
        let cancelarObj = new CancelarHandle();// crea un objeto en memoria que contiene el método handleEvent
        cancelarObj.formCancelar = form;
        cancelarObj.botonAnyadir = event.currentTarget;
        botonCancelar.addEventListener("click", cancelarObj);

        // Insertamos el formulario dentro del div del gasto
        event.currentTarget.parentNode.append(form)
    }
}



function SubmitEditarHandleFormulario(){
    this.handleEvent = function(event){
    event.preventDefault();// Evita que la pagina se recargue

        this.gasto.actualizarDescripcion(event.currentTarget.elements.descripcion.value);
        this.gasto.actualizarValor(Number(event.currentTarget.elements.valor.value));
        this.gasto.actualizarFecha(event.currentTarget.elements.fecha.value);
        this.gasto.anyadirEtiquetas(event.currentTarget.elements.etiquetas.value.split(","));
            
        repintar()
    }
}




export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
}
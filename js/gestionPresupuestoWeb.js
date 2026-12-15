'use strict'
//Contiene utilidades para mostrar datos en la página interaccionHTML.html
//colocar export
//npm run test 4
//npx cypress open testeo de manera gráfica
import * as gestionPresupuesto from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor){
    let elemento = document.getElementById(idElemento);
    elemento.textContent = valor;

}

function mostrarGastoWeb(idElemento,gasto){
    const elemento = document.getElementById(idElemento);
    let divGasto = document.createElement("div");
    let divDesc = document.createElement("div");
   divGasto.className = "gasto";
   divDesc.className = "gasto-descripcion";
    let divFecha = document.createElement("div");
    divFecha.className = "gasto-fecha";
    let divValor = document.createElement("div");
    divValor.className = "gasto-valor";
    let divEtiqueta = document.createElement("div");
    divEtiqueta.className = "gasto-etiquetas";
    divDesc.textContent = gasto.descripcion;
    divFecha.textContent = gasto.fecha;
    divValor.textContent = gasto.valor;
    
    gasto.etiquetas.forEach(etiqueta => {
        let etiq = document.createElement("span");
        etiq.className = "gasto-etiquetas-etiqueta"
        etiq.textContent = etiqueta;
         let etiqHand = new BorrarEtiquetasHandle();
         etiqHand.gasto = gasto;
         etiqHand.etiqueta = etiqueta;
         etiq.addEventListener("click",etiqHand);
        divEtiqueta.appendChild(etiq);

    });
   //bton
   let btnEdit = document.createElement("button");
   btnEdit.textContent = "Editar";
   btnEdit.className = "gasto-editar";

   let btnBorrar = document.createElement("button");
   btnBorrar.textContent = "Borrar";
   btnBorrar.className = "gasto-borrar";

   let editForm = document.createElement("button");
   editForm.textContent = "Editar (formulario)";
   editForm.className = "gasto-editar-formulario";

   let handler = new EditarHandle();
   handler.gasto = gasto;

   let handBorr = new BorrarHandle();
   handBorr.gasto = gasto;
    //manejador de editar form
    let handEditFotm = new EditarHandleFormulario();
    handEditFotm.gasto = gasto;
   btnEdit.addEventListener("click", handler);
   btnBorrar.addEventListener("click", handBorr);
   editForm.addEventListener("click",handEditFotm);
    elemento.append(divGasto);
    divGasto.append(divDesc, divFecha, divValor, divEtiqueta, btnEdit,btnBorrar,editForm);
 
    
}
function mostrarGastosAgrupadosWeb(idElemento,agrup, periodo){
    const elemento = document.getElementById(idElemento);
    let divAgrupacion = document.createElement("div");
    divAgrupacion.className = "agrupacion";
   

    let h1 = document.createElement("h1");
    h1.textContent = `Gastos agrupados por ${periodo}`;
    divAgrupacion.appendChild(h1);

    for(let clave in agrup) { //para reccorrer propiedades de un objeto
        const divAgrDato = document.createElement("div");
        divAgrDato.className = "agrupacion-dato";

        let spanClave = document.createElement("span");
        spanClave.className = "agrupacion-dato-clave";
        spanClave.textContent = clave; //nomber del valor

        let spanDato = document.createElement("span");
        spanDato.className = "agrupacion-dato-valor";
        spanDato.textContent = agrup[clave]; //valor

        divAgrDato.append(spanClave,spanDato);
        divAgrupacion.appendChild(divAgrDato);
        
    };
    elemento.append(divAgrupacion);
}
function repintar(){
    let presupuesto = gestionPresupuesto.mostrarPresupuesto();
    mostrarDatoEnId("presupuesto", presupuesto);
    let gastosTot = gestionPresupuesto.calcularTotalGastos();
    mostrarDatoEnId("gastos-totales", gastosTot);
    let balance = gestionPresupuesto.calcularBalance();
    mostrarDatoEnId("balance-total", balance); 
    document.getElementById("listado-gastos-completo").innerHTML = "";
    let listadoGastos = gestionPresupuesto.listarGastos();
    listadoGastos.forEach(gasto => {
        mostrarGastoWeb("listado-gastos-completo",gasto);//!se coloca uno debajo de otro por que en mostrar gasto web usamos append
    });

}

// si le pones paréntesis le indica que ejecute inmediatamente la función
     const botonActPre = document.getElementById("actualizarpresupuesto");
     botonActPre.addEventListener("click", actualizarPresupuestoWeb);

function actualizarPresupuestoWeb(){
    let presupuestoUsu = prompt("Introduce tu presupuesto");
    const presupuesto = Number(presupuestoUsu);
     gestionPresupuesto.actualizarPresupuesto(presupuesto);
     repintar();

}
    const botonNuevoGastWeb = document.getElementById("anyadirgasto");
    botonNuevoGastWeb.addEventListener("click", nuevoGastoWeb)
function nuevoGastoWeb(){
    let desc = prompt("Dame la descripción del gasto nuevo a introducir")
    let valor = Number(prompt("Dame el valor del gasto"));
    let fecha =prompt("Dame la fecha en la que se realizó el gasto");
    let etiquetas = prompt("Indicame las etiquetas del gasto separadas por una ,").split(",");

    let gasto = new gestionPresupuesto.CrearGasto(desc,valor,fecha, ...etiquetas);
    gestionPresupuesto.anyadirGasto(gasto);
    repintar();

}
function EditarHandle(){

    this.handleEvent = function(){
        let desc = prompt("Nueva descripción", this.gasto.descripcion);
        let valor = Number(prompt("Nuevo valor", this.gasto.valor));
        let fecha = prompt("Nueva fecha",new Date(this.gasto.fecha).toISOString().slice(0, 10));
        let etiquetas = prompt("Nuevas etiquetas separadas por comas",this.gasto.etiquetas.join(","));
        this.gasto.actualizarDescripcion(desc);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);

        this.gasto.anyadirEtiquetas(...etiquetas.split(","));

        repintar();
    };

}
function BorrarHandle(){
    this.handleEvent = function (){
        let id = this.gasto.id;
        gestionPresupuesto.borrarGasto(id);
        repintar();
    }
}
//gestiona cuando haces clic en editar form
function EditarHandleFormulario(){
    this.handleEvent = function(event){
        let plantilla = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantilla.querySelector("form");
        let elementos = formulario.elements;
        //poner datos act del gasto
        elementos.descripcion.value = this.gasto.descripcion;
        elementos.valor.value = this.gasto.valor;
        //pasar de timestamp a dd-mm-aaaa
        elementos.fecha.value = new Date(this.gasto.fecha).toISOString().slice(0,10);
        elementos.etiquetas.value = this.gasto.etiquetas.join(",");
       
       // Creamos el manejador del submit
        let manejadorSubmit = new EditarGastoFormularioHandle();
        manejadorSubmit.gasto = this.gasto;
        manejadorSubmit.formulario = formulario;
        manejadorSubmit.botonAnyadir = event.currentTarget;

        formulario.addEventListener("submit", manejadorSubmit);

        // Creamos el manejador de cancelar
        let manejadorCancelar = new CancelarFormularioHandle();
        manejadorCancelar.formulario = formulario;

        // Obtenemos el botón de editar del gasto
        manejadorCancelar.botonAnyadir = event.currentTarget;

        formulario.querySelector("button.cancelar").addEventListener("click", manejadorCancelar);
        //desabitar el btn de editar
        event.currentTarget.disabled = true;
        // Mostramos el formulario dentro del gato que toca
        event.currentTarget.closest(".gasto").append(plantilla);

};
function EditarGastoFormularioHandle(){
    this.handleEvent = function(event){
        //recoge datos actualiza el gasto
        event.preventDefault();

        let campos = event.currentTarget.elements;
        let desc = campos.descripcion.value;
        let valor = Number(campos.valor.value);
        let fecha = campos.fecha.value;

        let etiquetas = campos.etiquetas.value.split(",").map(etiqueta=> etiqueta.trim()).filter(etiqueta => etiqueta !== "");
        //actualizar gasto
        this.gasto.actualizarDescripcion(desc);
        this.gasto.actualizarValor(valor);
        this.gasto.actualizarFecha(fecha);
       
        this.gasto.borrarEtiquetas(...this.gasto.etiquetas);
        this.gasto.anyadirEtiquetas(...etiquetas);

        event.currentTarget.remove();
        //habilitar de nuevo el bton de editar
        this.botonAnyadir.disabled = false;

        repintar();
    }
}
}
function BorrarEtiquetasHandle(){
    this.handleEvent = function(){
        this.gasto.borrarEtiquetas(this.etiqueta);
        repintar();
    }
}
function nuevoGastoWebFormulario(){
    //copia del formulario web
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    //acceder al form
    var formulario = plantillaFormulario.querySelector("form");
    let botonAnyadir = document.getElementById("anyadirgasto-formulario");
    //enviar handler
    formulario.addEventListener("submit",(event)=>{
        //evitar el comportamiento por defecto
        event.preventDefault();
        //crear gasto con info de los campos del form
        let campos = event.currentTarget.elements;
        let desc = campos.descripcion.value;
        let valor = Number(campos.valor.value);
        let fecha = campos.fecha.value;
        let etiquetas = campos.etiquetas.value.split(",").map(etiqueta => etiqueta.trim()).filter(etiqueta => etiqueta !== "");
        let gasto = new gestionPresupuesto.CrearGasto(desc,valor,fecha,...etiquetas);
        gestionPresupuesto.anyadirGasto(gasto);
        repintar();
        formulario.remove();
        botonAnyadir.disabled = false;
    });
    //cancelar handler
     let manejadorCancelar = new CancelarFormularioHandle();
    manejadorCancelar.formulario = formulario;
    manejadorCancelar.botonAnyadir = botonAnyadir;
    formulario.querySelector("button.cancelar").addEventListener("click", manejadorCancelar);

    // Desactivar el botón y mostrar el formulario
    botonAnyadir.disabled = true;
    document.getElementById("controlesprincipales").append(plantillaFormulario);
}

function CancelarFormularioHandle(){
    this.handleEvent = function(){
        this.formulario.remove();
        this.botonAnyadir.disabled = false;
    };
}

document.getElementById("anyadirgasto-formulario").addEventListener("click", nuevoGastoWebFormulario);

export{
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb,
    repintar,
    actualizarPresupuestoWeb,
    nuevoGastoWeb,
    nuevoGastoWebFormulario
}

import * as gPresupuesto from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor){
    const elemento = document.getElementById(idElemento);
    elemento.textContent = valor;
}
function mostrarGastoWeb(idElemento, gasto){
    const divMaestro = document.createElement('div');
    divMaestro.className = 'gasto';
    document.getElementById(idElemento).append(divMaestro);

    const divDescripcion = document.createElement('div');
    divDescripcion.className = 'gasto-descripcion';
    divDescripcion.textContent = gasto.descripcion;
    divMaestro.append(divDescripcion);

    const divFecha = document.createElement('div');
    divFecha.className = 'gasto-fecha';
    const fechaBruto = new Date(gasto.fecha);
    const fecha = fechaBruto.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
    });
    divFecha.textContent = fecha;
    divMaestro.append(divFecha);

    const divValor = document.createElement('div');
    divValor.className = 'gasto-valor';
    divValor.textContent = gasto.valor;
    divMaestro.append(divValor);

    const divEtiquetas = document.createElement('div');
    divEtiquetas.className = 'gasto-etiquetas';

    for (let etiqueta of gasto.etiquetas) {
        const spanEtiqueta = document.createElement('span');
        spanEtiqueta.className = 'gasto-etiquetas-etiqueta';
        spanEtiqueta.textContent = etiqueta + " ";
        let eliminar = new BorrarEtiquetasHandle();
        eliminar.gasto = gasto;
        eliminar.etiqueta = etiqueta;
        divEtiquetas.append(spanEtiqueta);

        spanEtiqueta.addEventListener("click", eliminar)
        
    }
    divMaestro.append(divEtiquetas);

    const btnEditar = document.createElement('button');
    btnEditar.className = 'gasto-editar'
    btnEditar.textContent = "Editar gasto";
    divMaestro.append(btnEditar);
    let editar = new EditarHandle();
    editar.gasto = gasto;

    btnEditar.addEventListener("click", editar)

    const btnBorrar = document.createElement('button');
    btnBorrar.className = 'gasto-borrar'
    btnBorrar.textContent = "Eliminar gasto";
    divMaestro.append(btnBorrar);
    let eliminar = new BorrarHandle();
    eliminar.gasto = gasto;

    btnBorrar.addEventListener("click", eliminar)

    const btnEditarFormulario = document.createElement('button');
    btnEditarFormulario.className = 'gasto-editar-formulario'
    btnEditarFormulario.type = 'button';
    btnEditarFormulario.textContent = "Editar (formulario)";
    divMaestro.append(btnEditarFormulario);
    let editarFormulario = new EditarHandleFormulario();
    editarFormulario.gasto = gasto;

    btnEditarFormulario.addEventListener("click", editarFormulario)
}
function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo){

    const divMaestro = document.createElement('div');
    divMaestro.className = 'agrupacion';
    document.getElementById(idElemento).append(divMaestro);

    const h1Agrup = document.createElement('h1');
    h1Agrup.textContent = "Gastos agrupados por " + periodo;
    divMaestro.append(h1Agrup);
    
    
    for (let [clave,valor] of Object.entries(agrup)){
        const divAgrup = document.createElement('div');
        divAgrup.className = 'agrupacion-dato';
        divMaestro.append(divAgrup);
        
        const spanClave = document.createElement('span');
        spanClave.className = 'agrupacion-dato-clave';
        spanClave.textContent = clave + ": ";
        divAgrup.append(spanClave);

        const spanValor = document.createElement('span');
        spanValor.className = 'agrupacion-dato-valor';
        spanValor.textContent = valor.toFixed(2);
        divAgrup.append(spanValor);


    }

    
}
function repintar(){
    mostrarDatoEnId("presupuesto", gPresupuesto.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gPresupuesto.calcularTotalGastos().toFixed(2));
    mostrarDatoEnId("balance-total", gPresupuesto.calcularBalance().toFixed(2));
    document.getElementById('listado-gastos-completo').innerHTML = '';

    for (let gasto of gPresupuesto.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto);
    }

}
function actualizarPresupuestoWeb(){
    let presupuesto = prompt("Introduzca el nuevo presupuesto")
    presupuesto = parseFloat(presupuesto);
    gPresupuesto.actualizarPresupuesto(presupuesto);
    repintar();
}
let botonActualizar = document.getElementById('actualizarpresupuesto');
botonActualizar.addEventListener("click", actualizarPresupuestoWeb);

function nuevoGastoWeb(){
    let descripcion = prompt("Introduzca la descripcion del gasto");
    let valor = prompt("Introduzca el valor del gasto");
    valor = parseFloat(valor);
    let fecha = prompt("Introduce la fecha en la que se realizo el gasto (yyyy-mm-dd)");
    let etiquetas = prompt("Introduce las etiquetas separadas por comas");
    etiquetas = etiquetas.split(", ");
    let gasto = new gPresupuesto.CrearGasto(descripcion, valor, fecha, ...etiquetas);
    gPresupuesto.anyadirGasto(gasto);
    repintar()
}
let botonNuevoGasto = document.getElementById('anyadirgasto');
botonNuevoGasto.addEventListener("click", nuevoGastoWeb);

function EditarHandle(){
    this.handleEvent = function(){
        let gasto = this.gasto.id;
        let descripcion = prompt("Introduzca la descripcion del gasto");
        this.gasto.actualizarDescripcion(descripcion);
        let valor = prompt("Introduzca el valor del gasto");
        valor = parseFloat(valor);
        this.gasto.actualizarValor(valor);
        let fecha = prompt("Introduce la fecha en la que se realizo el gasto (yyyy-mm-dd)");
        this.gasto.actualizarFecha(fecha);
        let etiquetas = prompt("Introduce las etiquetas separadas por comas");
        etiquetas = etiquetas.split(",");
        this.gasto.anyadirEtiquetas(etiquetas);
        repintar()
    }
}

function BorrarHandle(){
    this.handleEvent = function(){
        let gasto = this.gasto.id;
        gPresupuesto.borrarGasto(gasto)
        repintar()
    }
}

function BorrarEtiquetasHandle(){
    this.handleEvent = function(){
        this.gasto.borrarEtiquetas(this.etiqueta)
        repintar()
    }
}

function nuevoGastoWebFormulario(event){
    let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
    let formulario = plantillaFormulario.querySelector('form');
    let controles = document.getElementById('controlesprincipales')
    controles.append(formulario);
    event.currentTarget.disabled = true;
    let cancelar = new CancelarHandle();
    cancelar.formulario = formulario;
    cancelar.boton = event.currentTarget;
    formulario.querySelector("button.cancelar").addEventListener("click", cancelar);
    formulario.addEventListener("submit", function(event){
        event.preventDefault()
        let descripcion = event.currentTarget.elements.descripcion.value;
        let valor = Number(event.currentTarget.elements.valor.value);
        let fecha = Date.parse(event.currentTarget.elements.fecha.value);
        let etiquetas = event.currentTarget.elements.etiquetas.value;

        let nuevoGasto = new gPresupuesto.CrearGasto(descripcion, valor, fecha, etiquetas);
        gPresupuesto.anyadirGasto(nuevoGasto);

        repintar();
        let btnFormulario = document.getElementById('anyadirgasto-formulario');
        btnFormulario.addEventListener("click", nuevoGastoWebFormulario);
        btnFormulario.disabled = false;
    })
}
let btnFormulario = document.getElementById('anyadirgasto-formulario');
btnFormulario.addEventListener("click", nuevoGastoWebFormulario);
btnFormulario.disabled = false;

function CancelarHandle(){
    this.handleEvent = function(){
        this.formulario.remove();
        this.boton.disabled = false;
    }
}

function EditarHandleFormulario(){
    this.handleEvent = function(event){
        let gasto = this.gasto;
        let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
        let formulario = plantillaFormulario.querySelector('form');
        let botonEditar = event.currentTarget;

        formulario.elements.descripcion.value = gasto.descripcion;
        formulario.elements.valor.value = gasto.valor;
        formulario.elements.fecha.value = new Date(gasto.fecha).toISOString().slice(0, 10);
        formulario.elements.etiquetas.value = gasto.etiquetas.join(",");

        formulario.addEventListener("submit", function(event){
            event.preventDefault();
            let form = event.currentTarget;
            gasto.actualizarDescripcion(form.elements.descripcion.value);
            gasto.actualizarValor(Number(form.elements.valor.value));
            gasto.actualizarFecha(form.elements.fecha.value);
            gasto.borrarEtiquetas(...gasto.etiquetas);
            gasto.anyadirEtiquetas(...form.elements.etiquetas.value.split(",").filter(e => e !== ""));
            repintar();
        });

        let cancelar = new CancelarHandle();
        cancelar.formulario = formulario;
        cancelar.boton = botonEditar;
        formulario.querySelector("button.cancelar").addEventListener("click", cancelar);
        botonEditar.disabled = true;
        botonEditar.parentNode.append(formulario);
    }
}

export{
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
}
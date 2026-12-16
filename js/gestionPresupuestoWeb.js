import * as gp from './gestionPresupuesto.js';

function mostrarDatoEnId(idElemento, valor){
    document.getElementById(idElemento).textContent = valor
}
function mostrarGastoWeb(idElemento, gasto) {
    let gastoPadre = document.createElement("div");
    gastoPadre.className = "gasto";

    let gastoHijo = document.createElement("div");
    gastoHijo.className = "gasto-descripcion";
    gastoHijo.textContent = gasto.descripcion;
    gastoPadre.append(gastoHijo);

    let gastoHijo2 = document.createElement("div");
    gastoHijo2.className = "gasto-fecha";
    let miFecha = new Date(gasto.fecha)
    gastoHijo2.textContent = miFecha.toLocaleDateString('es');
    gastoPadre.append(gastoHijo2);

    let gastoHijo3 = document.createElement("div");
    gastoHijo3.className = "gasto-valor";
    gastoHijo3.textContent = gasto.valor;
    gastoPadre.append(gastoHijo3);

    let gastoHijo4 = document.createElement("div");
    gastoHijo4.className = "gasto-etiquetas";
    gastoPadre.append(gastoHijo4);

    for (let etiqueta of gasto.etiquetas) { 
        let etiqueta1 = document.createElement("span");
        etiqueta1.className = "gasto-etiquetas-etiqueta";
        etiqueta1.textContent = etiqueta;
        gastoHijo4.append(etiqueta1);

        let etiquetaBorrar = new BorrarEtiquetasHandle()
        etiquetaBorrar.gasto = gasto
        etiquetaBorrar.etiqueta = etiqueta

        etiqueta1.addEventListener('click',etiquetaBorrar)
    }
    
    let botonEditar = document.createElement("button")
    botonEditar.className = "gasto-editar"
    botonEditar.textContent = "Editar"
    gastoPadre.append(botonEditar)

    
    let botonBorrar = document.createElement("button")
    botonBorrar.className = "gasto-borrar"
    botonBorrar.textContent = "Borrar"
    gastoPadre.append(botonBorrar)

    let botonEditarFormulario = document.createElement("button")
    botonEditarFormulario.className = "gasto-editar-formulario"
    botonEditarFormulario.type = "button"
    botonEditarFormulario.textContent = "Editar (formulario)"
    gastoPadre.append(botonEditarFormulario)


    let miEdicion = new EditarHandle()
    miEdicion.g = gasto

    
    let miBorrar = new BorrarHandle()
    miBorrar.gasto = gasto



    let miEditarFormulario = new EditarHandleFormulario()
    miEditarFormulario.gasto = gasto


    botonEditarFormulario.addEventListener("click",miEditarFormulario)


    botonEditar.addEventListener("click", miEdicion);


    botonBorrar.addEventListener("click", miBorrar);

    let id = document.getElementById(idElemento);
    if (id) {
        id.append(gastoPadre);
    }
}

function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo){
    let agrupPadre = document.createElement("div")
    agrupPadre.className = "agrupacion"
    
    let textoPeriodo = periodo
    if(periodo === 'dia'){
        textoPeriodo = 'día'
    }
    if(periodo === 'anyo'){
        textoPeriodo = 'año'
    }
    
    let encabezado = document.createElement("h1")
    encabezado.textContent = `Gastos agrupados por ${textoPeriodo}`
    agrupPadre.append(encabezado)

    for(let [clave,valor] of Object.entries(agrup)){
        let agrupHijo1 = document.createElement("div")
        agrupHijo1.className = "agrupacion-dato"

        let agrupHijo2 = document.createElement("span")
        agrupHijo2.className = "agrupacion-dato-clave"
        agrupHijo2.textContent = clave
        agrupHijo1.append(agrupHijo2)

        let agrupHijo3 = document.createElement("span")
        agrupHijo3.className = "agrupacion-dato-valor"
        agrupHijo3.textContent = `: ${valor.toFixed(2)}`
        agrupHijo1.append(agrupHijo3)

        agrupPadre.append(agrupHijo1);
    }
    let id = document.getElementById(idElemento);
    if (id) {
        id.append(agrupPadre);
    }
} 
function repintar(){
    mostrarDatoEnId('presupuesto', gp.mostrarPresupuesto())
    mostrarDatoEnId('gastos-totales',gp.calcularTotalGastos())
    mostrarDatoEnId('balance-total',gp.calcularBalance())
    document.getElementById('listado-gastos-completo').innerHTML = ""
    for(let gasto of gp.listarGastos()){
    mostrarGastoWeb('listado-gastos-completo',gasto)
    }
}
function actualizarPresupuestoWeb(){
    let presupuesto = prompt('Introduce una cantidad de presupuesto',1600)
    presupuesto = Number(presupuesto)
    gp.actualizarPresupuesto(presupuesto)
    repintar()
}
document.getElementById("actualizarpresupuesto").addEventListener("click",actualizarPresupuestoWeb)
function nuevoGastoWeb(){
    let descripcion = prompt('Introduce una descipcion','Esta es la descripcion')
    let valor = prompt('Introduce el valor','50')
    valor = Number(valor)
    let fecha = prompt('Introduce la fecha','2026-11-17')
    let etiqueta = prompt('Introduce una etiqueta','etiqueta1,etiqueta2,etiqueta3')
    let arrayEtiqueta = etiqueta.split(', ') 
    let gasto = new gp.CrearGasto(descripcion,valor,fecha,...arrayEtiqueta)
    gp.anyadirGasto(gasto)
    repintar()
}
document.getElementById("anyadirgasto").addEventListener("click",nuevoGastoWeb)
function EditarHandle(){
    this.handleEvent = function(event){    
    let descripcion = prompt('Introduce una descipcion','Esta es la descripcion')
    let valor = prompt('Introduce el valor','50')
    valor = Number(valor)
    let fecha = prompt('Introduce la fecha','2026-11-17')
    let etiqueta = prompt('Introduce una etiqueta','etiqueta1,etiqueta2,etiqueta3')
    let arrayEtiqueta = etiqueta.split(', ') 
    let gasto = new gp.CrearGasto(descripcion,valor,fecha,...arrayEtiqueta)
    this.g.actualizarValor(valor)
    this.g.actualizarDescripcion(descripcion)
    this.g.actualizarFecha(fecha)
    this.g.anyadirEtiquetas(...arrayEtiqueta)
    repintar()
    }
}
function BorrarHandle(){
    this.handleEvent = function(event){    
    gp.borrarGasto(this.gasto.id)
    repintar()
    }
}
function BorrarEtiquetasHandle(){
    this.handleEvent = function(event){
        this.gasto.borrarEtiquetas(this.etiqueta)
        repintar()
    }
}
function nuevoGastoWebFormulario(event){
    let plantillaFormulario = document.getElementById("formulario-template")

    let clone = plantillaFormulario.content.cloneNode(true);

    let form = clone.querySelector("form")
    
    let btnAnyadir = event.currentTarget

    form.addEventListener('submit',submitForm)

    let btnCancelar = form.querySelector('button.cancelar')

    let miCancelar = new CancelarHandleFormulario()
    miCancelar.form = form
    miCancelar.btnAnyadir = btnAnyadir

    btnCancelar.addEventListener('click',miCancelar)

    btnAnyadir.setAttribute('disabled','')

    let controles = document.getElementById('controlesprincipales')
    controles.append(clone)
}

function CancelarHandleFormulario(){
    this.handleEvent = function(event){
        this.form.remove()
        this.btnAnyadir.removeAttribute('disabled')
    }
}
document.getElementById("anyadirgasto-formulario").addEventListener("click",nuevoGastoWebFormulario)

function submitForm(event){
    event.preventDefault()
    let form = event.currentTarget

    let descripcion = form.elements.descripcion.value
    let valor = Number(form.elements.valor.value)
    let fecha = form.elements.fecha.value
    let etiqueta = form.elements.etiquetas.value.split(',')

    let nuevoGasto = new gp.CrearGasto(descripcion,valor,fecha,...etiqueta)
    gp.anyadirGasto(nuevoGasto)

    repintar()

    document.getElementById('anyadirgasto-formulario').removeAttribute('disabled')
}

function EditarHandleFormulario(){
    this.handleEvent = function(event){
        let plantillaFormulario = document.getElementById("formulario-template")

        let clone = plantillaFormulario.content.cloneNode(true);

        let form = clone.querySelector("form")

        form.elements.descripcion.value = this.gasto.descripcion
        form.elements.valor.value = this.gasto.valor
        form.elements.fecha.value = this.gasto.obtenerPeriodoAgrupacion("dia")
        form.elements.etiquetas.value = this.gasto.etiquetas.join(',')

        let miSubmit = new SubmitEditarHandleFormulario()
        miSubmit.gasto = this.gasto
        form.addEventListener("submit", miSubmit)

        let botonEditar = event.currentTarget
        botonEditar.setAttribute('disabled','')

        
        let miCancelar = new CancelarHandleFormulario()
        miCancelar.form = form
        miCancelar.btnAnyadir = botonEditar
        let btnCancelar = form.querySelector('button.cancelar') 
        btnCancelar.addEventListener('click', miCancelar)

        botonEditar.parentElement.append(clone)
    }
}

function SubmitEditarHandleFormulario(){
    this.handleEvent = function(event){
        event.preventDefault()
        let form = event.currentTarget
        let descripcion = form.elements.descripcion.value
        let valor = Number(form.elements.valor.value)
        let fecha = form.elements.fecha.value
        let etiqueta = form.elements.etiquetas.value.split(',')

        this.gasto.actualizarDescripcion(descripcion)
        this.gasto.actualizarValor(valor)
        this.gasto.actualizarFecha(fecha)
        this.gasto.anyadirEtiquetas(...etiqueta)
        repintar()
    }
}

export{
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb, 
    repintar,
    actualizarPresupuestoWeb,
    nuevoGastoWeb,
    EditarHandle,
    BorrarHandle,
    BorrarEtiquetasHandle, 
    nuevoGastoWebFormulario,
    EditarHandleFormulario
}
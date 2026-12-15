import * as gP
    from "./gestionPresupuesto.js"

function mostrarDatoEnId(idElemento, valor) {
    const Elemento = document.getElementById(idElemento);
    Elemento.textContent = String(valor);
};

function repintar() {
    mostrarDatoEnId("presupuesto", gP.mostrarPresupuesto());
    mostrarDatoEnId("gastos-totales", gP.calcularTotalGastos().toFixed(2));
    mostrarDatoEnId("balance-total", gP.calcularBalance().toFixed(2));

    document.getElementById("listado-gastos-completo").innerHTML = '';


    for (let gasto of gP.listarGastos()) {
        mostrarGastoWeb("listado-gastos-completo", gasto)
    }

}


function actualizarPresupuestoWeb() {
    let promptPres = prompt("Introduzca el nuevo presupuesto");
    promptPres = parseFloat(promptPres);
    gP.actualizarPresupuesto(promptPres);
    repintar();
}
let actualizarPres = document.getElementById("actualizarpresupuesto");
actualizarPres.addEventListener("click", actualizarPresupuestoWeb);


function nuevoGastoWeb() {
    let promptDes = prompt("Introduzca la descripción:");

    let promptValor = prompt("Introduzca el valor: ");
    promptValor = parseFloat(promptValor);

    let promptDate = prompt("Introduzca la fecha en formato: yyyy-mm-dd");

    let promptEti = prompt("Introduzca etiquetas separadas por comas: (eti1, eti2, eit3...)");
    promptEti = promptEti.split(", ");

    let gasto = new gP.CrearGasto(promptDes, promptValor, promptDate, ...promptEti)
    gP.anyadirGasto(gasto);

    repintar();
}
let nuevoGasto = document.getElementById("anyadirgasto");
nuevoGasto.addEventListener("click", nuevoGastoWeb);


function EditarHandle() {
    this.handleEvent = function (event) {
        let promptDes = prompt("Introduzca la descripción:", this.gasto.descripcion);
        this.gasto.actualizarDescripcion(promptDes);

        let promptValor = prompt("Introduzca el valor: ", this.gasto.valor);
        promptValor = parseFloat(promptValor);
        this.gasto.actualizarValor(promptValor)

        let promptDate = prompt("Introduzca la fecha en formato: yyyy-mm-dd", this.gasto.fecha);
        this.gasto.actualizarFecha(promptDate);

        let promptEti = prompt("Introduzca etiquetas separadas por comas: (eti1, eti2, eit3...)", this.gasto.etiquetas);
        promptEti = promptEti.split(", ");
        this.gasto.anyadirEtiquetas(promptEti);

        repintar();
    }
}

function BorrarHandle() {
    this.handleEvent = function (event) {
        let gasto = this.gasto.id;
        gP.borrarGasto(gasto);

        repintar();
    }
}

function BorrarEtiquetasHandle() {
    this.handleEvent = function (event) {
        this.gasto.borrarEtiquetas(this.etiqueta);

        repintar();
    }
}

function mostrarGastoWeb(idElemento, gasto) {
    const Elemento = document.getElementById(idElemento);
    const div_gasto = document.createElement("div");
    div_gasto.className = "gasto";

    const gasto_des = document.createElement("div");
    gasto_des.className = "gasto-descripcion";
    gasto_des.textContent = gasto.descripcion;

    const gasto_fecha = document.createElement("div");
    gasto_fecha.className = "gasto-fecha";
    let fecha = new Date(gasto.fecha).toLocaleDateString("es", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
    gasto_fecha.textContent = fecha;

    const gasto_valor = document.createElement("div");
    gasto_valor.className = "gasto-valor";
    gasto_valor.textContent = gasto.valor;

    const gasto_etiquetas = document.createElement("div");
    gasto_etiquetas.className = "gasto-etiquetas";


    const boton_editar = document.createElement("button");
    boton_editar.setAttribute("type", "button");
    boton_editar.textContent = "Editar";
    boton_editar.className = "gasto-editar";

    const editorGasto = new EditarHandle();
    editorGasto.gasto = gasto;
    boton_editar.addEventListener("click", editorGasto)


    const boton_borrar = document.createElement("button");
    boton_borrar.setAttribute("type", "button");
    boton_borrar.className = "gasto-borrar";
    boton_borrar.textContent = "Borrar"

    const editBorrarGasto = new BorrarHandle();
    editBorrarGasto.gasto = gasto;
    boton_borrar.addEventListener("click", editBorrarGasto);


    const btnGastoEdit = document.createElement("button");
    btnGastoEdit.setAttribute("type", "button");
    btnGastoEdit.className = "gasto-editar-formulario";
    btnGastoEdit.textContent = "Editar";

    const editorGastoEdit = new EditarHandleformulario();
    editorGastoEdit.gasto = gasto;
    btnGastoEdit.addEventListener("click", editorGastoEdit)

    for (const eti of gasto.etiquetas) {
        const spanEti = document.createElement("span")
        spanEti.className = "gasto-etiquetas-etiqueta";
        spanEti.textContent = eti + " ";

        const editBorrarEti = new BorrarEtiquetasHandle();
        editBorrarEti.gasto = gasto;
        editBorrarEti.etiqueta = eti;
        spanEti.addEventListener("click", editBorrarEti);

        gasto_etiquetas.append(spanEti);
    }

    Elemento.append(div_gasto);
    div_gasto.append(gasto_des, gasto_fecha, gasto_valor, gasto_etiquetas, boton_editar, boton_borrar, btnGastoEdit);

};

function EditarHandleformulario() {
    this.handleEvent = function (event) {
        let btnEdit = event.currentTarget;
        btnEdit.disabled = true;

        let div = event.currentTarget.parentNode;
        div.append(formulario);

        let btnCancel = formulario.querySelector(".cancelar")

        formulario.elements.descripcion.value = this.gasto.descripcion;
        formulario.elements.etiquetas.value = this.gasto.etiquetas;
        formulario.elements.valor.value = this.gasto.valor;
        formulario.elements.fecha.value = new Date(this.gasto.fecha).toISOString().substring(0, 10);

        let manejarSubmit = new submitMann();
        manejarSubmit.gasto = this.gasto;
        formulario.addEventListener("submit", manejarSubmit);

        let cancel = new cancelar();
        cancel.btnEditar = btnEdit;
        btnCancel.addEventListener("click", cancel);


    }
}


function submitMann() {
    this.handleEvent = function (event) {

        event.preventDefault();

        let desc = formulario.elements.descripcion.value;
        let fech = Date.parse(formulario.elements.fecha.value);
        let etiquet = formulario.elements.etiquetas.value.split(", ");
        let val = Number(formulario.elements.valor.value);

        this.gasto.descripcion = desc;
        this.gasto.fecha = fech;
        this.gasto.etiquetas = etiquet;
        this.gasto.valor = val;

        btnForm.disabled = false;

        repintar();

    }
}
function mostrarGastosAgrupadosWeb(idElemento, agrup, periodo) {
    const Elemento = document.getElementById(idElemento);

    const agrupacion = document.createElement("div");
    agrupacion.className = "agrupacion";

    const titulo = document.createElement("h1")
    titulo.textContent = "Gastos agrupados por " + periodo;

    Elemento.append(agrupacion);
    agrupacion.append(titulo);

    for (let [clave, valor] of Object.entries(agrup)) {
        const agrupDato = document.createElement("div");
        agrupDato.className = "agrupacion-dato";
        agrupacion.append(agrupDato);

        const datoClave = document.createElement("span");
        datoClave.className = "agrupacion-dato-clave";
        datoClave.textContent = clave + ": ";

        const datoValor = document.createElement("span");
        datoValor.className = "agrupacion-dato-valor";
        datoValor.textContent = valor.toFixed(2);

        agrupDato.append(datoClave, datoValor);
    }



};


let plantillaFormulario = document.getElementById("formulario-template").content.cloneNode(true);
let formulario = plantillaFormulario.querySelector("form");
let btnForm = document.getElementById("anyadirgasto-formulario");

function nuevoGastoWebFormulario(event) {

    let controlesPrincipales = document.getElementById("controlesprincipales");
    let btnCancelar = formulario.querySelector("button.cancelar");

    formulario.addEventListener("submit", manejarSubmit);

    let objCancelar = new cancelar();
    btnCancelar.addEventListener("click", objCancelar)

    btnForm.disabled = true;
    controlesPrincipales.append(plantillaFormulario);
}
btnForm.addEventListener("click", nuevoGastoWebFormulario);

function cancelar() {
    this.handleEvent = function (event) {
        formulario.remove();
        btnForm.disabled = false;
        if(this.btnEditar){
            this.btnEditar.disabled = false;
        }
    }
}

function manejarSubmit(event) {
    event.preventDefault();

    let descripcion = formulario.elements.descripcion.value;
    let fecha = Date.parse(formulario.elements.fecha.value);
    let etiquetas = formulario.elements.etiquetas.value.split(", ");
    let valor = Number(formulario.elements.valor.value);

    let nuevoGasto = new gP.CrearGasto(descripcion, valor, fecha, etiquetas);
    gP.anyadirGasto(nuevoGasto);

    btnForm.disabled = false;

    repintar();
}

function cancelarHandle(event) {

    let formulario = plantillaFormulario.querySelector("form");
    let btnCancelar = formulario.querySelector("button.cancelar");
}

export {
    mostrarDatoEnId,
    mostrarGastoWeb,
    mostrarGastosAgrupadosWeb
}
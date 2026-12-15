'use strict';
// TODO: Crear las funciones, objetos y variables indicadas en el enunciado

// TODO: Variable global
let presupuesto = 0
let gastos = [];
let idGasto = 0;

function actualizarPresupuesto(numero) {
    // TODO
    if (typeof numero === "number" && numero >=0){
        presupuesto = numero
        return numero;
    }
    else{
        console.log("Error: Valor no válido")
        return -1;
    }
}

function mostrarPresupuesto() {
    // TODO
    return `Tu presupuesto actual es de ${presupuesto} €`;
}

function CrearGasto(descripcion, valor, fecha, ...etiquetas) { //...permite no saber de antemano cuántas etiquetas va a recibir
    // Descripción
    this.descripcion = descripcion

    //Valor
    if (typeof valor === "number" && valor >= 0){
        this.valor = valor
    }
    else{
        this.valor = 0
    }

    //Fecha
    //si no se define, será la actual
    if (fecha === undefined) {
        this.fecha = Date.now();
    } else {
        let fechaTimestamp = Date.parse(fecha); //sino, se convierte el string en fecha con timeStamp

        if (isNaN(fechaTimestamp)) { //si el formato no es válido, se deja la fecha actual
            this.fecha = Date.now();
        } else {
            this.fecha = fechaTimestamp;
        }
    }

    //Etiquetas
    this.etiquetas = []; //primero se crea el array vacío
    // añade las etiquetas recibidas al crear el gasto
    for (let etiqueta of etiquetas) {
        if (!this.etiquetas.includes(etiqueta)) {
            this.etiquetas.push(etiqueta); //push añade el elemento al final de la lista
        }
    }

    this.mostrarGasto = function(){
        return `Gasto correspondiente a ${this.descripcion} con valor ${this.valor} €`;
    }

    this.actualizarDescripcion = function(descripcion){
        this.descripcion = descripcion;
    }
    
    this.actualizarValor = function(valor){
        if(typeof valor === "number" && valor >= 0){
            this.valor = valor;
        }
    }

    this.anyadirEtiquetas = function(...nuevasEtiquetas) {
        for (let etiqueta of nuevasEtiquetas) {
            if (!this.etiquetas.includes(etiqueta)) {
                this.etiquetas.push(etiqueta);
            }
        }
    }

    this.mostrarGastoCompleto = function(){
        let textoEtiquetas = "";
        for (let etiqueta of this.etiquetas){
            textoEtiquetas += `- ${etiqueta}\n`
        }
        
return `Gasto correspondiente a ${this.descripcion} con valor ${this.valor} €.
Fecha: ${new Date(this.fecha).toLocaleString()}
Etiquetas:
${textoEtiquetas}`;
}

    this.actualizarFecha = function (fecha){
        let fechaTimestamp = Date.parse(fecha)
        if (!isNaN(fechaTimestamp)) {
            this.fecha = fechaTimestamp;
        }
    }

     this.borrarEtiquetas = function (...etiquetasABorrar) {
        for (let etiqueta of etiquetasABorrar) {
            let posicion = this.etiquetas.indexOf(etiqueta);

            if (posicion !== -1) {
                this.etiquetas.splice(posicion, 1);
            }
        }
    };

    this.obtenerPeriodoAgrupacion = function (periodo){
        const fecha = new Date(this.fecha);
        const anyo = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0")

        switch(periodo){
            case 'dia':
                return `${anyo}-${mes}-${dia}`;
            
            case 'mes':
                return `${anyo}-${mes}`;

            case 'anyo':
                return `${anyo}`;

            default:
                return null;
        }

    }
}

function listarGastos(){
    return gastos;
}

function anyadirGasto(gasto){
    gasto.id = idGasto
    idGasto++;
    gastos.push(gasto)
}


function borrarGasto(id){
    for(let i = 0; i <gastos.length; i++){
        if(gastos[i].id === id){
            gastos.splice(i, 1);
            return; //este return hace que termine cuando lo encuentre (si lo encuentra)
        }
    }
}


function calcularTotalGastos(){
    let total = 0
    for (let gasto of gastos){
        total = total + gasto.valor
    }
    return total;
}

function calcularBalance(){
    return presupuesto - calcularTotalGastos();
}


function filtrarGastos(filtros) {
    return gastos.filter(function(gasto) {

        // Filtrar por fecha mínima
        if (filtros.fechaDesde &&
            new Date(gasto.fecha) < new Date(filtros.fechaDesde)) {
            return false;
        }

        // Filtrar por fecha máxima
        if (filtros.fechaHasta &&
            new Date(gasto.fecha) > new Date(filtros.fechaHasta)) {
            return false;
        }

        // Filtrar por valor mínimo
        if (filtros.valorMinimo !== undefined &&
            gasto.valor < filtros.valorMinimo) {
            return false;
        }

        // Filtrar por valor máximo
        if (filtros.valorMaximo !== undefined &&
            gasto.valor > filtros.valorMaximo) {
            return false;
        }

        // Filtrar por descripción
        if (filtros.descripcionContiene &&
            !gasto.descripcion.toLowerCase().includes( 
                filtros.descripcionContiene.toLowerCase()
                //esta consultando que la descripcion del gasto en minusculas no se incluya en 
                //la descripcion del filtros en minusculas
            )) {
            return false;
        }

        // Filtrar por etiquetas
        if (filtros.etiquetasTiene && //comprueba que tenga un valor verdadero, haya o no etiquetas en ese obj
            !gasto.etiquetas.some(function(etiqueta) { //some recorre el array de etiquetas de gastos y comprueba si 1 de los elementos cumple la condicion
                return filtros.etiquetasTiene.some(function(etiquetaFiltro) { //some recorre el array de etiquetas de filtros
                    return etiqueta.toLowerCase() === etiquetaFiltro.toLowerCase(); //comprueba si la etiqueta del gasto coincide con la etiqueta del filtro
                });
            })) {
            return false;
        }

        return true;
    });
}

//obtiene el total de dinero gastado agrupando los gastos en un periodo determinado aplicando unos filtros
function agruparGastos(periodo = "mes", etiquetas = [], fechaDesde, fechaHasta) {

    if (fechaHasta === undefined) {
        fechaHasta = new Date().toISOString().split("T")[0]; 
        /* new Date crea un nuevo objeto Date con la fecha y hora actual, parecido a Wed Nov 25 2026 11:30:00
        .toISOString convierte la fecha en una cadena de texto con un formato estándar, parecido a 2026-11-25T10:30:00.000Z
        .split sirve para dividir una cadena de texto con un separador (en este caso T), devuelve un array con 2 elementos:
            [ "2026-11-25",
            "10:30:00.000Z" ]
        seleccionamos el separador "T" y utilizamos [0] para que acceda solo al primer elemento, por lo que devuelve "2026-11-25" */
    }

    let filtros = { //creamos una variable filtros
        fechaHasta: fechaHasta //le asignamos un objeto que contiene la propiedad fechaHasta, cuyo valor es la variable fechaHasta
    };

    if (etiquetas.length > 0) {
        filtros.etiquetasTiene = etiquetas; //añadimos una nueva propiedad al objeto filtros con el valor del array
    }

    if (fechaDesde !== undefined) {
        filtros.fechaDesde = fechaDesde; //añadimos una nueva propiedad al objeto filtros con el valor de la variable
    }

    let gastosFiltrados = filtrarGastos(filtros); 
    //le pasamos filtros como argumento para obtener los gastos con esas condiciones, devuelve un array

    return gastosFiltrados.reduce(function(acc, gasto) {

        let clave = gasto.obtenerPeriodoAgrupacion(periodo); //devuelve el período en un string ("anyo", "anyo-mes", "anyo-mes-dia")

        if (acc[clave] === undefined) { //comprobamos si ya se ha definido
            acc[clave] = 0; //en caso de que sea la 1ª vez que aparece, se le da el valor 0
        }

        acc[clave] += gasto.valor; //suma el valor de los gastos que hay en el periodo que especifica

        return acc;

    }, {}); //{} indica el valor inicial del acc, comienza siendo un objeto vacío
}



// NO MODIFICAR A PARTIR DE AQUÍ: exportación de funciones y objetos creados para poder ejecutar los tests.
// Las funciones y objetos deben tener los nombres que se indican en el enunciado
// Si al obtener el código de una práctica se genera un conflicto, por favor incluye todo el código que aparece aquí debajo
export   {
    mostrarPresupuesto,
    actualizarPresupuesto,
    CrearGasto,
    listarGastos,
    anyadirGasto,
    borrarGasto,
    calcularTotalGastos,
    calcularBalance,
    filtrarGastos,
    agruparGastos
}



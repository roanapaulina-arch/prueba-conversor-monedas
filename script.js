// Referencias al DOM
const inputMonto = document.getElementById("monto");
const selectMoneda = document.getElementById("moneda");
const btnBuscar = document.getElementById("btnBuscar");
const resultadoDOM = document.getElementById("resultado");
const canvas = document.getElementById("myChart");

// Variable global para destruir el gráfico anterior si existe
let myChart = null;

// Escuchar el evento click
btnBuscar.addEventListener("click", () => {
    const monto = inputMonto.value;
    const moneda = selectMoneda.value;

    // Validación simple
    if (monto === "" || moneda === "") {
        alert("Por favor ingrese un monto y seleccione una moneda");
        return;
    }

    getMoneda(moneda, monto);
});

// Función asíncrona para obtener datos 
async function getMoneda(moneda, monto) {
    try {
        // Requerimiento 4: Uso de try/catch para capturar errores 
        resultadoDOM.innerHTML = "Cargando...";
        
        // Requerimiento 1: Obtener tipos de cambio desde mindicador.cl con fetch 
        const res = await fetch(`https://mindicador.cl/api/${moneda}`);
        const data = await res.json();

        // Calcular y mostrar resultado 
        // La API devuelve una serie, tomamos el valor más actual 
        const valorActual = data.serie[0].valor;
        const total = (monto / valorActual).toFixed(2); // Calculamos cambio

        // Requerimiento 2: Mostrar en el DOM 
        resultadoDOM.innerHTML = `Resultado: $${total}`;

        // Requerimiento 5: Implementar gráfico 
        renderizarGrafico(data.serie);

    } catch (error) {
        // Requerimiento 4: Mostrar el error en el DOM 
        resultadoDOM.innerHTML = `Error al obtener datos: ${error.message}`;
        console.error(error);
    }
}

// Función para el gráfico 
function renderizarGrafico(serie) {
    // 1. Preparar datos: La API devuelve muchos días, tomamos los últimos 10 
    const ultimos10 = serie.slice(0, 10).reverse(); // Reverse para que sea cronológico

    // Creamos arrays para labels (fechas) y data (valores)
    const labels = ultimos10.map(item => item.fecha.substring(0, 10)); // Cortamos la fecha
    const valores = ultimos10.map(item => item.valor);

    // 2. Destruir gráfico anterior si existe 
    if (myChart) {
        myChart.destroy();
    }

    // 3. Crear nuevo gráfico
    myChart = new Chart(canvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Historial últimos 10 días`,
                data: valores,
                borderColor: 'red',
                borderWidth: 2,
                fill: false
            }]
        },
        options: {
            responsive: true,
        }
    });
}
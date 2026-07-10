const URL = "http://localhost:8080/familia/integrantes";

function mostrar(data) {
    document.getElementById("respuesta").textContent =
        typeof data === "string"
            ? data
            : JSON.stringify(data, null, 4);
}

async function listar() {

    const r = await fetch(URL + "/listar");
    mostrar(await r.json());

}

async function agregarCriminal() {

    const body = {
        id: Number(document.getElementById("cId").value),
        nombre: document.getElementById("cNombre").value
    };

    const r = await fetch(URL + "/agregarCriminal", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    mostrar(await r.json());

}

async function agregarRespetable() {

    const body = {
        id: Number(document.getElementById("rId").value),
        nombre: document.getElementById("rNombre").value
    };

    const r = await fetch(URL + "/agregarRespetable", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    mostrar(await r.json());

}

async function modificarCriminal() {

    const body = {
        id: Number(document.getElementById("mcId").value),
        nombre: document.getElementById("mcNombre").value
    };

    const r = await fetch(URL + "/modificarNombreCriminal", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    mostrar(await r.text());

}

async function modificarRespetable() {

    const body = {
        id: Number(document.getElementById("mrId").value),
        nombre: document.getElementById("mrNombre").value
    };

    const r = await fetch(URL + "/modificarNombreRespetable", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    mostrar(await r.text());

}

async function agregarTitulo() {

    const id = document.getElementById("tituloId").value;

    const body = {
        descripcion: document.getElementById("descripcion").value
    };

    const r = await fetch(URL + "/agregarTitulo/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    mostrar(await r.text());

}

async function agregarBomba() {

    const id = document.getElementById("bombaId").value;

    const r = await fetch(URL + "/agregarBomba/" + id, {
        method: "POST"
    });

    mostrar(await r.text());

}

async function agregarCuchillo() {

    const id = document.getElementById("cuchilloId").value;
    const honor = document.getElementById("honor").value;

    const r = await fetch(URL + "/agregarCuchillo/" + id + "/" + honor, {
        method: "POST"
    });

    mostrar(await r.text());

}

async function agregarAmetralladora() {

    const id = document.getElementById("ametralladoraId").value;
    const potencia = document.getElementById("potencia").value;

    const r = await fetch(URL + "/agregarAmetralladora/" + id + "/" + potencia, {
        method: "POST"
    });

    mostrar(await r.text());

}

async function eliminar() {

    const id = document.getElementById("eliminarId").value;

    const r = await fetch(URL + "/eliminarIntegrante/" + id, {
        method: "DELETE"
    });

    mostrar(await r.text());

}
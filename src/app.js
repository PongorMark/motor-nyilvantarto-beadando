 
const API_URL = "http://localhost:3000/motorok";
 
const lista = document.getElementById("motorLista");
const form = document.getElementById("motorForm");
 
async function adatokLekerdezese() {
    try {
        const response = await fetch(API_URL);
 
        if (!response.ok) {
            throw new Error("Nem sikerült lekérni az adatokat!");
        }
 
        const motorok = await response.json();
 
        listazas(motorok);
        statisztika(motorok);
 
    } catch (error) {
        hibaMegjelenitese(
            "Hiba az adatok lekérésekor! Ellenőrizd, hogy fut-e a JSON Server."
        );
    }
}
 
function hibaMegjelenitese(uzenet) {
    document.getElementById("hibaUzenet").innerHTML =
        `<div class="alert alert-danger">${uzenet}</div>`;
}
 
function listazas(motorok) {
 
    lista.innerHTML = "";
 
    motorok.forEach((motor) => {
 
        const sor = document.createElement("tr");
 
        let arClass = "";
 
        if (motor.ar < 2000000) {
            arClass = "ar-alacsony";
        } else if (motor.ar <= 4000000) {
            arClass = "ar-kozepes";
        } else {
            arClass = "ar-magas";
        }
 
        const marka = document.createElement("td");
        marka.textContent = motor.markaTipus;
 
        const ar = document.createElement("td");
        ar.className = arClass;
        ar.textContent =
            motor.ar.toLocaleString("hu-HU") + " Ft";
 
        const elado = document.createElement("td");
        elado.textContent = motor.elado ? "Igen" : "Nem";
 
        const hengerurtartalom = document.createElement("td");
        hengerurtartalom.className = "cc-ertek";
        hengerurtartalom.textContent =
            motor.hengerurtartalom.toLocaleString("hu-HU") + " cm³";
 
        const abs = document.createElement("td");
        abs.textContent = motor.abs ? "Igen" : "Nem";
 
        const muvelet = document.createElement("td");
 
        const torles = document.createElement("button");
 
        torles.className = "btn btn-danger btn-sm";
        torles.textContent = "Törlés";
 
        torles.addEventListener("click", async function () {
 
            const megerosites = confirm(
                "Biztosan törölni szeretnéd ezt a motorkerékpárt?"
            );
 
            if (!megerosites) {
                return;
            }
 
            await motorTorlese(motor.id);
        });
 
        muvelet.appendChild(torles);
 
        sor.appendChild(marka);
        sor.appendChild(ar);
        sor.appendChild(elado);
        sor.appendChild(hengerurtartalom);
        sor.appendChild(abs);
        sor.appendChild(muvelet);
 
        lista.appendChild(sor);
 
    });
 
}
 
function statisztika(motorok) {
 
    const darab = motorok.length;
 
    const osszeg = motorok.reduce(
        (sum, motor) => sum + Number(motor.ar),
        0
    );
 
    const atlag = darab > 0 ? osszeg / darab : 0;
 
    const eladoDarab = motorok.filter(
        motor => motor.elado
    ).length;
 
    const absDarab = motorok.filter(
        motor => motor.abs
    ).length;
 
    document.getElementById("motorDarab").textContent = darab;
 
    document.getElementById("osszertek").textContent =
        osszeg.toLocaleString("hu-HU") + " Ft";
 
    document.getElementById("atlagar").textContent =
        Math.round(atlag).toLocaleString("hu-HU") + " Ft";
 
    console.log("Eladó motorok száma:", eladoDarab);
    console.log("ABS-es motorok száma:", absDarab);
 
}
 
form.addEventListener("submit", async function (event) {
 
    event.preventDefault();
 
    const markaTipus =
        document.getElementById("markaTipus").value.trim();
 
    const arInput = document.getElementById("ar").value;
 
    const eladoInput =
        document.getElementById("elado").value;
 
    const hengerInput =
        document.getElementById("hengerurtartalom").value;
 
    const absInput =
        document.getElementById("abs").value;
 
    const ar = Number(arInput);
 
    const hengerurtartalom = Number(hengerInput);
 
    if (
        !markaTipus ||
        !arInput ||
        !hengerInput ||
        eladoInput === "" ||
        absInput === ""
    ) {
        hibaMegjelenitese("Minden mező kitöltése kötelező!");
        return;
    }
 
    if (
        !Number.isInteger(ar) ||
        ar < 0 ||
        !Number.isInteger(hengerurtartalom) ||
        hengerurtartalom <= 0
    ) {
        hibaMegjelenitese(
            "Az ár nem lehet negatív, a hengerűrtartalom pedig pozitív egész szám legyen!"
        );
        return;
    }
 
    const ujMotor = {
        markaTipus: markaTipus,
        ar: ar,
        elado: eladoInput === "true",
        hengerurtartalom: hengerurtartalom,
        abs: absInput === "true"
    };
 
    try {
 
        const response = await fetch(API_URL, {
 
            method: "POST",
 
            headers: {
                "Content-Type": "application/json"
            },
 
            body: JSON.stringify(ujMotor)
 
        });
 
        if (!response.ok) {
            throw new Error("A mentés nem sikerült!");
        }
 
        form.reset();
 
        document.getElementById("hibaUzenet").innerHTML = "";
 
        await adatokLekerdezese();
 
    } catch (error) {
 
        hibaMegjelenitese("Hiba történt a motor mentésekor!");
 
    }
 
});
 
async function motorTorlese(id) {
 
    try {
 
        const response = await fetch(`${API_URL}/${id}`, {
 
            method: "DELETE"
 
        });
 
        if (!response.ok) {
            throw new Error("A törlés nem sikerült!");
        }
 
        await adatokLekerdezese();
 
    } catch (error) {
 
        hibaMegjelenitese("Hiba történt a törlés során!");
 
    }
 
}
 
adatokLekerdezese();
const apiKey = "#######################################";
const btn = document.getElementById("btn");

btn.onclick = () => {
    const city = document.getElementById("city").value;
    if (city.trim() === "") return alert("Wpisz miasto!");

    getCurrentWeather(city);
    getForecast(city);
};

function getCurrentWeather(city) {
    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);

    xhr.onload = () => {
        const data = JSON.parse(xhr.responseText);
        console.log("CURRENT:", data);

        document.getElementById("current").innerHTML =
            `${data.main.temp} °C<br>
             ${data.weather[0].description}`;
    };

    xhr.send();
}

function getForecast(city) {
    const url =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            console.log("FORECAST:", data);
            const days = {};
            data.list.forEach(item => {
                const date = item.dt_txt.split(" ")[0];
                if (!days[date]) days[date] = [];
                days[date].push(item);
            });
            const allDates = Object.keys(days);
            const fiveDays = allDates.slice(0, 5);
            let html = "";
            fiveDays.forEach(date => {
                html += `<div class="day-box">
                            <div class="day-title">${date}</div>
                            <div class="time-grid">`;
                days[date].forEach(item => {
                    const time = item.dt_txt.split(" ")[1].substring(0,5);
                    html += `
                        <div class="time-cell">
                            <div class="time">${time}</div>
                            <div class="temp">${item.main.temp}°C</div>
                            <div class="desc">${item.weather[0].description}</div>
                        </div>
                    `;
                });
                html += `</div></div>`;
            });
            document.getElementById("forecast").innerHTML = html;
        });
}

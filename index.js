const searchInput = document.querySelector("#search-input");
const cityName = document.querySelector(".city-name");
const weatherState = document.querySelector(".weather-state");
const weatherIcon = document.querySelector(".weather-icon");
const temperature = document.querySelector(".temperature");
const sunrise = document.querySelector(".sunrise");
const sunset = document.querySelector(".sunset");
const humidity = document.querySelector(".humidity");
const windSpeed = document.querySelector(".wind-speed");

//2 configuration
const APP_ID = "1ea797b02992a5c387332b13d0696a63";

const API_URL = "https://api.openweathermap.org/data/2.5/weather";

//3 fetch data
function getWeather(city) {
  if (!city) return;

  // Tạo URL
  const url =
    `${API_URL}?q=${encodeURIComponent(city)}` +
    `&appid=${APP_ID}&units=metric&lang=vi`;

  // Gọi API
  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Không tìm thấy thành phố hoặc API lỗi!");
      }
      return response.json();
    })

    // Bước 2: Nhận dữ liệu đã chuyển đổi
    .then((data) => {
      console.log(data);

      // Cập nhật giao diện
      updateWeather(data);
    })

    // Bước 3: Xử lý lỗi
    .catch((error) => {
      console.error(error.message);

      alert(error.message);
    });
}

//update giao dien

function updateWeather(data) {
  cityName.textContent = data.name;

  // Weather description
  weatherState.textContent = data.weather[0].description;

  // Temperature
  temperature.textContent = `${Math.round(data.main.temp)}°C`;

  // Weather icon
  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  // Sunrise
  sunrise.textContent = new Date(data.sys.sunrise * 1000).toLocaleTimeString(
    "vi-VN",
    {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    },
  );

  // Sunset
  sunset.textContent = new Date(data.sys.sunset * 1000).toLocaleTimeString(
    "vi-VN",
    {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    },
  );

  // Humidity
  humidity.textContent = `${data.main.humidity}%`;

  // Wind speed
  windSpeed.textContent = `${data.wind.speed} m/s`;
}

//5.search city

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();

    const city = searchInput.value.trim();

    if (!city) {
      alert("Vui lòng nhập tên thành phố!");
      return;
    }

    getWeather(city);
  }
});

//6 default weather

getWeather("Ho Chi Minh");

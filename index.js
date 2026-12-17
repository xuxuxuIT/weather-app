// ==========================================
// 1. LẤY CÁC ELEMENT TỪ HTML
// ==========================================

const searchInput = document.querySelector("#search-input");
const cityName = document.querySelector(".city-name");
const weatherState = document.querySelector(".weather-state");
const weatherIcon = document.querySelector(".weather-icon");
const temperature = document.querySelector(".temperature");
const sunrise = document.querySelector(".sunrise");
const sunset = document.querySelector(".sunset");
const humidity = document.querySelector(".humidity");
const windSpeed = document.querySelector(".wind-speed");

const voiceBtn = document.querySelector("#voice-btn");
const voiceStatus = document.querySelector("#voice-status");

const API_KEY = "1ea797b02992a5c387332b13d0696a63";

const GEO_URL = "https://api.openweathermap.org/geo/1.0/direct";
const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";

function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}
//4. tim toa do thanh pho

async function getCityCoordinates(city) {
  const searchName = city.trim();

  const url =
    `${GEO_URL}?q=${encodeURIComponent(searchName)}` +
    `&limit=10&appid=${API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Không thể tìm kiếm thành phố. Hãy kiểm tra API key.");
  }

  const locations = await response.json();

  if (!locations.length) {
    throw new Error(`Không tìm thấy thành phố "${searchName}".`);
  }

  // So sánh tên người dùng nhập với tên API trả về.
  const normalizedSearch = normalizeText(searchName);

  const exactMatches = locations.filter((location) => {
    const possibleNames = [
      location.name,
      ...Object.values(location.local_names || {}),
    ];

    return possibleNames.some(
      (name) => normalizeText(name) === normalizedSearch,
    );
  });

  // Không lấy bừa kết quả đầu tiên nếu không có tên khớp chính xác.
  if (exactMatches.length === 0) {
    const suggestions = locations
      .slice(0, 5)
      .map((location) => `${location.name}, ${location.country}`)
      .join("; ");

    throw new Error(
      `Không tìm thấy kết quả khớp chính xác với "${searchName}". ` +
        `Bạn có thể thử: ${suggestions}`,
    );
  }

  // Nếu có nhiều kết quả trùng tên, chọn kết quả đầu tiên trong nhóm khớp chính xác.
  return exactMatches[0];
}

//5 lay du lieu thoi tiet

async function getWeatherByCoordinates(lat, lon) {
  const url =
    `${WEATHER_URL}?lat=${lat}&lon=${lon}` +
    `&appid=${API_KEY}&units=metric&lang=vi`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Không thể lấy dữ liệu thời tiết.");
  }

  return await response.json();
}

//6 dinh dang gio theo mui gio thanh pho

function formatTime(timestamp, timezone) {
  const date = new Date((timestamp + timezone) * 1000);

  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

//7 hien thi du lieu tren giao dien

function updateWeather(data, location) {
  const displayName = location.local_names?.vi || location.name;

  cityName.textContent = `${displayName}, ${location.country}`;

  weatherState.textContent = data.weather[0].description;

  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  weatherIcon.alt = data.weather[0].description;

  temperature.textContent = `${Math.round(data.main.temp)}°C`;

  sunrise.textContent = formatTime(data.sys.sunrise, data.timezone);

  sunset.textContent = formatTime(data.sys.sunset, data.timezone);

  humidity.textContent = `${data.main.humidity}%`;

  windSpeed.textContent = `${data.wind.speed} m/s`;
}
//8 ham tim kiem thoi tiet

async function getWeather(city) {
  city = city.trim().replace(/\s+/g, " ");

  if (!city) {
    return false;
  }

  try {
    cityName.textContent = "Đang tìm kiếm...";
    weatherState.textContent = "Đang tải dữ liệu...";

    // Bước 1: Tìm tọa độ thành phố.
    const location = await getCityCoordinates(city);

    console.log("Thành phố tìm được:", location);

    // Bước 2: Lấy thời tiết theo tọa độ.
    const weatherData = await getWeatherByCoordinates(
      location.lat,
      location.lon,
    );

    // Bước 3: Hiển thị kết quả.
    updateWeather(weatherData, location);

    return true;
  } catch (error) {
    console.error("Weather error:", error);

    cityName.textContent = "Không tìm thấy thành phố";
    weatherState.textContent = error.message;

    return false;
  }
}

//9 tim kiem bang ban phim
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    getWeather(searchInput.value);
  }
});

//10 lam sach cau noi

function extractCity(transcript) {
  let city = transcript.trim();

  const prefixes = [
    /^cho tôi biết thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^cho mình biết thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^dự báo thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^hãy xem thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^xem thời tiết(?:\s+(?:ở|tại))?\s+/i,
    /^ở\s+/i,
    /^tại\s+/i,
  ];

  for (const prefix of prefixes) {
    city = city.replace(prefix, "");
  }

  city = city.replace(/[.!?,。]+$/g, "").trim();

  return city;
}

//1 cau hinh nhan dien giong noi

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();

  recognition.lang = "vi-VN";
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 3;

  //12. khi nhan dien duoc giong noi

  recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript;

    console.log("Bạn đã nói:", transcript);

    const city = extractCity(transcript);

    console.log("Tên thành phố sau khi xử lý:", city);

    if (!city) {
      voiceStatus.textContent = "Không nhận diện được tên thành phố.";
      return;
    }

    searchInput.value = city;

    voiceStatus.textContent = `Đang tìm ${city}...`;

    const success = await getWeather(city);

    voiceStatus.textContent = success
      ? `Đã tìm thấy ${city}.`
      : "Không tìm thấy thành phố. Hãy thử nói lại.";
  };

  //13 xu li loi micro

  recognition.onerror = (event) => {
    console.error("Speech error:", event.error);

    const errors = {
      "not-allowed": "Bạn chưa cấp quyền sử dụng micro.",
      "no-speech": "Không nghe thấy giọng nói.",
      network: "Lỗi kết nối mạng khi nhận diện giọng nói.",
      "audio-capture": "Không tìm thấy micro.",
      aborted: "Đã dừng nhận diện giọng nói.",
    };

    voiceStatus.textContent =
      errors[event.error] || "Có lỗi khi nhận diện giọng nói.";
  };

  //14 ket thuc nhan dien

  recognition.onend = () => {
    voiceBtn.classList.remove("listening");
  };
} else {
  voiceStatus.textContent = "Trình duyệt không hỗ trợ nhận diện giọng nói.";
}

//15 nut micro
if (voiceBtn) {
  voiceBtn.addEventListener("click", () => {
    if (!recognition) {
      voiceStatus.textContent = "Trình duyệt không hỗ trợ nhận diện giọng nói.";
      return;
    }

    try {
      voiceStatus.textContent = "Đang nghe...";
      voiceBtn.classList.add("listening");

      recognition.start();
    } catch (error) {
      console.error(error);
      voiceStatus.textContent = "Micro đang hoạt động hoặc chưa sẵn sàng.";
      voiceBtn.classList.remove("listening");
    }
  });
}

getWeather("Hanoi");

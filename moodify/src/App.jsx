import { useState } from "react";

const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_CLIENT_SECRET;


function getMood(weather, hour, temp) {
  let valence = 0.5;
  let energy = 0.5;

  if (weather === "Rain") {
    valence -= 0.3;
    energy -= 0.2;
  }

  if (hour < 6 || hour > 21) {
    energy -= 0.2;
  }

  if (temp > 30) {
    energy += 0.1;
  }

  return { valence, energy };
}

export default function App() {
  const [songs, setSongs] = useState([]);

 async function getWeather(lat, lon) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`
  );

  const data = await res.json();

  if (!data.weather) {
    console.error("Weather API error:", data);
    alert("Weather fetch failed");
    return null;
  }

  return {
    weather: data.weather[0].main,
    temp: data.main.temp
  };
}

async function getSpotifyToken() {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(CLIENT_ID + ":" + CLIENT_SECRET),
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });

  const data = await res.json();
  console.log("Spotify Token Response:", data);

  return data.access_token;
}

async function getSongs(token, mood) {
  let query = "bollywood";

if (weather === "Rain") {
  query = "bollywood rain songs romantic";
} else if (mood.valence < 0.4) {
  query = "bollywood sad songs";
} else if (mood.valence > 0.7) {
  query = "bollywood party songs";
} else {
  query = "bollywood chill songs";
}

  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10&market=IN`;

  console.log("URL:", url);

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await res.json();
  console.log("Search Response:", data);

  return data.tracks?.items || [];
}

  const handleClick = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;

const weatherData = await getWeather(latitude, longitude);
if (!weatherData) return;
      const hour = new Date().getHours();

      const mood = getMood(weatherData.weather, hour, weatherData.temp);
      console.log("Mood:", mood);


      const token = await getSpotifyToken();
      const tracks = await getSongs(token, mood);

      setSongs(tracks);
    });
  };

  return (
    <div style={{ padding: 20, width: 300 }}>
      <h3>Weather Vibes 🎧</h3>
      <button onClick={handleClick}>Get Songs</button>

      <ul>
        {songs.map((song) => (
          <li key={song.id}>
            {song.name} - {song.artists[0].name}
          </li>
        ))}
      </ul>
    </div>
  );
}
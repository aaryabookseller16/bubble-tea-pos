import { useEffect, useState } from "react";

export default function Weather() {
  const [tempMax, setTempMax] = useState(null);
  const [tempMin, setTempMin] = useState(null);
  const [description, setDescription] = useState("");
  const teaSeries = [
    "black tea",
    "green tea",
    "oolong tea",
    "your favorite drink",
  ];

  const getWeather = async () => {
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/College Station/today?unitGroup=us&key=WR9D7J8XNUJC8R4EREPA8JPAM&contentType=json&include=days`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        console.log("response not ok");
        throw new Error("Network response was not ok " + response.statusText);
      }
      const weatherData = await response.json();
      const todayWeather = weatherData.days[0];
      setTempMax(todayWeather.tempmax);
      setTempMin(todayWeather.tempmin);
      setDescription(todayWeather.description);
    } catch (error) {
      console.error("Fetch error: ", error);
    }
  };

  useEffect(() => {
    getWeather();
  }, []);

  return (
    <div
      style={{
        background: "white",
        padding: "12px 14px",
        borderRadius: "8px",
        fontSize: "14px",
        fontWeight: "500",
        width: "auto",
        marginBottom: "10px",
        color: "#000",
      }}
      className="weather-widget"
    >
      {tempMax !== null && tempMin !== null ? (
        <div>
          <div>Today's Weather:</div>
          <br />
          <div>
            <b>High</b>: {tempMax}°F
          </div>
          <div>
            <b>Low</b>: {tempMin}°F
          </div>
          <br />
          {description && (
            <div
              style={{
                color: "white",
                backgroundColor: "rgba(0, 0, 0, 0.35)",
                padding: "6px 10px",
                borderRadius: "6px",
                display: "inline-block",
                backdropFilter: "blur(4px)",
              }}
            >
              {description}
            </div>
          )}
          <br />
          <div>
            It's a good day for a cup of{" "}
            {teaSeries[Math.floor(Math.random() * teaSeries.length)]}.
          </div>
        </div>
      ) : (
        <div>Loading weather...</div>
      )}
    </div>
  );
}

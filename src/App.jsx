import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const cities = {
  singapore: {
    name: "Singapore",
    latitude: "1.3521",
    longitude: "103.8198",
    timezone: "Asia/Singapore",
    coordinates: "1.3521°N, 103.8198°E",
    locale: "en-SG",
  },
  sofia: {
    name: "Sofia",
    latitude: "42.6975",
    longitude: "23.3241",
    timezone: "Europe/Sofia",
    coordinates: "42.6975°N, 23.3241°E",
    locale: "en-GB",
  },
  belgrade: {
    name: "Belgrade",
    latitude: "44.7866",
    longitude: "20.4489",
    timezone: "Europe/Belgrade",
    coordinates: "44.7866°N, 20.4489°E",
    locale: "en-GB",
  },
};

const weatherText = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Moderate showers",
  82: "Violent showers",
  85: "Light snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

const formatter = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

const formatDate = (dateStr, locale) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const getEndpoint = (city) => {
  const endpoint = new URL("https://api.open-meteo.com/v1/forecast");
  endpoint.search = new URLSearchParams({
    latitude: city.latitude,
    longitude: city.longitude,
    current: ["temperature_2m", "relative_humidity_2m", "weather_code"].join(","),
    daily: ["weather_code", "temperature_2m_max", "temperature_2m_min"].join(","),
    timezone: city.timezone,
  }).toString();
  return endpoint;
};

const celsiusToFahrenheit = (celsius) => (celsius * 9) / 5 + 32;

const formatTemperature = (value, unit) => {
  if (unit === "fahrenheit") {
    return `${formatter.format(celsiusToFahrenheit(value))}°F`;
  }
  return `${formatter.format(value)}°C`;
};

const InfoPill = ({ label, value }) => (
  <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
    <span className="font-semibold text-foreground">{label}</span>
    <span>{value}</span>
  </div>
);

function App() {
  const [cityKey, setCityKey] = useState("singapore");
  const [unit, setUnit] = useState("celsius");
  const [weather, setWeather] = useState(null);
  const [updatedAt, setUpdatedAt] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const city = useMemo(() => cities[cityKey], [cityKey]);

  const fetchWeather = async () => {
    setError("");
    setStatus("Fetching latest forecast…");
    setLoading(true);
    try {
      const res = await fetch(getEndpoint(city));
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      setWeather(data);
      setUpdatedAt(
        new Date().toLocaleTimeString(city.locale, {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      setStatus("");
    } catch (err) {
      console.error(err);
      setError("Could not load weather right now. Please try again shortly.");
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityKey]);

  const handleUnitChange = (nextUnit) => {
    setUnit(nextUnit);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-10">
        <Tabs value={cityKey} onValueChange={setCityKey} className="w-full">
          <TabsList className="w-full justify-start">
            {Object.entries(cities).map(([key, c]) => (
              <TabsTrigger key={key} value={key} className="flex-1">
                {c.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold">
                {city.name} Weather
              </CardTitle>
              <div className="text-sm text-muted-foreground">
                {updatedAt ? `Updated ${updatedAt}` : "Loading latest data…"}
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <Badge variant="outline">{city.coordinates}</Badge>
              <InfoPill
                label="Unit"
                value={unit === "celsius" ? "Celsius (°C)" : "Fahrenheit (°F)"}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" size="sm" onClick={fetchWeather} disabled={loading}>
                {loading ? "Refreshing…" : "Refresh"}
              </Button>
              <div className="inline-flex overflow-hidden rounded-md border">
                <Button
                  variant={unit === "celsius" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleUnitChange("celsius")}
                  className="rounded-none"
                >
                  °C
                </Button>
                <Button
                  variant={unit === "fahrenheit" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleUnitChange("fahrenheit")}
                  className="rounded-none"
                >
                  °F
                </Button>
              </div>
              {status && (
                <div className="text-sm text-muted-foreground" role="status">
                  {status}
                </div>
              )}
            </div>

            {error && <div className="text-sm text-destructive">{error}</div>}

            {!weather && !error ? (
              <div className="text-sm text-muted-foreground">Loading forecast…</div>
            ) : null}

            {weather && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Now</div>
                    <div className="mt-2 text-3xl font-bold">
                      {formatTemperature(weather.current.temperature_2m, unit)}
                    </div>
                    <div className="text-sm">
                      {weatherText[weather.current.weather_code] || "—"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Humidity: {weather.current.relative_humidity_2m}%
                    </div>
                  </CardContent>
                </Card>

                {weather.daily.time.map((day, idx) => {
                  const max = weather.daily.temperature_2m_max[idx];
                  const min = weather.daily.temperature_2m_min[idx];
                  const code = weather.daily.weather_code[idx];
                  return (
                    <Card key={day} className="shadow-sm">
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">
                          {idx === 0 ? "Today" : formatDate(day, city.locale)}
                        </div>
                        <div className="mt-2 text-xl font-semibold">
                          {formatTemperature(min, unit)} / {formatTemperature(max, unit)}
                        </div>
                        <div className="text-sm">
                          {weatherText[code] || "—"}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;

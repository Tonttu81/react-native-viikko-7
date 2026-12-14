import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import type { WeatherResponse } from './types/weatherTypes';
import * as Location from 'expo-location';
import Ionicons from '@expo/vector-icons/Ionicons';

const apiKey: string = process.env.EXPO_PUBLIC_API_KEY;
const apiUrl: string = process.env.EXPO_PUBLIC_API_URL;

export default function App() {
  const [weather, setWeather] = useState<WeatherResponse>();
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function getCurrentWeather(): Promise<void> {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMessage('Permission to access location was denied');
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({});

        const res = await fetch(`${apiUrl}/data/2.5/weather?lat=${location.coords.latitude}&lon=${location.coords.longitude}&appid=${apiKey}`)
        if (!res.ok) {
          setErrorMessage('Failed to get weather for current location');
          console.error(`Error while fetching weather: ${res.status} ${res.statusText}`);
          return;
        }
        setWeather(await res.json());        
        setErrorMessage('');
      } catch (error) {
        console.error(error)
        setErrorMessage('Failed to get location, make sure that location services are enabled');
      }
      setLoading(false);
    }

    getCurrentWeather();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading...</Text>
      </View>
    )
  } 

  return (
    <View style={styles.container}>
      {errorMessage === '' ? (
        <>
          <Text style={styles.location}>Weather in {weather?.name}</Text>
          <Image
            style={styles.weatherIcon}
            source={{
              uri: `https://openweathermap.org/img/wn/${weather?.weather[0].icon}@2x.png`
            }}
          />
          <Text style={styles.description}>
            {weather?.weather[0].main}
          </Text>
          <Text style={styles.temperature}>
            {weather?.main.temp ? `${Math.round(weather?.main.temp - 273.15)}°C` : 'Temperature unavailable'}
          </Text>
          <Text>
            {weather?.main.feels_like ? `Feels like: ${Math.round(weather?.main.feels_like - 273.15)}°C` : ''}
          </Text>
          <Text>
            {weather?.wind.speed ? `Wind speed: ${weather?.wind.speed} m/s` : 'Wind speed unavailable'}
          </Text>
        </>
      ) : (
        <Text>{errorMessage}</Text>
      )}
      
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  location: {
    fontSize: 22,
    fontWeight: '500',
  },
  weatherIcon: {
    width: 120,
    height: 120,
  },
  description: {
    fontSize: 17,
  },
  temperature: {
    fontSize: 30,
  },
  loading: {
    fontSize: 22,
  },
  error: {

  }
});

const apiKey = 'a34e42c37f0168865760a4c1b9022d20';

const elements = {
  city: document.getElementById('city'),
  lookup: document.getElementById('lookup'),
  status: document.getElementById('status'),
  card: document.getElementById('card'),
  cityName: document.getElementById('cityName'),
  temp: document.getElementById('temp'),
  condition: document.getElementById('condition'),
  hi: document.getElementById('hi'),
  lo: document.getElementById('lo'),
  conditionIcon: document.getElementById('conditionIcon'),
  todayForecast: document.getElementById('todayForecast'),
  monthForecast: document.getElementById('monthForecast'),
  todayNext: document.getElementById('todayNext'),
  monthNext: document.getElementById('monthNext')
};

const pagerState = {
  today: { index: 0, total: 0 },
  month: { index: 0, total: 0 }
};

function pickTheme(weatherMain, description, windSpeed) {
  const main = (weatherMain || '').toLowerCase();
  const desc = (description || '').toLowerCase();

  if (main.includes('snow')) return { bg: 'Images/snow.jpg', icon: 'Images/snow icon.png' };
  if (main.includes('thunderstorm')) return { bg: 'Images/rain showers.jpg', icon: 'Images/rain showers icon.png' };
  if (main.includes('drizzle')) return { bg: 'Images/light rain.jpg', icon: 'Images/light rain icon.png' };
  if (main.includes('rain')) return { bg: 'Images/rain showers.jpg', icon: 'Images/rain showers icon.png' };
  if (main.includes('mist') || main.includes('fog') || main.includes('haze') || main.includes('smoke')) {
    return { bg: 'Images/foggy.jpg', icon: 'Images/foggy icon.png' };
  }
  if (main.includes('tornado') || main.includes('squall') || (typeof windSpeed === 'number' && windSpeed >= 12)) {
    return { bg: 'Images/windy.jpg', icon: 'Images/wind icon.png' };
  }
  if (main.includes('clouds')) {
    if (desc.includes('few') || desc.includes('scattered') || desc.includes('broken')) {
      return { bg: 'Images/partly cloudy.jpg', icon: 'Images/cloudy icon.png' };
    }
    return { bg: 'Images/cloudy.jpg', icon: 'Images/cloudy icon.png' };
  }
  if (main.includes('clear')) return { bg: 'Images/sunny.jpg', icon: 'Images/sunny icon.png' };

  return { bg: 'Images/partly cloudy.jpg', icon: 'Images/cloudy icon.png' };
}

function applyTheme(theme) {
  if (!theme) return;
  document.documentElement.style.setProperty('--bg-image', `url("${theme.bg}")`);
  if (elements.conditionIcon && theme.icon) elements.conditionIcon.src = theme.icon;
}

function clampPages(items, pageSize = 5) {
  const pages = [];
  for (let i = 0; i < items.length; i += pageSize) pages.push(items.slice(i, i + pageSize));
  return pages;
}

function renderForecastPages(container, items, type) {
  if (!container) return;
  const pages = clampPages(items, 5);

  pagerState[type] = pagerState[type] || { index: 0, total: 0 };
  pagerState[type].index = 0;
  pagerState[type].total = pages.length;

  container.innerHTML = pages
    .map((page, pageIndex) => {
      const pageHtml = page
        .map((it) => {
          const icon = it.icon || 'Images/cloudy icon.png';
          const title = it.title || '';
          const value = it.value || '';
          return `
            <div class="forecastItem">
              <div class="t">${title}</div>
              <img src="${icon}" alt="" />
              <div class="v">${value}</div>
            </div>
          `;
        })
        .join('');
      const hidden = pageIndex === 0 ? '' : ' style="display:none"';
      return `<div class="forecastPage" data-type="${type}" data-page="${pageIndex}"${hidden}>${pageHtml}</div>`;
    })
    .join('');

  updatePager(type);
}

function updatePager(type) {
  const state = pagerState[type];
  const container = type === 'today' ? elements.todayForecast : elements.monthForecast;
  const btn = type === 'today' ? elements.todayNext : elements.monthNext;
  if (!state || !container) return;

  const pages = container.querySelectorAll('.forecastPage');
  pages.forEach((el, idx) => {
    el.style.display = idx === state.index ? '' : 'none';
  });

  if (btn) {
    const enabled = state.total > 1;
    btn.disabled = !enabled;
    btn.style.opacity = enabled ? '1' : '0.55';
  }
}

function nextPage(type) {
  const state = pagerState[type];
  if (!state || state.total <= 1) return;
  state.index = (state.index + 1) % state.total;
  updatePager(type);
}

async function fetchWeather(city) {
  if (!city || city.trim() === '') {
    displayError('Please enter a city name.');
    return;
  }

  const trimmed = city.trim();
  elements.status.textContent = 'Loading...';
  elements.card.style.display = 'none';

  try {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(trimmed)}&appid=${apiKey}&units=metric`;
    const response = await fetch(apiUrl);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('City not found.');
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    renderWeather(data);
    await fetchForecast(trimmed, data?.coord?.lat, data?.coord?.lon);
  } catch (err) {
    displayError(err.message || 'Could not get weather.');
  }
}

function renderWeather(data) {
  elements.status.textContent = '';
  elements.card.style.display = 'block';

  const weather = data.weather && data.weather[0];
  const main = data.main || {};

  const theme = pickTheme(weather?.main, weather?.description, data?.wind?.speed);
  applyTheme(theme);

  const roundedTemp = Number.isFinite(main.temp) ? Math.round(main.temp) : null;
  const roundedHi = Number.isFinite(main.temp_max) ? Math.round(main.temp_max) : null;
  const roundedLo = Number.isFinite(main.temp_min) ? Math.round(main.temp_min) : null;

  elements.cityName.textContent = `${data.name}${data.sys?.country ? `, ${data.sys.country}` : ''}`;
  elements.temp.textContent = roundedTemp === null ? '--°' : `${roundedTemp}°`;
  elements.condition.textContent = weather?.description || '—';
  elements.hi.textContent = `H:${roundedHi === null ? '--' : roundedHi}`;
  elements.lo.textContent = `L:${roundedLo === null ? '--' : roundedLo}`;
}

function displayError(message) {
  elements.status.innerHTML = `<div class="error">${message}</div>`;
  elements.card.style.display = 'none';
}

async function fetchForecast(city, lat, lon) {
  // Today changes: OpenWeather 5-day / 3-hour forecast
  try {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();

    const list = Array.isArray(data.list) ? data.list : [];
    const next = list.slice(0, 10); // first ~30 hours (keeps panel feeling “today-ish”)
    const todayItems = next.map((p) => {
      const w = p.weather?.[0];
      const theme = pickTheme(w?.main, w?.description, p?.wind?.speed);
      const dt = typeof p.dt === 'number' ? new Date(p.dt * 1000) : null;
      const hh = dt ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
      const temp = Number.isFinite(p?.main?.temp) ? `${Math.round(p.main.temp)}°` : '--°';
      return { title: hh || '—', icon: theme.icon, value: temp };
    });
    renderForecastPages(elements.todayForecast, todayItems, 'today');

    // “Month”: OpenWeather free endpoints don’t provide a true month forecast.
    // We approximate by building daily cards from available 5-day data and repeating to fill 30 days.
    const byDay = new Map();
    for (const p of list) {
      const dt = typeof p.dt === 'number' ? new Date(p.dt * 1000) : null;
      if (!dt) continue;
      const key = dt.toISOString().slice(0, 10);
      const temps = byDay.get(key) || [];
      temps.push(p);
      byDay.set(key, temps);
    }

    const daily = [...byDay.entries()]
      .slice(0, 5)
      .map(([key, points]) => {
        const temps = points.map((x) => x?.main?.temp).filter((t) => Number.isFinite(t));
        const avg = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
        const w = points[Math.floor(points.length / 2)]?.weather?.[0];
        const theme = pickTheme(w?.main, w?.description, points[Math.floor(points.length / 2)]?.wind?.speed);
        const d = new Date(key);
        const label = d.toLocaleDateString([], { weekday: 'short' });
        return { title: label, icon: theme.icon, value: avg === null ? '--°' : `${Math.round(avg)}°` };
      });

    const month = [];
    for (let i = 0; i < 30; i++) {
      const base = daily[i % Math.max(daily.length, 1)] || { title: '—', icon: 'Images/cloudy icon.png', value: '--°' };
      const d = new Date();
      d.setDate(d.getDate() + i);
      const title = d.toLocaleDateString([], { day: '2-digit', month: 'short' });
      month.push({ ...base, title });
    }
    renderForecastPages(elements.monthForecast, month, 'month');
  } catch {
    // ignore forecast failures; current weather still works
  }
}

elements.lookup.addEventListener('click', () => {
  fetchWeather(elements.city.value);
});

elements.city.addEventListener('keypress', (evt) => {
  if (evt.key === 'Enter') {
    fetchWeather(elements.city.value);
  }
});

elements.todayNext?.addEventListener('click', () => nextPage('today'));
elements.monthNext?.addEventListener('click', () => nextPage('month'));

// Optional default city for demo
elements.city.value = 'New York';
fetchWeather(elements.city.value);

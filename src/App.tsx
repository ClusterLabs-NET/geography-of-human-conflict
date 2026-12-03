/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Map, { Source, Layer, Popup, MapLayerMouseEvent, MapRef } from 'react-map-gl';
import { getContinent } from './utils/geography';
import { initGA, pageview, trackEvent } from './utils/analytics';

// Data
import { Battle } from './data/battles';

// Components
import { SplashScreen } from './components/SplashScreen';
import { Timeline } from './components/Timeline';
import { MapControls } from './components/MapControls';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BattlesHeatmapLayer } from './components/BattlesHeatmapLayer';
import { BottomNav } from './components/BottomNav';
import { SearchBar } from './components/SearchBar';

// Lazy-loaded components
const AnalyticsDashboard = lazy(() => import('./components/AnalyticsDashboard').then(m => ({ default: m.AnalyticsDashboard })));
const BattleCard = lazy(() => import('./components/BattleCard').then(m => ({ default: m.BattleCard })));
const InfoModal = lazy(() => import('./components/InfoModal').then(m => ({ default: m.InfoModal })));
const OnboardingGuide = lazy(() => import('./components/OnboardingGuide').then(m => ({ default: m.OnboardingGuide })));
const FilterPanel = lazy(() => import('./components/FilterPanel').then(m => ({ default: m.FilterPanel })));

/**
 * Generates a deterministic fallback ID for a battle record when no unique ID is provided.
 * Uses a combination of name, year, and coordinates to ensure stability across reloads.
 */
function generateFallbackId(row: any, year: number): string {
  const name = String(row.battleLabel || 'unknown-battle')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  
  const lat = (parseFloat(row.lat) || 0).toFixed(4);
  const lng = (parseFloat(row.lon) || 0).toFixed(4);
  
  return `battle-${name}-${year}-${lat}-${lng}`;
}

// --- App ---

export default function App() {
  const mapRef = useRef<MapRef>(null);
  const [battlesList, setBattlesList] = useState<Battle[]>([]);
  const [showSplash, setShowSplash] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'analytics'>('map');
  const [yearRange, setYearRange] = useState<[number, number]>([-3000, 2026]);
  const [isRangeMode, setIsRangeMode] = useState(false);
  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);
  const [viewMode, setViewMode] = useState<'dots' | 'heat'>('dots');
  const [activeEra, setActiveEra] = useState('all');
  const [activeContinent, setActiveContinent] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    longitude: number;
    latitude: number;
    feature: any;
  } | null>(null);

  const eraRanges: Record<string, [number, number]> = {
    all: [-Infinity, Infinity],
    ancient: [-Infinity, 500],
    medieval: [500, 1500],
    'early-modern': [1500, 1800],
    modern: [1800, 1945],
    contemporary: [1945, Infinity]
  };

  const minYear = activeEra === 'all' || activeEra === 'ancient' 
    ? (battlesList.length > 0 ? battlesList.reduce((min, b) => b.year < min ? b.year : min, battlesList[0].year) : -3000) 
    : eraRanges[activeEra][0];
    
  const maxYear = activeEra === 'all' || activeEra === 'contemporary' 
    ? 2026 
    : eraRanges[activeEra][1];

  // Initialize GA4 on mount
  useEffect(() => {
    initGA();
  }, []);

  // Track SPA pageviews based on primary view state
  useEffect(() => {
    if (showSplash) {
      pageview('/splash', 'Splash Screen');
    } else {
      const title = activeTab === 'map' ? 'Map View' : 'Analytics Dashboard';
      pageview(`/${activeTab}`, title);
    }
  }, [showSplash, activeTab]);

  // Track battle selection
  useEffect(() => {
    if (selectedBattle) {
      trackEvent('battle_opened', {
        battle_id: selectedBattle.id,
        battle_label: selectedBattle.name,
        event_type: 'select',
        year: selectedBattle.year
      });
    }
  }, [selectedBattle]);

  useEffect(() => {
    const loadBattles = async () => {
      try {
        const response = await fetch('/Battles.csv');
        
        if (!response.ok) {
          const errorText = await response.text().catch(() => 'No response text');
          console.error(`[Data Load Error] Failed to load battles dataset. Status: ${response.status} ${response.statusText}`, errorText);
          throw new Error(`Could not load Battles.csv (HTTP ${response.status})`);
        }

        const csvText = await response.text();
        
        const { default: Papa } = await import('papaparse');
        
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const battlesData = results.data.map((row: any) => {
              const timestampStr = row.pointInTime || '';
              
              let year = 0;
              let dateLabel = 'Unknown Date';
              
              if (timestampStr) {
                const yearMatch = timestampStr.match(/^(-?\d+)-/);
                if (yearMatch) {
                  year = parseInt(yearMatch[1], 10);
                }
                
                const timestamp = new Date(timestampStr);
                if (!isNaN(timestamp.getTime())) {
                  dateLabel = timestamp.toLocaleDateString(undefined, { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  });
                } else if (year !== 0) {
                  dateLabel = year > 0 ? `Year ${year}` : `${Math.abs(year)} BC`;
                }
              }
              
              return {
                id: row.IDNO || row.battle || generateFallbackId(row, year),
                name: row.battleLabel || 'Unknown Battle',
                war: row.partOfLabel || 'Unknown War',
                partOfLabel: row.partOfLabel || '',
                year: year,
                date: dateLabel,
                location: {
                  lat: parseFloat(row.lat) || 0,
                  lng: parseFloat(row.lon) || 0,
                  country: 'Unknown'
                },
                description: row.Details || row.wikipediaArticle || '',
                wikipediaUrl: row.wikipediaArticle || ''
              } as Battle;
            });
            
            // Sort by year
            battlesData.sort((a, b) => a.year - b.year);
            setBattlesList(battlesData);
          },
          error: (error: any) => {
            console.error('Error parsing CSV:', error);
          }
        });
      } catch (error) {
        console.error('Error loading CSV:', error);
      }
    };

    loadBattles();
  }, []);

  useEffect(() => {
    setYearRange([minYear, maxYear]);
  }, [activeEra, minYear, maxYear]);

  const filteredBattles = useMemo(() => {
    return battlesList.filter(b => {
      const inYear = isRangeMode 
        ? (b.year >= yearRange[0] && b.year <= yearRange[1])
        : (b.year <= yearRange[1]);
      const range = eraRanges[activeEra];
      const inEra = b.year >= range[0] && b.year < range[1];
      const continent = getContinent(b.location.lat, b.location.lng);
      const inContinent = activeContinent === 'all' || continent === activeContinent;
      return inYear && inEra && inContinent;
    });
  }, [battlesList, yearRange, isRangeMode, activeEra, activeContinent]);

  const geojson = useMemo(() => {
    return {
      type: 'FeatureCollection' as const,
      features: filteredBattles.map(b => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [b.location.lng, b.location.lat]
        },
        properties: {
          id: b.id,
          name: b.name,
          war: b.war,
          year: b.year
        }
      }))
    };
  }, [filteredBattles]);

  const circleLayerStyle = useMemo(() => ({
    id: 'battles-point',
    type: 'circle' as const,
    layout: {
      visibility: (viewMode === 'dots' ? 'visible' : 'none') as 'visible' | 'none'
    },
    paint: {
      // --- POINT SIZE AND OPACITY CONTROLS ---
      // You can manually adjust the size and opacity of the battle points here.
      'circle-radius': [
        'case',
        ['==', ['get', 'id'], selectedBattle?.id || ''],
        4, // Size when selected (change this number)
        2  // Default size (change this number)
      ] as any,
      'circle-color': [
        'case',
        ['==', ['get', 'id'], selectedBattle?.id || ''],
        '#FFD700', // Gold for selected
        '#1A1A1A'  // Default
      ] as any,
      'circle-stroke-width': [
        'case',
        ['==', ['get', 'id'], selectedBattle?.id || ''],
        1,
        0.5
      ] as any,
      'circle-stroke-color': '#ffffff',
      // Adjust this value (0.0 to 1.0) to make points more or less opaque
      'circle-opacity': 0.65
    }
  }), [viewMode, selectedBattle]);

  const onHover = useCallback((event: MapLayerMouseEvent) => {
    const {
      features,
      lngLat: { lng, lat }
    } = event;
    const hoveredFeature = features && features[0];

    if (hoveredFeature && viewMode === 'dots') {
      setHoverInfo({
        longitude: lng,
        latitude: lat,
        feature: hoveredFeature
      });
    } else {
      setHoverInfo(null);
    }
  }, [viewMode]);

  const onClick = useCallback((event: MapLayerMouseEvent) => {
    if (viewMode !== 'dots') {
      setSelectedBattle(null);
      return;
    }

    const map = mapRef.current?.getMap();
    if (!map) return;

    // Create a 20px bounding box around the click point for easier tapping on mobile
    const bbox: [mapboxgl.PointLike, mapboxgl.PointLike] = [
      [event.point.x - 20, event.point.y - 20],
      [event.point.x + 20, event.point.y + 20]
    ];

    const features = map.queryRenderedFeatures(bbox, {
      layers: ['battles-point']
    });

    if (features && features.length > 0) {
      // Get the first feature found in the bounding box
      const clickedFeature = features[0];
      const battleId = clickedFeature.properties?.id;
      const battle = battlesList.find(b => b.id === battleId);
      if (battle) {
        setSelectedBattle(battle);
        trackEvent('map_marker_clicked', {
          battle_id: battle.id,
          battle_label: battle.name
        });
      }
    } else {
      setSelectedBattle(null);
    }
  }, [viewMode, battlesList]);

  const onMapLoad = useCallback((event: any) => {
    const map = event.target;
    const layers = map.getStyle().layers;
    for (const layer of layers) {
      if (
        layer.type === 'symbol' || 
        layer.id.includes('border') || 
        layer.id.includes('boundary') || 
        layer.id.includes('label') || 
        layer.id.includes('place') || 
        layer.id.includes('poi') ||
        layer.id.includes('admin') ||
        layer.id.includes('country') ||
        layer.id.includes('road') ||
        layer.id.includes('street') ||
        layer.id.includes('path') ||
        layer.id.includes('trail') ||
        layer.id.includes('bridge') ||
        layer.id.includes('tunnel') ||
        layer.id.includes('transit')
      ) {
        map.removeLayer(layer.id);
      }
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-white overflow-hidden">
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onEnter={() => {
            setShowSplash(false);
            trackEvent('onboarding_action', { action: 'splash_completed' });
            setShowGuide(true);
            trackEvent('onboarding_action', { action: 'onboarding_started' });
          }} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGuide && (
          <Suspense fallback={null}>
            <OnboardingGuide 
              onComplete={() => {
                setShowGuide(false);
                trackEvent('onboarding_action', { action: 'onboarding_completed' });
              }} 
              onSkip={() => {
                setShowGuide(false);
                trackEvent('onboarding_action', { action: 'onboarding_skipped' });
              }}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <Header 
        activeTab={activeTab} 
        onTabChange={(tab) => {
          if (tab === 'analytics' && activeTab !== 'analytics') {
            trackEvent('analytics_view_opened', {
              source_view: activeTab,
              active_filter_count: (activeEra !== 'all' ? 1 : 0) + (activeContinent !== 'all' ? 1 : 0)
            });
          }
          setActiveTab(tab);
        }} 
        onInfoClick={() => setShowInfo(true)} 
      />

      <main className="w-full h-full pt-[45px] md:pt-16 overflow-y-auto custom-scrollbar">
        {activeTab === 'map' ? (
          <div id="map-container" className="relative w-full h-full overflow-hidden">
            <Map
              ref={mapRef}
              id="main-map"
              initialViewState={{
                longitude: 0,
                latitude: 20,
                zoom: 1.5
              }}
              style={{ width: '100%', height: '100%' }}
              mapStyle="mapbox://styles/mapbox/outdoors-v12"
              mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
              projection={{ name: 'globe' }}
              onLoad={onMapLoad}
              fog={{
                range: [0.8, 8],
                color: '#ffffff',
                'horizon-blend': 0.5,
                'high-color': '#245bde',
                'space-color': '#000000',
                'star-intensity': 0.15
              }}
              interactiveLayerIds={viewMode === 'dots' ? ['battles-point'] : undefined}
              onMouseMove={onHover}
              onClick={onClick}
              cursor={hoverInfo ? 'pointer' : 'grab'}
            >
              <SearchBar 
                battles={battlesList} 
                onSelectBattle={(battle) => {
                  setActiveTab('map');
                  setSelectedBattle(battle);
                  if (mapRef.current) {
                    mapRef.current.flyTo({
                      center: [battle.location.lng, battle.location.lat],
                      zoom: 6,
                      duration: 2000,
                      essential: true
                    });
                  }
                }} 
              />
              <Source id="battles" type="geojson" data={geojson}>
                <BattlesHeatmapLayer viewMode={viewMode} />
                <Layer {...circleLayerStyle} />
              </Source>

              {hoverInfo && viewMode === 'dots' && (
                <Popup
                  longitude={hoverInfo.longitude}
                  latitude={hoverInfo.latitude}
                  closeButton={false}
                  closeOnClick={false}
                  anchor="bottom"
                  offset={10}
                  className="custom-popup"
                  maxWidth="300px"
                >
                  <div className="p-1 min-w-[120px]">
                    <p className="font-bold text-xs text-zinc-900">{hoverInfo.feature.properties.name}</p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5">{hoverInfo.feature.properties.war}</p>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-black/5">
                      <span className="text-[10px] font-mono font-bold text-zinc-600">
                        {hoverInfo.feature.properties.year > 0 ? hoverInfo.feature.properties.year : `${Math.abs(hoverInfo.feature.properties.year)} BC`}
                      </span>
                    </div>
                  </div>
                </Popup>
              )}
            </Map>

            <Timeline 
              yearRange={yearRange} 
              onRangeChange={setYearRange}
              isRangeMode={isRangeMode}
              setIsRangeMode={setIsRangeMode}
              minYear={minYear}
              maxYear={maxYear}
              activeEra={activeEra}
              setActiveEra={(era) => {
                setActiveEra(era);
                trackEvent('filter_changed', {
                  filter_name: 'era',
                  filter_value: era,
                  active_filter_count: (era !== 'all' ? 1 : 0) + (activeContinent !== 'all' ? 1 : 0)
                });
              }}
            />

            <MapControls 
              viewMode={viewMode}
              setViewMode={setViewMode}
              totalBattles={filteredBattles.length}
            />

            <Suspense fallback={null}>
              <FilterPanel 
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                activeContinent={activeContinent}
                setActiveContinent={(continent) => {
                  setActiveContinent(continent);
                  trackEvent('filter_changed', {
                    filter_name: 'continent',
                    filter_value: continent,
                    active_filter_count: (activeEra !== 'all' ? 1 : 0) + (continent !== 'all' ? 1 : 0)
                  });
                }}
              />
            </Suspense>

            <AnimatePresence>
              {selectedBattle && (
                <Suspense fallback={null}>
                  <BattleCard 
                    battle={selectedBattle} 
                    onClose={() => setSelectedBattle(null)} 
                  />
                </Suspense>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Suspense fallback={<div className="w-full h-full flex items-center justify-center">Loading Analytics...</div>}>
            <AnalyticsDashboard 
              battles={battlesList}
              activeEra={activeEra}
              setActiveEra={(era) => {
                setActiveEra(era);
                trackEvent('filter_changed', {
                  filter_name: 'era',
                  filter_value: era,
                  active_filter_count: (era !== 'all' ? 1 : 0) + (activeContinent !== 'all' ? 1 : 0)
                });
              }}
              activeContinent={activeContinent}
              setActiveContinent={(continent) => {
                setActiveContinent(continent);
                trackEvent('filter_changed', {
                  filter_name: 'continent',
                  filter_value: continent,
                  active_filter_count: (activeEra !== 'all' ? 1 : 0) + (continent !== 'all' ? 1 : 0)
                });
              }}
              yearRange={yearRange}
              setYearRange={setYearRange}
              isRangeMode={isRangeMode}
              setIsRangeMode={setIsRangeMode}
              minYear={minYear}
              maxYear={maxYear}
            />
          </Suspense>
        )}
      </main>

      {!showSplash && <Footer />}

      {!showSplash && (
        <BottomNav 
          activeTab={activeTab} 
          onTabChange={(tab) => {
            if (tab === 'analytics' && activeTab !== 'analytics') {
              trackEvent('analytics_view_opened', {
                source_view: activeTab,
                active_filter_count: (activeEra !== 'all' ? 1 : 0) + (activeContinent !== 'all' ? 1 : 0)
              });
            }
            setActiveTab(tab);
          }} 
          onInfoClick={() => setShowInfo(true)} 
        />
      )}

      <AnimatePresence>
        {showInfo && (
          <Suspense fallback={null}>
            <InfoModal onClose={() => setShowInfo(false)} />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}

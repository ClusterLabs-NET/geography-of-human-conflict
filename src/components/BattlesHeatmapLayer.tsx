import React from 'react';
import { Layer, HeatmapLayer } from 'react-map-gl';

// ==========================================
// HEATMAP CONFIGURATION SETTINGS
// Edit these values to customize the heatmap
// ==========================================
const HEATMAP_CONFIG = {
  // Overall opacity of the heatmap layer (0.0 to 1.0)
  opacity: 0.4,

  // Weight of each individual point. Can be a constant or data-driven.
  weight: 1,

  // Intensity multiplier based on zoom level. 
  // Format: [zoom_level, intensity_value]
  // Lower intensity at lower zoom levels prevents the map from blowing out.
  intensity: {
    zoomedOut: { zoom: 0, value: 0.1 },
    zoomedIn: { zoom: 9, value: 0.5 }
  },

  // Radius of each point in pixels, based on zoom level.
  // Format: [zoom_level, radius_in_pixels]
  radius: {
    zoomedOut: { zoom: 0, pixels: 10 },
    zoomedIn: { zoom: 9, pixels: 35 }
  },

  // Color scale based on point density (0.0 to 1.0).
  // 0 is the lowest density (usually transparent), 1 is the highest.
  colors: [
    { density: 0.1, color: 'rgba(0, 0, 255, 0)' },   // Transparent blue
    { density: 0.2, color: 'rgb(0, 0, 255)' },     // Blue
    { density: 0.3, color: 'rgb(0, 255, 255)' },   // Cyan
    { density: 0.4, color: 'rgb(0, 255, 0)' },     // Green
    { density: 0.5, color: 'rgb(255, 255, 0)' },   // Yellow
    { density: 0.6, color: 'rgb(255, 128, 0)' },  // Orange
    { density: 0.7, color: 'rgb(255, 0, 0)' }        // Red
  ]
};
// ==========================================

interface BattlesHeatmapLayerProps {
  viewMode: 'dots' | 'heat';
}

export const BattlesHeatmapLayer: React.FC<BattlesHeatmapLayerProps> = ({ viewMode }) => {
  const heatmapLayerStyle: HeatmapLayer = {
    id: 'battles-heat',
    type: 'heatmap',
    source: 'battles',
    layout: {
      visibility: viewMode === 'heat' ? 'visible' : 'none'
    },
    paint: {
      'heatmap-weight': HEATMAP_CONFIG.weight,
      'heatmap-intensity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        HEATMAP_CONFIG.intensity.zoomedOut.zoom, HEATMAP_CONFIG.intensity.zoomedOut.value,
        HEATMAP_CONFIG.intensity.zoomedIn.zoom, HEATMAP_CONFIG.intensity.zoomedIn.value
      ],
      'heatmap-color': [
        'interpolate',
        ['linear'],
        ['heatmap-density'],
        ...HEATMAP_CONFIG.colors.flatMap(c => [c.density, c.color])
      ],
      'heatmap-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        HEATMAP_CONFIG.radius.zoomedOut.zoom, HEATMAP_CONFIG.radius.zoomedOut.pixels,
        HEATMAP_CONFIG.radius.zoomedIn.zoom, HEATMAP_CONFIG.radius.zoomedIn.pixels
      ],
      'heatmap-opacity': HEATMAP_CONFIG.opacity
    }
  };

  return <Layer {...heatmapLayerStyle} />;
};

import { feature } from 'topojson-client';
import { geoPath, geoMercator } from 'd3-geo';
import { trimToMainland } from './mainland';

// We import the huge JSON directly so it bundles offline
import worldAtlas from '../assets/map/countries-50m.json';
import shapeOverrides from '../assets/map/shape-overrides.json';

// Capitals of the five starter countries, projected with the same camera as the map.
const starterCapitals: Record<string, [number,number]> = {
    '616':[21.0122,52.2297], '392':[139.6917,35.6895], '724':[-3.7038,40.4168],
    '792':[32.8597,39.9334], '818':[31.2357,30.0444],
};

let cachedFeatures: any[] | null = null;
let cachedBounds: Record<string, any> | null = null;

export function getMapFeatures() {
    if (cachedFeatures) return cachedFeatures;

    const topo = worldAtlas as any;
    const geojson = feature(topo, topo.objects.countries) as any;

    // Territories with no 50m feature at all (Tokelau, Bouvet...) come from the detailed outlines.
    const atlasIds = new Set(geojson.features.map((f: any) => String(f.id)));
    const extra = Object.entries(shapeOverrides as Record<string, any>)
        .filter(([id, f]) => !atlasIds.has(id) && f.properties?.name)
        .map(([id, f]) => ({ ...f, id }));
    const filteredFeatures = [...geojson.features, ...extra].filter((f: any) => f.properties.name !== 'Antarctica');
    const filteredGeojson = { type: 'FeatureCollection', features: filteredFeatures };

    // Use fitSize directly on the filtered feature collection, ensuring
    // that the map perfectly touches the 800x600 edges natively, so
    // scale=1.0 covers the exact bounding limits constraints natively.
    const projection = geoMercator()
        .fitSize([800, 600], filteredGeojson as any);

    const pathGenerator = geoPath().projection(projection);

    cachedFeatures = filteredFeatures.map((f: any) => {
        const svgPath = pathGenerator(f);
        // Mainland-only outline: focus/zoom frames this, not the far-flung overseas parts.
        const mainland = trimToMainland(String(f.id), f);
        return {
            name: f.properties.name,
            d: svgPath,
            bounds: pathGenerator.bounds(f),
            centroid: pathGenerator.centroid(f),
            focusBounds: pathGenerator.bounds(mainland),
            focusCentroid: pathGenerator.centroid(mainland),
            starterPin: starterCapitals[f.id] ? projection(starterCapitals[f.id]) : undefined,
            rawFeature: f
        };
    });

    return cachedFeatures;
}

// Function to fetch bounds
export function getBoundsMap(features: any[], cca2Map: Record<string, string>) {
    if (cachedBounds) return cachedBounds;

    const bMap: Record<string, any> = {};
    features.forEach(f => {
        const cca2 = cca2Map[f.name];
        if (cca2) {
            bMap[cca2] = f.bounds;
        }
    });

    cachedBounds = bMap;
    return bMap;
}

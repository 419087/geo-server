import { fetch_json } from "../common/utils.js";

const stationFile = "./static/data/station_point.geojson";	// 読み込むJSONファイル
const regionFile = "./static/data/N03-23_230101_simplified.geojson";	// 読み込むJSONファイル


// 起動時の処理
window.addEventListener("load", async () => {
    
    // Mapデータの読み込み
    const stationJson = await fetch_json(stationFile);
    const regionJson = await fetch_json(regionFile);

    leafletJS(stationJson, regionJson);
});


// 各地点にポップアップを表示する関数
function stats_PPD_onEachFeature(feature, layer) {
    if (feature.properties) {
        layer.bindPopup(Object.keys(feature.properties).map(key => `${key}: ${feature.properties[key]}`).join("<br>"));
    }
}

function leafletJS(stationJson, regionJson) {
    // 地図の初期化
    const map = L.map('map').setView([35.8, 136.5], 5);

    // ベースとなる地図のタイルを追加
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 25,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    const stationLayerGroup = L.featureGroup().addTo(map);
    const regionLayerGroup = L.featureGroup().addTo(map);    

    function getColor(prefecture){
        var colors = {
            "北海道": "red",
            "長崎県": "blue",
        };
        return colors[prefecture] || "white";
    }

    L.geoJson(regionJson, {
        style: function (feature) {
            return {
                fillColor: getColor(feature.properties.N03_001),
                weight: 1,
                opacity: 1,
                color: "black",
                fillOpacity: 0.5
            };
        },
        onEachFeature: stats_PPD_onEachFeature
    }).addTo(regionLayerGroup);

    var overlayMaps = {
        "駅": stationLayerGroup,
        "市区町村": regionLayerGroup
    };

    L.control.layers(null, overlayMaps, { collapsed: false }).addTo(map);

    // **ズームレベルの閾値を設定**
    const minZoomForRendering = 12;  // このズームレベル以上で描画

    function updateVisibleMarkers() {
        stationLayerGroup.clearLayers();  // 一度クリアする
        const zoom = map.getZoom();  // 現在のズームレベルを取得
        const bounds = map.getBounds();  // 表示範囲を取得

        if (zoom < minZoomForRendering) {
            return;  // 一定のズーム未満では描画しない
        }

        // マップの表示領域に含まれる地点のみを追加
        L.geoJson(stationJson, {
            onEachFeature: stats_PPD_onEachFeature,
            filter: function(feature) {
                const coords = feature.geometry.coordinates;
                const latlng = L.latLng(coords[1], coords[0]);
                return bounds.contains(latlng);
            }
        }).addTo(stationLayerGroup);
    }

    map.on('moveend zoomend', updateVisibleMarkers); // 移動・ズーム時に更新
    updateVisibleMarkers(); // 初回描画
}
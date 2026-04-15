import { fetch_json } from "../common/utils.js";
import { getRegionColor } from "./mapFeatures.js";
import { getRegionInfo } from "./mapFeatures.js";
import { getStationMarker } from "./mapFeatures.js";
import { getStationInfo } from "./mapFeatures.js";

// 読み込むjsonファイル
const regionFile = "./static/data/region.geojson";
const stationFile = "./static/data/station.geojson";

let tmpId;

// 起動時の処理
window.addEventListener("load", async () => {
    // URLからパラメータを取得
    const params = new URLSearchParams(window.location.search);
    tmpId = params.get("id");

    // 読み込むjsonファイル
    const regionVisitsFile = `./uploads/${tmpId}_Region.json`;
    const stationVisitFile = `./uploads/${tmpId}_Station.json`;

    
    // 行政区域データと駅データの読み込み
    const regionJson = await fetch_json(regionFile);
    const stationJson = await fetch_json(stationFile);

    // 行政区域と駅の訪問データを読み込み
    const regionVisitDates = await fetch_json(regionVisitsFile);
    const stationVisitDates = await fetch_json(stationVisitFile);

    leafletJS(regionJson, stationJson, regionVisitDates.Regions, stationVisitDates.Stations);
});

// ページが閉じられたときの処理
window.addEventListener("beforeunload", () => {
  navigator.sendBeacon("/map/api/notify-disconnect", tmpId);
});


function leafletJS(regionJson, stationJson,  regionVisitDates, stationVisitDates) {
    // 地図の初期化
    const map = L.map('map').setView([35.8, 136.5], 5);

    // ベースとなる地図のタイルを追加
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 25,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // 駅と市区町村のレイヤーグループを作成
    const stationLayerGroup = L.featureGroup().addTo(map);
    const regionLayerGroup = L.featureGroup().addTo(map);

    var overlayMaps = {
        "駅": stationLayerGroup,
        "市区町村": regionLayerGroup
    };

    // レイヤーの切り替えのためのコントロールを追加
    L.control.layers(null, overlayMaps, { collapsed: false }).addTo(map);

    L.geoJson(regionJson, {
        style: function (feature) {
            return {
                fillColor: getRegionColor(feature.properties.RegionCode, regionVisitDates),
                weight: 1,
                opacity: 1,
                color: "black",
                fillOpacity: 0.5
            };
        },
        onEachFeature: function (feature, layer) {
            getRegionInfo(feature, layer, regionVisitDates);
        }
    }).addTo(regionLayerGroup);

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
            filter: function(feature) {
                const coords = feature.geometry.coordinates;
                const latlng = L.latLng(coords[1], coords[0]);
                return bounds.contains(latlng);
            },
            onEachFeature: function (feature, layer) {
                getStationInfo(feature, layer, stationVisitDates);
            },
            pointToLayer: function (feature, latlng) {
                const stationIcon = getStationMarker(feature.properties.StationCode, stationVisitDates);
                return L.marker(latlng, { icon: stationIcon }).bindPopup(feature.properties.StationName);
            }
        }).addTo(stationLayerGroup);
    }

    map.on('moveend zoomend', updateVisibleMarkers); // 移動・ズーム時に更新
    updateVisibleMarkers(); // 初回描画
}
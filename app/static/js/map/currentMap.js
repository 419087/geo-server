let tmpId;
let marker = null;
let map = null;

// WebSocket プロトコルの判定
const protocol = window.location.protocol === "https:" ? "wss://" : "ws://";
const host = window.location.host;

// 起動時の処理
window.addEventListener("load", async () => {
    const params = new URLSearchParams(window.location.search);
    tmpId = params.get("id");

    const socket = new WebSocket(`${protocol}${host}/send-current-position?id=${tmpId}`);

    socket.addEventListener("message", function (event) {
    try {
        const position = JSON.parse(event.data);
        const lat = parseFloat(position.lat);
        const lon = parseFloat(position.lon);
        const newLatLng = [lat, lon];
        console.log(`緯度: ${lat}, 経度: ${lon}`);

        // 地図が未作成なら初期化
        if (!map) {
        initMap(lat, lon);
        }

        // マーカーがなければ作成、それ以外は移動
        if (!marker) {
        marker = L.marker(newLatLng).addTo(map);
        } else {
        marker.setLatLng(newLatLng);
        }
    } catch (e) {
        console.error("位置データ処理中にエラー:", e);
    }
    });
});

// 地図の初期化関数
function initMap(lat, lon) {
    map = L.map("map").setView([lat, lon], 18);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 25,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // 現在地の強調マーカー（任意）
    L.circleMarker([lat, lon], {
    radius: 8,
    fillColor: "#3388ff",
    color: "#ffffff",
    weight: 2,
    opacity: 1,
    fillOpacity: 0.9,
    }).addTo(map);
}

// ページが閉じられたときの処理
window.addEventListener("beforeunload", () => {
    navigator.sendBeacon("/map/api/notify-disconnect", tmpId);
});
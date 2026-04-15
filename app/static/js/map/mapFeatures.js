export function getRegionColor(regionCode, regionVisitDates) {
    const visitDates = regionVisitDates.find(item => item.RegionCode === regionCode);
    if (visitDates.Dates.length === 0) {
        return "white"; // 未訪問
    } else {
        return "red"; // 訪問済み
    }
}

const stationIcon1 = L.icon({
    iconUrl: "/static/image/stationIcon1.png",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});

const stationIcon2 = L.icon({
    iconUrl: "/static/image/stationIcon2.png",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});

/* 同じグループコードを持つ駅なら、まとめて表示したい(じゃないと完全に重なることがある) */
export function getStationMarker(stationCode, stationVisitDates) {
    const visitDates = stationVisitDates.find(item => item.StationCode === stationCode);
    if (visitDates.Dates.length === 0) {
        return stationIcon2 // 未訪問
    } else {
        return stationIcon1 // 訪問済み
    }
}

export function getRegionInfo(feature, layer, regionVisitDates) {
    const visitDates = regionVisitDates.find(item => item.RegionCode === feature.properties.RegionCode);
    let info = Object.keys(feature.properties).map(key => `${key}: ${feature.properties[key]}`).join("<br>")
    if (visitDates.Dates.length !== 0) {
        info += `<br>訪問日: ${visitDates.Dates.join(", ")}`;
    }
    layer.bindPopup(info);
}

export function getStationInfo(feature, layer, stationVisitDates) {
    const visitDates = stationVisitDates.find(item => item.StationCode === feature.properties.StationCode);
    console.log(visitDates);
    let info = Object.keys(feature.properties).map(key => `${key}: ${feature.properties[key]}`).join("<br>")
    if (visitDates.Dates.length !== 0) {
        info += `<br>訪問日: ${visitDates.Dates.join(", ")}`;
    }
    layer.bindPopup(info);
}
export async function fetch_json(url){
    return await fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTPエラー: ${response.status}`);
            }
            return response.text();  // JSON ではなく、まずはテキストで取得
            })
            .then(text => {
                return JSON.parse(text);
            })
            .then(data => {
                return data;
            })
            .catch(error => console.error("エラー:", error));
}
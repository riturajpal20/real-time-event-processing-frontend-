


document.addEventListener("DOMContentLoaded", () => {

    const WS_URL = "wss://real-time-backend-46tv.onrender.com/ws";
    const CONFIG_URL = "https://real-time-backend-46tv.onrender.com/config";

    let ws = null;

    function connectWebSocket() {

        console.log("Connecting to WebSocket...");

        ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            console.log("WebSocket connected");
        };

        ws.onmessage = (event) => {

            let data;

            try {
                data = JSON.parse(event.data);
            } catch (err) {
                console.error("Invalid JSON:", err);
                return;
            }

            updateDashboard(data);
        };

        ws.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        ws.onclose = () => {
            console.log("WebSocket disconnected. Reconnecting in 3 seconds...");
            setTimeout(connectWebSocket, 3000);
        };
    }

    connectWebSocket();

    const rateSlider = document.getElementById("eventRate");
    const rateInput = document.getElementById("eventRateInput");

    if (rateSlider && rateInput) {

        rateSlider.addEventListener("input", () => {
            rateInput.value = rateSlider.value;
        });

        rateInput.addEventListener("input", () => {
            rateSlider.value = rateInput.value;
        });
    }

    function updateDashboard(data) {

        setText("gen", formatNumber(data.events_generated));
        setText("proc", formatNumber(data.events_processed));
        setText("queue", formatNumber(data.queue_backlog));
        setText("rev", formatRevenue(data.revenue));
        setText("events-per-sec", formatNumber(data.events_per_sec));
        setText("workers", data.workers);
        setText("clients", data.clients);
        setText("lat", formatLatency(data.avg_processing_latency));
        setText("ws", formatLatency(data.websocket_latency));

        const table = document.getElementById("revcat");

        if (!table) return;

        let rows = "";

        if (data.revenue_by_category) {

            for (const [category, value] of Object.entries(data.revenue_by_category)) {

                rows += `
                <tr>
                    <td>${category}</td>
                    <td>${formatRevenue(value)}</td>
                </tr>
                `;
            }
        }

        table.innerHTML = rows;
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.innerText = value;
    }

    function formatNumber(value) {
        return Number(value || 0).toLocaleString();
    }

    function formatRevenue(value) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(value || 0));
    }

    function formatLatency(value) {
        return Number(value || 0).toFixed(2) + " ms";
    }

    const applyBtn = document.getElementById("applyConfig");

    if (applyBtn) {

        applyBtn.addEventListener("click", async () => {

            const rate = Number(rateInput.value);
            const workers = Number(document.getElementById("workerCount").value);

            try {

                const res = await fetch(CONFIG_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        event_rate: rate,
                        workers: workers
                    })
                });

                if (!res.ok) {
                    throw new Error("Server returned " + res.status);
                }

                const data = await res.json();

                console.log("Config updated:", data);

            } catch (err) {
                console.error("Config update failed:", err);
            }
        });
    }

});
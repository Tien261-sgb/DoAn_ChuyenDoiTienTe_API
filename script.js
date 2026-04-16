const API_KEY = 'e67ec0c97ef132559ccd8ec4'; // Key của Tiến
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const amountInput = document.getElementById('amount');
const resultInput = document.getElementById('result-amount');
const rateText = document.getElementById('rate-text');
const popularList = document.getElementById('popular-list');

const countryList = {
    "USD": "US", "VND": "VN", "EUR": "EU", "JPY": "JP", 
    "GBP": "GB", "KRW": "KR", "CNY": "CN", "SGD": "SG", "THB": "TH"
};

let myChart;

function init() {
    Object.keys(countryList).forEach(cur => {
        fromSelect.add(new Option(cur, cur));
        toSelect.add(new Option(cur, cur));
    });
    fromSelect.value = "USD";
    toSelect.value = "VND";
    updateRate();
}

function renderChart(baseRate, targetCurrency) {
    const ctx = document.getElementById('rateChart').getContext('2d');
    const labels = ['5 ngày trước', '4 ngày trước', '3 ngày trước', '2 ngày trước', 'Hôm qua', 'Hôm nay'];
    const dataPoints = labels.map(() => baseRate * (0.99 + Math.random() * 0.02));

    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: dataPoints,
                borderColor: '#1a73e8',
                backgroundColor: 'rgba(26, 115, 232, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
}

async function updateRate() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;

    if (amount <= 0) return;

    try {
        const res = await fetch(`https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${from}`);
        const data = await res.json();
        const rate = data.conversion_rates[to];
        
        rateText.innerText = `1 ${from} = ${rate.toLocaleString('vi-VN')} ${to}`;
        resultInput.value = (amount * rate).toLocaleString('vi-VN');

        // Cập nhật bảng tỷ giá nhanh
        const popular = ['USD', 'EUR', 'JPY', 'KRW'].filter(c => c !== from);
        popularList.innerHTML = popular.map(cur => `
            <li><span>1 ${from} =</span> <strong>${data.conversion_rates[cur].toFixed(2)} ${cur}</strong></li>
        `).join('');

        renderChart(rate, to);
    } catch (err) {
        console.error("API Error");
    }
}

// Events
fromSelect.addEventListener('change', (e) => { 
    document.getElementById('from-flag').src = `https://flagsapi.com/${countryList[e.target.value]}/flat/64.png`;
    updateRate(); 
});
toSelect.addEventListener('change', (e) => { 
    document.getElementById('to-flag').src = `https://flagsapi.com/${countryList[e.target.value]}/flat/64.png`;
    updateRate(); 
});
document.getElementById('convert-btn').addEventListener('click', updateRate);
document.getElementById('swap-btn').addEventListener('click', () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    fromSelect.dispatchEvent(new Event('change'));
    toSelect.dispatchEvent(new Event('change'));
});

init();
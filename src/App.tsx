import { useEffect, useRef, useState } from "react";
import "./App.css";

declare global {
  interface Window {
    google: any;
  }
}

type ChartRow = [string, number];

export default function App() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const pieRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);

  // estados dos dados em texto
  const [barText, setBarText] = useState("Seus dados");
  const [lineText, setLineText] = useState("Seus dados");
  const [pieText, setPieText] = useState("Seus dados");

  // estados dos dados já parseados
  const [barData, setBarData] = useState<ChartRow[]>([]);
  const [lineData, setLineData] = useState<ChartRow[]>([]);
  const [pieData, setPieData] = useState<ChartRow[]>([]);

  // carrega script do google
  useEffect(() => {
    if (window.google && window.google.charts) {
      window.google.charts.setOnLoadCallback(() => {
        setIsReady(true);
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.gstatic.com/charts/loader.js";
    script.async = true;
    script.onload = () => {
      window.google.charts.load("current", { packages: ["corechart", "bar"] });
      window.google.charts.setOnLoadCallback(() => {
        setIsReady(true);
      });
    };
    document.body.appendChild(script);
  }, []);

  // faz o parse inicial dos textos mockados
  useEffect(() => {
    handleApplyData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // redesenha sempre que dados mudarem e google estiver pronto
  useEffect(() => {
    if (isReady) {
      drawCharts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, barData, lineData, pieData]);

  function parseTextToRows(text: string): ChartRow[] {
    // cada linha: label,valor
    return text
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
      .map((l) => {
        const [label, value] = l.split(",").map((x) => x.trim());
        return [label, Number(value || 0)] as ChartRow;
      });
  }

  function handleApplyData() {
    setBarData(parseTextToRows(barText));
    setLineData(parseTextToRows(lineText));
    setPieData(parseTextToRows(pieText));
  }

  function drawCharts() {
    if (!window.google) return;
    if (!barRef.current || !lineRef.current || !pieRef.current) return;

    // 1. Barra
    const barTable = new window.google.visualization.DataTable();
    barTable.addColumn("string", "Categoria");
    barTable.addColumn("number", "Valor");
    barTable.addRows(barData);

    const barOptions = {
      title: "Vendas por mês",
      titleTextStyle: { color: "#111", fontSize: 14 },
      legend: { position: "none" },
      colors: ["#c1121f"],
      backgroundColor: "#fff",
      chartArea: { width: "70%", height: "65%" },
      hAxis: { textStyle: { color: "#111" } },
      vAxis: { textStyle: { color: "#111" }, minValue: 0 },
    };

    const barChart = new window.google.charts.Bar(barRef.current);
    barChart.draw(barTable, window.google.charts.Bar.convertOptions(barOptions));

    // 2. Linha
    const lineTable = new window.google.visualization.DataTable();
    lineTable.addColumn("string", "Eixo");
    lineTable.addColumn("number", "Valor");
    lineTable.addRows(lineData);

    const lineOptions = {
      title: "Acessos na semana",
      titleTextStyle: { color: "#111", fontSize: 14 },
      curveType: "function",
      legend: { position: "bottom", textStyle: { color: "#111" } },
      colors: ["#000"],
      backgroundColor: "#fff",
      chartArea: { width: "80%", height: "60%" },
      hAxis: { textStyle: { color: "#111" } },
      vAxis: { textStyle: { color: "#111" } },
    };

    const lineChart = new window.google.visualization.LineChart(lineRef.current);
    lineChart.draw(lineTable, lineOptions);

    // 3. Pizza
    const pieTable = new window.google.visualization.DataTable();
    pieTable.addColumn("string", "Categoria");
    pieTable.addColumn("number", "Valor");
    pieTable.addRows(pieData);

    const pieOptions = {
      title: "Origem dos leads",
      titleTextStyle: { color: "#111", fontSize: 14 },
      backgroundColor: "#fff",
      legend: { textStyle: { color: "#111" } },
      slices: {
        0: { color: "#c1121f" },
        1: { color: "#000" },
        2: { color: "#d3d3d3" },
        3: { color: "#8b0000" },
      },
      chartArea: { width: "85%", height: "70%" },
    };

    const pieChart = new window.google.visualization.PieChart(pieRef.current);
    pieChart.draw(pieTable, pieOptions);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Dashboard - Google Charts</h1>
        <span className="badge">dados editáveis</span>
      </header>

      {/* Formulário de entrada */}
      <section className="data-panel">
        <h2>Insira os dados</h2>
        <p className="hint">Formato: <code>rótulo,valor</code> — uma linha por item.</p>
        <div className="data-grid">
          <div className="data-block">
            <label>Dados do gráfico de BARRAS</label>
            <textarea
              value={barText}
              onChange={(e) => setBarText(e.target.value)}
            />
          </div>
          <div className="data-block">
            <label>Dados do gráfico de LINHA</label>
            <textarea
              value={lineText}
              onChange={(e) => setLineText(e.target.value)}
            />
          </div>
          <div className="data-block">
            <label>Dados do gráfico de PIZZA</label>
            <textarea
              value={pieText}
              onChange={(e) => setPieText(e.target.value)}
            />
          </div>
        </div>
        <button className="apply-btn" onClick={handleApplyData}>
          Aplicar dados
        </button>
      </section>

      {/* Gráficos */}
      <main className="charts-container">
        <div className="chart-card">
          <h2>Gráfico de Barras</h2>
          {!isReady && <span className="loader">Carregando gráfico...</span>}
          <div ref={barRef} className="chart-box" />
        </div>
        <div className="chart-card">
          <h2>Gráfico de Linha</h2>
          {!isReady && <span className="loader">Carregando gráfico...</span>}
          <div ref={lineRef} className="chart-box" />
        </div>
        <div className="chart-card">
          <h2>Gráfico de Pizza</h2>
          {!isReady && <span className="loader">Carregando gráfico...</span>}
          <div ref={pieRef} className="chart-box" />
        </div>
      </main>

      <footer className="footer">
      </footer>
    </div>
  );
}

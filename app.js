/* Demonstração offline: conjunto de dados fictício, sem chamadas de rede. */
(() => {
  "use strict";

  const environments = [
    {
      id: "prod", name: "PRD-01", kind: "Produção", description: "Sistema central · instância fictícia", state: "Atenção", stateClass: "warning",
      resources: { cpu: 82, memory: 71, disk: 68 },
      frame: [
        { cpu: 82, memory: 71, disk: 68 },
        { cpu: 76, memory: 73, disk: 69 },
        { cpu: 84, memory: 72, disk: 70 }
      ]
    },
    {
      id: "quality", name: "QAS-01", kind: "Qualidade", description: "Validação · instância fictícia", state: "Normal", stateClass: "healthy",
      resources: { cpu: 48, memory: 59, disk: 54 },
      frame: [
        { cpu: 48, memory: 59, disk: 54 },
        { cpu: 52, memory: 57, disk: 55 },
        { cpu: 46, memory: 60, disk: 56 }
      ]
    },
    {
      id: "development", name: "DEV-01", kind: "Desenvolvimento", description: "Construção · instância fictícia", state: "Crítico", stateClass: "critical",
      resources: { cpu: 36, memory: 88, disk: 92 },
      frame: [
        { cpu: 36, memory: 88, disk: 92 },
        { cpu: 42, memory: 86, disk: 93 },
        { cpu: 39, memory: 89, disk: 91 }
      ]
    }
  ];

  const jobs = [
    { name: "Z_DEMO_FECHAMENTO", env: "PRD-01", start: "16:40 · fictício", status: "Concluído", statusClass: "success" },
    { name: "Z_DEMO_VALIDACAO", env: "QAS-01", start: "16:25 · fictício", status: "Em execução", statusClass: "running" },
    { name: "Z_DEMO_CARGA", env: "DEV-01", start: "16:05 · fictício", status: "Encerrado c/ erro", statusClass: "failed" },
    { name: "Z_DEMO_LIMPEZA", env: "PRD-01", start: "15:50 · fictício", status: "Concluído", statusClass: "success" }
  ];

  const resourceMeta = {
    cpu: { label: "CPU", unit: "%", capacity: "8 vCPU por ambiente · exemplo", symbol: "⌁" },
    memory: { label: "Memória", unit: "%", capacity: "64 GB por ambiente · exemplo", symbol: "▤" },
    disk: { label: "Disco", unit: "%", capacity: "500 GB por ambiente · exemplo", symbol: "▱" }
  };
  const filter = document.getElementById("environmentFilter");
  const refreshButton = document.getElementById("refreshButton");
  const autoRefresh = document.getElementById("autoRefresh");
  const announcer = document.getElementById("announcer");
  let refreshCount = 0;
  let simulatedMinutes = 17 * 60;
  let timer = null;

  const selectedEnvironments = () => environments.filter(env => filter.value === "all" || env.id === filter.value);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

  function formatSimulatedTime() {
    const date = new Date(Date.UTC(2026, 11, 26, 0, simulatedMinutes));
    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][date.getUTCMonth()];
    const hour = String(date.getUTCHours()).padStart(2, "0");
    const minute = String(date.getUTCMinutes()).padStart(2, "0");
    return `${day} ${month} ${date.getUTCFullYear()} · ${hour}:${minute} BRT`;
  }

  function renderSystems(items) {
    const grid = document.getElementById("systemGrid");
    grid.innerHTML = items.map(env => `
      <article class="system-card">
        <div class="card-topline">
          <div><p class="system-kind">${escapeHtml(env.kind)}</p><h3>${escapeHtml(env.name)}</h3><p class="system-description">${escapeHtml(env.description)}</p></div>
          <span class="state-badge state-${env.stateClass}">${escapeHtml(env.state)}</span>
        </div>
        <div class="card-divider"></div>
        <div class="card-meta"><span>Identificador demonstrativo</span><strong>${escapeHtml(env.name)}</strong></div>
      </article>`).join("");
    document.getElementById("environmentCount").textContent = `${items.length} ${items.length === 1 ? "ambiente demonstrativo" : "ambientes demonstrativos"}`;
  }

  function resourceStatus(value) {
    if (value >= 90) return { text: "Crítico", className: "critical" };
    if (value >= 75) return { text: "Atenção", className: "warning" };
    return { text: "Dentro da referência", className: "normal" };
  }

  function renderResources(items) {
    const sums = { cpu: 0, memory: 0, disk: 0 };
    items.forEach(env => Object.keys(sums).forEach(key => { sums[key] += env.resources[key]; }));
    const count = items.length || 1;
    document.getElementById("resourceGrid").innerHTML = Object.keys(resourceMeta).map(key => {
      const meta = resourceMeta[key];
      const value = Math.round(sums[key] / count);
      const status = resourceStatus(value);
      return `<article class="resource-card">
        <div class="resource-head"><div class="resource-name"><span class="resource-symbol" aria-hidden="true">${meta.symbol}</span>${meta.label}</div><div class="resource-value">${value}<small> ${meta.unit}</small></div></div>
        <div class="progress-track" role="img" aria-label="${meta.label}: ${value} por cento; ${status.text}; limites: atenção a partir de 75 por cento, crítico a partir de 90 por cento."><div class="progress-fill ${status.className}" style="width:${value}%"></div></div>
        <div class="resource-foot"><span>${escapeHtml(meta.capacity)}</span><strong>${status.text}</strong></div>
      </article>`;
    }).join("");
  }

  function renderAlerts(items) {
    const filtered = [];
    items.forEach(env => {
      Object.entries({ cpu: "CPU", memory: "Memória", disk: "Disco" }).forEach(([key, label]) => {
        const value = env.resources[key];
        if (value >= 75) {
          const level = value >= 90 ? "critical" : "warning";
          filtered.push({ env: env.name, severity: level === "critical" ? "Crítico" : "Atenção", level,
            title: `${label} em faixa de ${level === "critical" ? "limite crítico" : "atenção"}`,
            detail: `${label} em ${value}% · atenção ≥ 75%, crítico ≥ 90%`, time: "amostra · fictícia" });
        }
      });
      if (!Object.values(env.resources).some(value => value >= 75)) {
        filtered.push({ env: env.name, severity: "Informativo", level: "info", title: "Sem alertas de capacidade na amostra",
          detail: "Indicadores abaixo da faixa de atenção demonstrativa.", time: "amostra · fictícia" });
      }
    });
    const list = document.getElementById("alertList");
    list.innerHTML = filtered.length ? filtered.map(alert => `
      <article class="alert-row">
        <span class="severity-label sev-${alert.level}">${escapeHtml(alert.severity)}</span>
        <div class="alert-copy"><strong>${escapeHtml(alert.title)}</strong><p>${escapeHtml(alert.detail)} · ${escapeHtml(alert.env.toUpperCase())}</p></div>
        <span class="alert-time">${escapeHtml(alert.time)}</span>
      </article>`).join("") : '<p class="empty-state">Nenhum alerta de exemplo para este filtro.</p>';
    document.getElementById("alertCount").textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "itens"}`;
    document.getElementById("navAlertCount").textContent = filtered.length;
  }

  function renderJobs(items) {
    const visibleIds = items.map(env => env.name);
    const filtered = jobs.filter(job => visibleIds.includes(job.env));
    document.getElementById("jobsBody").innerHTML = filtered.length ? filtered.map(job => `
      <tr><td>${escapeHtml(job.name)}</td><td>${escapeHtml(job.env)}</td><td>${escapeHtml(job.start)}</td><td><span class="job-badge job-${job.statusClass}">${escapeHtml(job.status)}</span></td></tr>`).join("") : '<tr><td colspan="4">Nenhum job de exemplo para este filtro.</td></tr>';
  }

  function render() {
    const visible = selectedEnvironments();
    renderSystems(visible);
    renderResources(visible);
    renderAlerts(visible);
    renderJobs(visible);
  }

  function refreshSimulation(announce = true) {
    refreshCount += 1;
    simulatedMinutes += 5;
    environments.forEach(env => { env.resources = env.frame[refreshCount % env.frame.length]; });
    document.getElementById("simulatedTime").textContent = formatSimulatedTime();
    render();
    if (announce) announcer.textContent = `Dados demonstrativos atualizados. Horário simulado: ${formatSimulatedTime()}.`;
  }

  filter.addEventListener("change", () => {
    render();
    const selectedText = filter.options[filter.selectedIndex].text;
    announcer.textContent = `Filtro aplicado: ${selectedText}.`;
  });
  refreshButton.addEventListener("click", () => refreshSimulation(true));
  autoRefresh.addEventListener("change", () => {
    if (timer) window.clearInterval(timer);
    timer = null;
    if (autoRefresh.checked) {
      timer = window.setInterval(() => refreshSimulation(false), 15000);
      announcer.textContent = "Atualização automática simulada ativada; o relógio avança em intervalos demonstrativos de cinco minutos.";
    } else {
      announcer.textContent = "Atualização automática simulada pausada.";
    }
  });

  render();
})();

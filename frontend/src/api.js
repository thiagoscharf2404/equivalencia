const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const FIELD_LABELS = {
  student_id: "aluno",
  origin_institution: "instituição de origem",
  origin_course: "curso de origem",
  origin_status: "situação do curso de origem",
  target_course_id: "curso de destino",
  target_matrix_id: "matriz curricular",
  history: "histórico acadêmico",
  plans: "plano de ensino",
};

function readableDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => {
      const location = Array.isArray(item?.loc) ? item.loc.filter((part) => part !== "body") : [];
      const field = location.length ? (FIELD_LABELS[location[location.length - 1]] || String(location[location.length - 1])) : "";
      const message = String(item?.msg || "");
      if (/field required|missing/i.test(message)) return "Preencha ou selecione " + (field || "os campos obrigatórios") + ".";
      if (/valid integer|unable to parse.*integer/i.test(message)) return "Confira o campo " + (field || "numérico") + ".";
      if (/valid string|input should be a valid string/i.test(message)) return "Confira o campo " + (field || "informado") + ".";
      return (field ? field + ": " : "") + (message || "valor inválido");
    }).join(" ");
  }
  if (detail && typeof detail === "object") {
    if (typeof detail.message === "string") return detail.message;
    if (typeof detail.error === "string") return detail.error;
    return "A API retornou um erro em formato inesperado.";
  }
  return "";
}

async function request(path, options) {
  const response = await fetch(API + path, { ...options, credentials: "include" });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(readableDetail(body.detail) || "Não foi possível concluir a operação.");
  }
  return response;
}

export async function getSession() { return (await request("/auth/me")).json(); }
export async function getUnits() { return (await request("/auth/units")).json(); }
export async function login(data) {
  return (await request("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })).json();
}
export async function logout() { return (await request("/auth/logout", { method: "POST" })).json(); }

export async function getCourses() {
  return (await request("/courses")).json();
}
export async function searchStudents(query) {
  return (await request("/students?limit=100&query=" + encodeURIComponent(query || ""))).json();
}
export async function createStudent(data) {
  return (await request("/students", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();
}
export async function updateStudent(id, data) {
  return (await request("/students/" + id, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();
}
export async function getMatrices(courseId) {
  return (await request("/courses/" + courseId + "/matrices")).json();
}
export async function getAnalyses() {
  return (await request("/analyses")).json();
}
export async function createAnalysis(data) {
  const form = new FormData();
  ["student_id", "origin_institution", "origin_course",
    "origin_status", "target_course_id", "target_matrix_id", "term"].forEach((key) =>
    form.append(key, data[key] || "")
  );
  form.append("history", data.history);
  data.plans.forEach((file) => form.append("plans", file));
  return (await request("/analyses", { method: "POST", body: form })).json();
}
export async function getAnalysis(id) {
  return (await request("/analyses/" + id)).json();
}
export async function extractHistory(id) {
  return (await request("/analyses/" + id + "/extract", { method: "POST" })).json();
}
export async function saveHistoryReview(id, rows, confirm) {
  return (await request("/analyses/" + id + "/history-review", {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows, confirm }),
  })).json();
}
export async function requestAiAnalysis(id) {
  return (await request("/analyses/" + id + "/ai-analysis", { method: "POST" })).json();
}
export async function getCandidates(id) {
  return (await request("/analyses/" + id + "/candidates")).json();
}
export async function addManualSuggestion(id, data) {
  return (await request("/analyses/" + id + "/manual-suggestions", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();
}
export async function decideSuggestion(id, suggestionId, decision, note) {
  return (await request("/analyses/" + id + "/suggestions/" + suggestionId, {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, note }),
  })).json();
}
export async function downloadReport(id, coordinatorNote) {
  return request("/analyses/" + id + "/report", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ coordinator_note: coordinatorNote || "" }),
  }).then((r) => r.blob());
}

export async function getWorkloadOptions(id) {
  return (await request("/analyses/" + id + "/workload-options")).json();
}
export async function compareWorkload(id, data) {
  return (await request("/analyses/" + id + "/workload-check", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();
}

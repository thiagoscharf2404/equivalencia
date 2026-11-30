CREATE TABLE IF NOT EXISTS analise_ia_resultado (
    id BIGSERIAL PRIMARY KEY,
    analysis_id INTEGER NOT NULL REFERENCES analise(id) ON DELETE CASCADE,
    provider VARCHAR(80),
    model VARCHAR(120),
    status VARCHAR(32) NOT NULL CHECK (
        status IN ('matched', 'no_match', 'insufficient_data', 'no_eligible_pairs', 'unavailable', 'error')
    ),
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analise_ia_resultado_latest
    ON analise_ia_resultado (analysis_id, id DESC);

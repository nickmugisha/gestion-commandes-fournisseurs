import React, { useEffect, useMemo, useState } from 'react';
import { analyticsAPI } from '../api/api';
import './PremiumAnalytics.css';

const palette = ['#0f766e', '#b38b2e', '#334155', '#92400e', '#166534', '#7f1d1d'];

const normalizeFlux = (payload) => {
  const raw =
    payload?.fluxCommandes ||
    payload?.commandesFlux ||
    payload?.ordersTrend ||
    payload?.commandeTrend ||
    [];

  return raw.map((item, index) => ({
    label:
      item.label ||
      item.month ||
      item.date ||
      item.jour ||
      item._id ||
      `P${index + 1}`,
    value: Number(item.value || item.total || item.count || item.nombre || 0),
  }));
};

const normalizeStatuses = (payload) => {
  const raw =
    payload?.repartitionStatuts ||
    payload?.statusRepartition ||
    payload?.commandesParStatus ||
    payload?.statusDistribution ||
    [];

  return raw.map((item, index) => ({
    label:
      item.label ||
      item.status ||
      item.statut ||
      item.name ||
      item._id ||
      `Statut ${index + 1}`,
    value: Number(item.value || item.total || item.count || item.nombre || 0),
    color: palette[index % palette.length],
  }));
};

function PremiumAnalytics() {
  const [overview, setOverview] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await analyticsAPI.getOverview();
      setOverview(res.data || res || {});
    } catch (err) {
      setError(err.message || 'Impossible de charger les graphiques');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const flux = useMemo(() => normalizeFlux(overview), [overview]);
  const statuses = useMemo(() => normalizeStatuses(overview), [overview]);

  const maxFlux = Math.max(...flux.map((item) => item.value), 1);
  const totalStatuses = statuses.reduce((sum, item) => sum + item.value, 0);

  const donutBackground = useMemo(() => {
    if (!statuses.length || !totalStatuses) {
      return 'conic-gradient(#e5e7eb 0deg 360deg)';
    }

    let start = 0;

    const parts = statuses.map((item) => {
      const angle = (item.value / totalStatuses) * 360;
      const end = start + angle;
      const segment = `${item.color} ${start}deg ${end}deg`;
      start = end;
      return segment;
    });

    return `conic-gradient(${parts.join(', ')})`;
  }, [statuses, totalStatuses]);

  if (loading) {
    return (
      <section className="agc-clean-analytics">
        <div className="agc-graph-card">
          <div className="agc-graph-loading">Chargement des graphiques...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="agc-clean-analytics">
        <div className="agc-graph-card">
          <div className="agc-graph-error">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="agc-clean-analytics">
      <article className="agc-graph-card">
        <div className="agc-graph-head">
          <div>
            <span className="agc-graph-kicker">Analyse commandes</span>
            <h3>Flux commandes</h3>
          </div>
          <button type="button" onClick={load} className="agc-mini-refresh">
            Actualiser
          </button>
        </div>

        {flux.length ? (
          <div className="agc-bars">
            {flux.map((item, index) => {
              const height = Math.max((item.value / maxFlux) * 100, 8);

              return (
                <div className="agc-bar-item" key={`${item.label}-${index}`}>
                  <div className="agc-bar-value">{item.value}</div>
                  <div className="agc-bar-track">
                    <div
                      className="agc-bar-fill"
                      style={{
                        height: `${height}%`,
                        '--delay': `${index * 80}ms`,
                      }}
                    />
                  </div>
                  <div className="agc-bar-label">{item.label}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="agc-empty-graph">
            Aucune commande trouvée pour générer le flux.
          </div>
        )}
      </article>

      <article className="agc-graph-card">
        <div className="agc-graph-head">
          <div>
            <span className="agc-graph-kicker">Analyse statuts</span>
            <h3>Répartition des statuts</h3>
          </div>
        </div>

        {statuses.length ? (
          <div className="agc-status-layout">
            <div
              className="agc-donut"
              style={{ background: donutBackground }}
            >
              <div className="agc-donut-inner">
                <strong>{totalStatuses}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="agc-status-list">
              {statuses.map((item, index) => {
                const percent = totalStatuses
                  ? Math.round((item.value / totalStatuses) * 100)
                  : 0;

                return (
                  <div className="agc-status-row" key={`${item.label}-${index}`}>
                    <span
                      className="agc-status-dot"
                      style={{ background: item.color }}
                    />
                    <span className="agc-status-name">{item.label}</span>
                    <strong>{item.value}</strong>
                    <small>{percent}%</small>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="agc-empty-graph">
            Aucun statut de commande trouvé.
          </div>
        )}
      </article>
    </section>
  );
}

export default PremiumAnalytics;
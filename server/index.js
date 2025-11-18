const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from React build (in production)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../build')));
}

// ==================== DATASETS ====================

// Get all datasets
app.get('/api/datasets', (req, res) => {
  try {
    const datasets = db.prepare('SELECT * FROM datasets ORDER BY updated_at DESC').all();
    const datasetsWithData = datasets.map(dataset => {
      const candles = db.prepare('SELECT * FROM candle_data WHERE dataset_id = ? ORDER BY time ASC').all(dataset.id);
      const annotations = db.prepare('SELECT * FROM annotations WHERE dataset_id = ? ORDER BY created_at ASC').all(dataset.id);

      return {
        id: dataset.id,
        name: dataset.name,
        timeframe: dataset.timeframe,
        instrument: dataset.instrument,
        data: candles.map(c => ({
          time: c.time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          volume: c.volume
        })),
        annotations: annotations.map(a => ({
          id: a.id,
          entryPrice: a.entry_price,
          entryTime: a.entry_time,
          entryTimeEnd: a.entry_time_end,
          takeProfitPrice: a.take_profit_price,
          stopLossPrice: a.stop_loss_price,
          direction: a.direction,
          notes: a.notes,
          tags: a.tags ? JSON.parse(a.tags) : [],
          createdAt: a.created_at,
          updatedAt: a.updated_at
        }))
      };
    });

    res.json(datasetsWithData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create dataset with candles
app.post('/api/datasets', (req, res) => {
  try {
    const { id, name, timeframe, instrument, data } = req.body;
    const now = Date.now();

    const insertDataset = db.prepare(`
      INSERT INTO datasets (id, name, timeframe, instrument, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertDataset.run(id, name, timeframe, instrument, now, now);

    if (data && data.length > 0) {
      const insertCandle = db.prepare(`
        INSERT INTO candle_data (dataset_id, time, open, high, low, close, volume)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const insertMany = db.transaction((candles) => {
        for (const candle of candles) {
          insertCandle.run(id, candle.time, candle.open, candle.high, candle.low, candle.close, candle.volume || null);
        }
      });

      insertMany(data);
    }

    res.json({ id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete dataset
app.delete('/api/datasets/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM datasets WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ANNOTATIONS ====================

// Create annotation
app.post('/api/annotations', (req, res) => {
  try {
    const { id, datasetId, entryPrice, entryTime, entryTimeEnd, takeProfitPrice, stopLossPrice, direction, notes, tags } = req.body;
    const now = Date.now();

    const insert = db.prepare(`
      INSERT INTO annotations (id, dataset_id, entry_price, entry_time, entry_time_end, take_profit_price, stop_loss_price, direction, notes, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(id, datasetId, entryPrice, entryTime, entryTimeEnd, takeProfitPrice, stopLossPrice, direction, notes || null, tags ? JSON.stringify(tags) : null, now, now);

    res.json({ id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update annotation
app.put('/api/annotations/:id', (req, res) => {
  try {
    const { entryPrice, entryTime, entryTimeEnd, takeProfitPrice, stopLossPrice, direction, notes, tags } = req.body;
    const now = Date.now();

    const update = db.prepare(`
      UPDATE annotations
      SET entry_price = ?, entry_time = ?, entry_time_end = ?, take_profit_price = ?, stop_loss_price = ?, direction = ?, notes = ?, tags = ?, updated_at = ?
      WHERE id = ?
    `);

    update.run(entryPrice, entryTime, entryTimeEnd, takeProfitPrice, stopLossPrice, direction, notes || null, tags ? JSON.stringify(tags) : null, now, req.params.id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete annotation
app.delete('/api/annotations/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM annotations WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== TEMPLATES ====================

// Get all templates
app.get('/api/templates', (req, res) => {
  try {
    const templates = db.prepare('SELECT * FROM templates ORDER BY created_at DESC').all();
    res.json(templates.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      rrRatio: t.rr_ratio,
      tpOffsetPips: t.tp_offset_pips,
      slOffsetPips: t.sl_offset_pips,
      tpOffsetPercent: t.tp_offset_percent,
      slOffsetPercent: t.sl_offset_percent,
      createdAt: t.created_at
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create template
app.post('/api/templates', (req, res) => {
  try {
    const { id, name, description, rrRatio, tpOffsetPips, slOffsetPips, tpOffsetPercent, slOffsetPercent } = req.body;
    const now = Date.now();

    const insert = db.prepare(`
      INSERT INTO templates (id, name, description, rr_ratio, tp_offset_pips, sl_offset_pips, tp_offset_percent, sl_offset_percent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(id, name, description, rrRatio, tpOffsetPips || null, slOffsetPips || null, tpOffsetPercent || null, slOffsetPercent || null, now);

    res.json({ id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete template
app.delete('/api/templates/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM templates WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SETTINGS ====================

// Get all settings
app.get('/api/settings', (req, res) => {
  try {
    const settings = db.prepare('SELECT * FROM user_settings').all();
    const settingsObj = {};
    settings.forEach(s => {
      try {
        settingsObj[s.key] = JSON.parse(s.value);
      } catch {
        settingsObj[s.key] = s.value;
      }
    });
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update setting
app.put('/api/settings/:key', (req, res) => {
  try {
    const { value } = req.body;
    const now = Date.now();

    const upsert = db.prepare(`
      INSERT INTO user_settings (key, value, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = ?
    `);

    const valueStr = typeof value === 'object' ? JSON.stringify(value) : String(value);
    upsert.run(req.params.key, valueStr, now, valueStr, now);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== HISTORY (for undo/redo) ====================

// Add history entry
app.post('/api/history', (req, res) => {
  try {
    const { action, entityType, entityId, beforeState, afterState } = req.body;
    const now = Date.now();

    const insert = db.prepare(`
      INSERT INTO history (action, entity_type, entity_id, before_state, after_state, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insert.run(action, entityType, entityId, beforeState ? JSON.stringify(beforeState) : null, afterState ? JSON.stringify(afterState) : null, now);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent history
app.get('/api/history', (req, res) => {
  try {
    const limit = req.query.limit || 100;
    const history = db.prepare('SELECT * FROM history ORDER BY timestamp DESC LIMIT ?').all(limit);

    res.json(history.map(h => ({
      id: h.id,
      action: h.action,
      entityType: h.entity_type,
      entityId: h.entity_id,
      beforeState: h.before_state ? JSON.parse(h.before_state) : null,
      afterState: h.after_state ? JSON.parse(h.after_state) : null,
      timestamp: h.timestamp
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear old history
app.delete('/api/history', (req, res) => {
  try {
    const daysToKeep = req.query.days || 30;
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);

    db.prepare('DELETE FROM history WHERE timestamp < ?').run(cutoffTime);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Serve React app for all non-API routes (must be after all API routes)
if (process.env.NODE_ENV === 'production') {
  app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../build/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Trading Annotation API server running on http://localhost:${PORT}`);
});

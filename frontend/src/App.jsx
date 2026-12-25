import { useMemo, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const CROP_ICONS = {
  rice: "🌾", maize: "🌽", chickpea: "🫘", kidneybeans: "🫘", pigeonpeas: "🫛",
  mothbeans: "🫘", mungbean: "🫛", blackgram: "🫘", lentil: "🫘",
  pomegranate: "🍎", banana: "🍌", mango: "🥭", grapes: "🍇", watermelon: "🍉",
  muskmelon: "🍈", apple: "🍎", orange: "🍊", papaya: "🍈", coconut: "🥥",
  cotton: "☁️", jute: "🧵", coffee: "☕",
};

const FIELDS = [
  { key: "N", label: "Nitrogen (N)", placeholder: "90" },
  { key: "P", label: "Phosphorus (P)", placeholder: "42" },
  { key: "K", label: "Potassium (K)", placeholder: "43" },
  { key: "temperature", label: "Temperature (°C)", placeholder: "21" },
  { key: "humidity", label: "Humidity (%)", placeholder: "82" },
  { key: "ph", label: "Soil pH", placeholder: "6.5" },
  { key: "rainfall", label: "Rainfall (mm)", placeholder: "203" },
];

function Particles() {
  const items = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 3 + Math.random() * 6,
        duration: 8 + Math.random() * 12,
        delay: Math.random() * 10,
      })),
    []
  );

  return items.map((p) => (
    <span
      key={p.id}
      className="particle"
      style={{
        left: `${p.left}%`,
        width: p.size,
        height: p.size,
        animationDuration: `${p.duration}s`,
        animationDelay: `${p.delay}s`,
      }}
    />
  ));
}

function TiltCard({ children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-8, 8]);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="card"
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      {children}
    </motion.div>
  );
}
export default function App() {
  const [form, setForm] = useState({});
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key, value) => setForm({ ...form, [key]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResults([]);
    setLoading(true);

    try {
      const payload = {};
      FIELDS.forEach((f) => (payload[f.key] = parseFloat(form[f.key])));

      const res = await axios.post(`${API_URL}/predict`, payload);
      setResults(res.data.predictions);
    } catch (err) {
      setError("Prediction failed. Check the values and the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero">
      <Particles />

      <motion.h1
        className="title"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Smart Crop
      </motion.h1>
      <p className="subtitle">AI powered crop recommendation for your soil</p>

      <TiltCard>
        <form onSubmit={handleSubmit}>
          <div className="grid">
            {FIELDS.map((f) => (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder={f.placeholder}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
              </div>
            ))}
          </div>

          <motion.button
            className="btn"
            type="submit"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {loading ? "Analysing soil..." : "Recommend Crop 🌱"}
          </motion.button>
        </form>
        {error && <p className="error">{error}</p>}
      </TiltCard>

      <div className="results">
        <AnimatePresence>
          {results.map((r, i) => (
            <motion.div
              key={r.crop}
              className={`result-card ${i === 0 ? "top" : ""}`}
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
            >
              <span className="crop-icon">{CROP_ICONS[r.crop] || "🌱"}</span>
              <div className="result-info">
                <div className="crop-name">{r.crop}</div>
                <div className="bar">
                  <motion.div
                    className="bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${r.probability}%` }}
                    transition={{ duration: 1, delay: 0.3 + i * 0.2 }}
                  />
                </div>
              </div>
              <span className="percent">{r.probability}%</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
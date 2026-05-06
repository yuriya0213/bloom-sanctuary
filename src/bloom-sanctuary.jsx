import { useState, useEffect, useRef, useMemo, useCallback, memo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// ── BACKEND CONFIG（デプロイ後にURLを更新する）
const API_URL = "https://bloom-backend-alpha.vercel.app/api/ai";
const LICENSE_KEY = "bloom-secret-2024-aki";

async function callAI(body) {
  const r = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-License-Key": LICENSE_KEY,
    },
    body: JSON.stringify(body),
  });
  return r.json();
}

const fl = document.createElement("link");
fl.href = "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Instrument+Sans:wght@300;400;500;600&display=swap";
fl.rel = "stylesheet";
document.head.appendChild(fl);

const T = {
  bg:"#F8F5F0",white:"#FFFFFF",
  sage:"#6B9E8A",sageDark:"#4A7D6A",sageLight:"#E8F2EE",sageMid:"#C4DDD5",
  coral:"#E07A5F",coralLight:"#FBEEE9",
  amber:"#D4956A",amberLight:"#FAF0E6",
  lavender:"#8B7EC8",lavLight:"#EDEBF7",
  sky:"#6B9EC4",skyLight:"#E8F2FA",
  rose:"#C47A8A",roseLight:"#F7EAED",
  ink:"#1E1C1A",muted:"#6B6560",stone:"#B8B0A8",stoneLight:"#EDE8E0",
  serif:"'Fraunces', Georgia, serif",
  sans:"'Instrument Sans', system-ui, sans-serif",
};

// ── SANCTUARY SCENES
const SCENES = [
  {
    id:"misty-forest",
    name:"Misty Forest Morning",
    desc:"A quiet forest in the mist. Light filters softly through the trees.",
    img:"https://images.unsplash.com/photo-1448375240767-bc4bcc8f3a1e?w=1200&q=85&fit=crop",
    sound:"forest",
    moods:[1,2],
    tags:["Sad","Lonely","Numb","Empty"],
    accent:"rgba(100,140,110,0.7)",
    textColor:"#DDEEDD",
  },
  {
    id:"rain-leaves",
    name:"Rain on Leaves",
    desc:"Quiet rain sounds. Drops falling on green leaves, settling the mind.",
    img:"https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1200&q=85&fit=crop",
    sound:"rain",
    moods:[1,2,3],
    tags:["Anxious","Overwhelmed","Worried"],
    accent:"rgba(60,90,80,0.75)",
    textColor:"#C8E8D0",
  },
  {
    id:"mountain-lake",
    name:"Mountain Lake at Dusk",
    desc:"Mountains reflected in still water. Complete silence to find yourself again.",
    img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=85&fit=crop",
    sound:"wind",
    moods:[2,3],
    tags:["Tired","Foggy","Numb"],
    accent:"rgba(50,70,110,0.7)",
    textColor:"#C8D8F0",
  },
  {
    id:"ancient-forest",
    name:"Ancient Forest Path",
    desc:"A path through an ancient forest. Walk slowly through dappled light.",
    img:"https://images.unsplash.com/photo-1448714008090-85665ece4bde?w=1200&q=85&fit=crop",
    sound:"forest",
    moods:[2,3,4],
    tags:["Restless","Irritable","Angry"],
    accent:"rgba(60,90,50,0.72)",
    textColor:"#D0EACC",
  },
  {
    id:"ocean-sunrise",
    name:"Ocean Shore at Sunrise",
    desc:"A shore at sunrise. The sound of waves washing yesterday away.",
    img:"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=85&fit=crop",
    sound:"ocean",
    moods:[3,4],
    tags:["Hopeful","Grateful","Content"],
    accent:"rgba(70,100,130,0.65)",
    textColor:"#C8DCF0",
  },
  {
    id:"bamboo-grove",
    name:"Bamboo Grove",
    desc:"Bamboo leaves in the breeze. A gentle sound that quiets the mind.",
    img:"https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&q=85&fit=crop",
    sound:"wind",
    moods:[2,3,4],
    tags:["Overwhelmed","Foggy","Tired"],
    accent:"rgba(50,90,60,0.7)",
    textColor:"#C8E8CC",
  },
  {
    id:"golden-meadow",
    name:"Golden Hour Meadow",
    desc:"A meadow at golden hour. End the day gently in warm light.",
    img:"https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=85&fit=crop",
    sound:"wind-birds",
    moods:[4,5],
    tags:["Calm","Grateful","Hopeful"],
    accent:"rgba(130,90,40,0.6)",
    textColor:"#F0DDB0",
  },
  {
    id:"snowy-forest",
    name:"Silent Snow Forest",
    desc:"A quiet snow-covered forest. Every sound absorbed into the white.",
    img:"https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=1200&q=85&fit=crop",
    sound:"silence",
    moods:[1,2,3],
    tags:["Numb","Empty","Sad"],
    accent:"rgba(100,120,150,0.65)",
    textColor:"#DCE8F8",
  },
  {
    id:"waterfall",
    name:"Hidden Waterfall",
    desc:"A hidden waterfall. The flow washes away everything that's piled up.",
    img:"https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=85&fit=crop",
    sound:"water",
    moods:[2,3,4],
    tags:["Overwhelmed","Angry","Anxious"],
    accent:"rgba(40,90,80,0.7)",
    textColor:"#C0E0DC",
  },
  {
    id:"sunset-mountains",
    name:"Sunset over Mountains",
    desc:"The sun sinking behind the mountains. Today quietly comes to rest.",
    img:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=85&fit=crop",
    sound:"wind",
    moods:[3,4,5],
    tags:["Hopeful","Calm","Content"],
    accent:"rgba(140,70,50,0.65)",
    textColor:"#F0C8A8",
  },
];

function selectScene(mood, tags) {
  // Score each scene
  const scored = SCENES.map(scene => {
    let score = 0;
    if (scene.moods.includes(mood)) score += 3;
    else if (scene.moods.some(m => Math.abs(m - mood) <= 1)) score += 1;
    tags.forEach(tag => { if (scene.tags.includes(tag)) score += 2; });
    score += Math.random() * 0.5; // slight randomness
    return { scene, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].scene;
}

// ── WEB AUDIO ENGINE
class AmbientEngine {
  constructor() {
    this.ctx = null;
    this.nodes = [];
    this.masterGain = null;
    this._volume = 0.6;
    this._active = false;
  }

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this._volume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  stop() {
    this.nodes.forEach(n => { try { n.stop?.(); n.disconnect?.(); } catch {} });
    this.nodes = [];
    this._active = false;
  }

  setVolume(v) {
    this._volume = v;
    if (this.masterGain) {
      this.masterGain.gain.linearRampToValueAtTime(v, this.ctx.currentTime + 0.3);
    }
  }

  // Create filtered noise buffer
  _createNoiseBuffer(duration = 2) {
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * duration, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _noise(type = "lowpass", freq = 400, loop = true) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(4);
    src.loop = loop;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    src.connect(filter);
    filter.connect(this.masterGain);
    src.start();
    this.nodes.push(src);
    return { src, filter };
  }

  _osc(freq, type = "sine", vol = 0.05) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    this.nodes.push(osc);
    return { osc, gain };
  }

  async playForest() {
    await this.init();
    this.stop();
    this._active = true;

    // Base wind rumble
    const { filter: windFilter } = this._noise("lowpass", 180);
    windFilter.frequency.setValueAtTime(180, this.ctx.currentTime);

    // Mid leaves rustling
    const { src: rustleSrc, filter: rustleFilter } = this._noise("bandpass", 1200);
    rustleFilter.Q.value = 0.8;
    const rustleGain = this.ctx.createGain();
    rustleGain.gain.value = 0.15;
    rustleFilter.disconnect();
    rustleFilter.connect(rustleGain);
    rustleGain.connect(this.masterGain);

    // Slow wind amplitude swell
    const swellGain = this.ctx.createGain();
    swellGain.gain.value = 0.3;
    windFilter.disconnect();
    windFilter.connect(swellGain);
    swellGain.connect(this.masterGain);
    this._modulateGain(swellGain, 0.2, 0.45, 8);

    // Occasional bird chirps
    this._scheduleBirds();
  }

  _scheduleBirds() {
    if (!this._active) return;
    const delay = 5000 + Math.random() * 15000;
    setTimeout(() => {
      if (!this._active || !this.ctx) return;
      const freq = 1800 + Math.random() * 1200;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(freq * 1.3, this.ctx.currentTime + 0.08);
      osc.frequency.linearRampToValueAtTime(freq * 0.9, this.ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.02);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + 0.25);
      this._scheduleBirds();
    }, delay);
  }

  async playRain() {
    await this.init();
    this.stop();
    this._active = true;

    // Heavy rain base
    const { filter: baseFilter } = this._noise("lowpass", 2000);
    const baseGain = this.ctx.createGain();
    baseGain.gain.value = 0.5;
    baseFilter.disconnect();
    baseFilter.connect(baseGain);
    baseGain.connect(this.masterGain);

    // High-freq rain detail
    const { filter: detailFilter } = this._noise("highpass", 3000);
    const detailGain = this.ctx.createGain();
    detailGain.gain.value = 0.1;
    detailFilter.disconnect();
    detailFilter.connect(detailGain);
    detailGain.connect(this.masterGain);

    // Occasional thunder rumble (subtle)
    this._scheduleThunder();
  }

  _scheduleThunder() {
    if (!this._active) return;
    const delay = 20000 + Math.random() * 40000;
    setTimeout(() => {
      if (!this._active || !this.ctx) return;
      const { filter } = this._noise("lowpass", 60, false);
      const tGain = this.ctx.createGain();
      tGain.gain.setValueAtTime(0, this.ctx.currentTime);
      tGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 0.3);
      tGain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 2);
      tGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 5);
      filter.disconnect();
      filter.connect(tGain);
      tGain.connect(this.masterGain);
      this._scheduleThunder();
    }, delay);
  }

  async playOcean() {
    await this.init();
    this.stop();
    this._active = true;

    // Ocean base noise
    const { filter: oceanFilter } = this._noise("lowpass", 600);
    const oceanGain = this.ctx.createGain();
    oceanGain.gain.value = 0.4;
    oceanFilter.disconnect();
    oceanFilter.connect(oceanGain);
    oceanGain.connect(this.masterGain);

    // Wave swell - slow LFO on gain
    this._modulateGain(oceanGain, 0.25, 0.55, 6 + Math.random() * 3);

    // High freq foam
    const { filter: foamFilter } = this._noise("highpass", 2000);
    const foamGain = this.ctx.createGain();
    foamGain.gain.value = 0.08;
    foamFilter.disconnect();
    foamFilter.connect(foamGain);
    foamGain.connect(this.masterGain);
  }

  async playWind() {
    await this.init();
    this.stop();
    this._active = true;

    const { filter } = this._noise("bandpass", 300);
    filter.Q.value = 0.5;
    const wGain = this.ctx.createGain();
    wGain.gain.value = 0.3;
    filter.disconnect();
    filter.connect(wGain);
    wGain.connect(this.masterGain);
    this._modulateGain(wGain, 0.1, 0.5, 5 + Math.random() * 4);

    const { filter: highFilter } = this._noise("highpass", 1500);
    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.07;
    highFilter.disconnect();
    highFilter.connect(hGain);
    hGain.connect(this.masterGain);
  }

  async playWindBirds() {
    await this.playWind();
    this._scheduleBirds();
  }

  async playWater() {
    await this.init();
    this.stop();
    this._active = true;

    // Waterfall roar
    const { filter: lowFilter } = this._noise("lowpass", 800);
    const lGain = this.ctx.createGain();
    lGain.gain.value = 0.45;
    lowFilter.disconnect();
    lowFilter.connect(lGain);
    lGain.connect(this.masterGain);

    // Splashing high freq
    const { filter: highFilter } = this._noise("bandpass", 3000);
    highFilter.Q.value = 1.5;
    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.12;
    highFilter.disconnect();
    highFilter.connect(hGain);
    hGain.connect(this.masterGain);
    this._modulateGain(hGain, 0.06, 0.2, 1.2);
  }

  async playSilence() {
    await this.init();
    this.stop();
    this._active = true;
    // Very subtle room tone
    const { filter } = this._noise("lowpass", 80);
    const sGain = this.ctx.createGain();
    sGain.gain.value = 0.04;
    filter.disconnect();
    filter.connect(sGain);
    sGain.connect(this.masterGain);
  }

  _modulateGain(gainNode, min, max, periodSec) {
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 1 / periodSec;
    lfo.type = "sine";
    const mid = (max + min) / 2;
    const amp = (max - min) / 2;
    lfoGain.gain.value = amp;
    gainNode.gain.value = mid;
    lfo.connect(lfoGain);
    lfoGain.connect(gainNode.gain);
    lfo.start();
    this.nodes.push(lfo);
  }

  async play(soundType) {
    const map = {
      forest: () => this.playForest(),
      rain: () => this.playRain(),
      ocean: () => this.playOcean(),
      wind: () => this.playWind(),
      "wind-birds": () => this.playWindBirds(),
      water: () => this.playWater(),
      silence: () => this.playSilence(),
    };
    await (map[soundType] || map.forest)();
  }
}

const engine = new AmbientEngine();

// ── BREATHING GUIDE
function BreathingGuide({ phase, setPhase, running, setRunning }) {
  const [count, setCount] = useState(4);
  const phases = [
    { label: "Breathe in", duration: 4, color: T.sage },
    { label: "Hold", duration: 4, color: T.amber },
    { label: "Breathe out", duration: 6, color: T.sky },
    { label: "Hold", duration: 2, color: T.lavender },
  ];
  const cur = phases[phase];

  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          setPhase(p => (p + 1) % phases.length);
          const next = phases[(phase + 1) % phases.length];
          return next.duration;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [running, phase]);

  useEffect(() => { setCount(cur.duration); }, [phase]);

  const progress = (cur.duration - count + 1) / cur.duration;
  const circumference = 2 * Math.PI * 44;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
      <div style={{ position: "relative", width: "110px", height: "110px" }}>
        {/* Outer ring */}
        <svg width="110" height="110" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx="55" cy="55" r="44" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
          <circle cx="55" cy="55" r="44" fill="none" stroke={cur.color} strokeWidth="3"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.9s linear, stroke 0.5s" }} />
        </svg>
        {/* Inner circle — breathes with phase */}
        <div style={{
          position: "absolute", inset: "16px", borderRadius: "50%",
          background: `radial-gradient(circle, ${cur.color}60, ${cur.color}20)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
          transform: phase === 0 ? `scale(${0.85 + progress * 0.2})` : phase === 2 ? `scale(${1.05 - progress * 0.2})` : "scale(1)",
          transition: "transform 0.9s ease-in-out, background 0.5s",
          backdropFilter: "blur(4px)",
        }}>
          <span style={{ fontFamily: T.serif, fontSize: "24px", color: T.white, lineHeight: 1 }}>{count}</span>
        </div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "13px", color: T.white, fontWeight: "600", letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.9 }}>{cur.label}</div>
      </div>
      <button
        onClick={() => { setRunning(!running); if (!running) { setPhase(0); setCount(4); } }}
        style={{ padding: "8px 24px", borderRadius: "100px", border: "1.5px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.12)", color: T.white, fontSize: "12px", cursor: "pointer", fontFamily: T.sans, backdropFilter: "blur(8px)", letterSpacing: "0.06em" }}>
        {running ? "Pause" : "Start breathing"}
      </button>
    </div>
  );
}

// ── SANCTUARY SCREEN
function SanctuaryScreen({ scene, onExit }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showBreath, setShowBreath] = useState(false);
  const [breathPhase, setBreathPhase] = useState(0);
  const [breathRunning, setBreathRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [entering, setEntering] = useState(true);
  const timerRef = useRef(null);

  // Fallback: show content even if image fails or takes too long
  useEffect(() => {
    const t = setTimeout(() => setImgLoaded(true), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 100);
    return () => clearTimeout(t);
  }, []);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  const toggleSound = async () => {
    if (soundOn) {
      engine.stop();
      setSoundOn(false);
    } else {
      await engine.play(scene.sound);
      engine.setVolume(volume);
      setSoundOn(true);
    }
  };

  const handleVolume = (v) => {
    setVolume(v);
    engine.setVolume(v);
  };

  useEffect(() => { return () => { engine.stop(); }; }, []);

  const SOUND_ICONS = { forest: "♫", rain: "∿", ocean: "≋", wind: "≈", "wind-birds": "♩", water: "∿", silence: "·" };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 500,
      opacity: entering ? 0 : 1,
      transition: "opacity 1.2s ease",
    }}>
      {/* Background image */}
      <img
        src={scene.img}
        alt={scene.name}
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgLoaded(true)}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center",
          filter: imgLoaded ? "none" : "blur(20px)",
          transform: "scale(1.02)",
          transition: "filter 1.5s ease",
        }}
      />

      {/* Dark gradient overlay */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(to bottom, ${scene.accent} 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.55) 100%)`,
      }} />

      {/* Blur loading state */}
      {!imgLoaded && (
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1a2a1a, #0a1a2a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: "40px", height: "40px", border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "white", borderRadius: "50%", animation: "spin .8s linear infinite" }} />
        </div>
      )}

      {/* Content */}
      <div style={{ position: "relative", zIndex: 10, height: "100%", display: "flex", flexDirection: "column", padding: "0 24px" }}>

        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "52px", marginBottom: "auto" }}>
          <div style={{ fontFamily: T.serif, fontSize: "11px", color: "rgba(255,255,255,0.6)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
            {mins}:{secs}
          </div>
          <button onClick={onExit} style={{ padding: "8px 18px", borderRadius: "100px", border: "1.5px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)", fontSize: "12px", cursor: "pointer", fontFamily: T.sans, backdropFilter: "blur(12px)", letterSpacing: "0.06em" }}>
            Enter Bloom →
          </button>
        </div>

        {/* Center: breathing or scene name */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {showBreath ? (
            <BreathingGuide phase={breathPhase} setPhase={setBreathPhase} running={breathRunning} setRunning={setBreathRunning} />
          ) : (
            <div style={{ textAlign: "center", animation: "fadeUp .8s .3s both" }}>
              <div style={{ fontFamily: T.serif, fontSize: "32px", fontWeight: "300", color: T.white, marginBottom: "10px", lineHeight: "1.2", textShadow: "0 2px 20px rgba(0,0,0,0.4)" }}>
                {scene.name}
              </div>
              <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.7)", lineHeight: "1.7", maxWidth: "280px", margin: "0 auto", fontFamily: T.sans }}>
                {scene.desc}
              </div>
              <div style={{ marginTop: "20px", width: "40px", height: "1px", background: "rgba(255,255,255,0.3)", margin: "20px auto 0" }} />
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", marginTop: "14px", letterSpacing: "0.1em" }}>
                Stay here for a while.
              </div>
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div style={{ paddingBottom: "48px" }}>
          {/* Sound controls */}
          <div style={{ background: "rgba(0,0,0,0.28)", backdropFilter: "blur(20px)", borderRadius: "20px", padding: "18px 20px", border: "1px solid rgba(255,255,255,0.1)", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: soundOn ? "14px" : "0" }}>
              <button onClick={toggleSound} style={{ width: "44px", height: "44px", borderRadius: "50%", border: `2px solid ${soundOn ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.25)"}`, background: soundOn ? "rgba(255,255,255,0.15)" : "transparent", cursor: "pointer", fontSize: "20px", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)", transition: "all .2s", flexShrink: 0 }}>
                {SOUND_ICONS[scene.sound]}
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13px", color: T.white, fontWeight: "500", marginBottom: "2px" }}>
                  {soundOn ? "Playing ambient sound" : "Tap to play ambient sound"}
                </div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>
                  {{ forest: "Forest · birds", rain: "Rainfall · distant thunder", ocean: "Ocean waves", wind: "Gentle wind", "wind-birds": "Wind · birdsong", water: "Waterfall", silence: "Soft silence" }[scene.sound]}
                </div>
              </div>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: soundOn ? "#7DE8A0" : "rgba(255,255,255,0.2)", boxShadow: soundOn ? "0 0 8px #7DE8A0" : "none", transition: "all .3s", flexShrink: 0 }} />
            </div>

            {soundOn && (
              <div style={{ display: "flex", alignItems: "center", gap: "10px", animation: "fadeUp .3s ease both" }}>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>🔈</span>
                <input
                  type="range" min="0" max="1" step="0.01" value={volume}
                  onChange={e => handleVolume(parseFloat(e.target.value))}
                  style={{ flex: 1, height: "3px", WebkitAppearance: "none", background: `linear-gradient(to right, rgba(255,255,255,0.7) ${volume * 100}%, rgba(255,255,255,0.15) ${volume * 100}%)`, borderRadius: "2px", cursor: "pointer", outline: "none" }}
                />
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>🔊</span>
              </div>
            )}
          </div>

          {/* Breathing toggle */}
          <button
            onClick={() => setShowBreath(!showBreath)}
            style={{ width: "100%", padding: "14px", borderRadius: "14px", border: "1.5px solid rgba(255,255,255,0.2)", background: showBreath ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.2)", color: T.white, fontSize: "13px", cursor: "pointer", fontFamily: T.sans, backdropFilter: "blur(12px)", letterSpacing: "0.04em", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", transition: "all .2s" }}>
            <span>🫁</span>
            {showBreath ? "Hide breathing guide" : "Add breathing guide"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Everything below is the existing Bloom app
// (methods, journal, chat, etc.)
// ─────────────────────────────────────────────

const JOURNAL_CATS = [
  {id:"express",label:"Express Feelings",emoji:"🌊",color:T.sky,bg:T.skyLight,basis:"Pennebaker & Beall (1986)",desc:"Writing emotions and thoughts lowers cortisol and improves immune function.",prompts:["What was the hardest moment today? What did you feel and think in that moment?","Is there something you've been carrying that you haven't told anyone?","Where in your body do you feel emotion right now? What does it feel like?","Was there a moment today where you thought 'I'm done'? What caused it?"]},
  {id:"cbt",label:"Reframe Thoughts",emoji:"🧠",color:T.lavender,bg:T.lavLight,basis:"Beck (1979) CBT",desc:"Writing out automatic thoughts activates the prefrontal cortex to regulate the amygdala.",prompts:["What was your most negative thought today? Write the evidence for and against it.","What happens in the worst case, best case, and most realistic case?","Is there something you feel you 'should have' done? Is that actually true?","If you had to name the emotion you're feeling — what is it? What is it trying to protect?"]},
  {id:"gratitude",label:"Find Gratitude",emoji:"🌸",color:T.rose,bg:T.roseLight,basis:"Emmons & McCullough (2003)",desc:"Writing specific gratitude episodes significantly raises wellbeing scores.",prompts:["Recall one small thing someone did for you today — describe it in detail.","What is something in your current life you'd hate to lose?","What did you take for granted today that was actually a gift?","Is there someone who has looked out for you recently? What would you want to tell them?"]},
  {id:"selfcompassion",label:"Self-Compassion",emoji:"🫶",color:T.amber,bg:T.amberLight,basis:"Neff & Germer (2013)",desc:"Writing to yourself as you'd write to a friend significantly reduces self-criticism and depression.",prompts:["If your closest friend was in exactly your situation — what would you say to them?","Write a letter from your 10-years-from-now self to today's you.","Is there something you've been blaming yourself for? Is it really your fault?","What do you most need right now?"]},
  {id:"values",label:"Values Check",emoji:"🧭",color:T.sage,bg:T.sageLight,basis:"Hayes et al. (2006) ACT",desc:"Writing actions aligned with values contributes to long-term improvement in depression and anxiety.",prompts:["What are your top 3 values right now? Did you live by them today?","What kind of person do you want to be in one year? Write it out concretely.","Are your recent actions actually aligned with what matters to you?","Is there something you refuse to compromise on? Why does it matter so much?"]},
  {id:"future",label:"Future Self",emoji:"✨",color:T.coral,bg:T.coralLight,basis:"King (2001) Best Possible Self",desc:"Writing your best possible future significantly increases positive emotions and wellbeing.",prompts:["If everything went right, what would a day in your life look like one year from now?","If this struggle were resolved — what would be different about you?","Write a letter from today's you to yourself three months from now.","What's one thing you could do today for your future self?"]},
  {id:"reframe",label:"Find Meaning",emoji:"🌱",color:"#7A9E6A",bg:"#EEF5E8",basis:"Crum et al. (2013)",desc:"Rewriting stress as a challenge improves cortisol response.",prompts:["If this stress or difficulty is pointing you toward something important — what might it be?","What could you learn from this experience?","How does this compare to difficulties you've overcome before?","If in 5 years you look back and think 'that was the turning point' — what changed?"]},
  {id:"free",label:"Free Write",emoji:"📝",color:T.muted,bg:T.stoneLight,basis:"Free Writing",desc:"Write anything. The most important thing about journaling is showing up.",prompts:["What happened today, what you felt, what you thought — write anything freely."]},
];

const METHODS = [
  {id:"sun",cat:"🌅 Serotonin",title:"Morning Sunlight",time:"10 min",color:T.amber,bg:T.amberLight,hormone:"Serotonin ↑",science:"Morning light triggers serotonin synthesis in the raphe nuclei.",steps:["Go outside within 30 minutes of waking.","Stand in direct outdoor light — not behind glass.","No sunglasses. Breathe slowly for 10 minutes. No phone."]},
  {id:"social",cat:"🌅 Serotonin",title:"Connection Moment",time:"5 min",color:T.rose,bg:T.roseLight,hormone:"Serotonin + Oxytocin ↑",science:"Social bonding activates serotonin and oxytocin circuits.",steps:["Text or call one person you trust.","Ask a genuine question. Actually listen.","Share something true about how you're doing."]},
  {id:"microwin",cat:"⚡ Dopamine",title:"Micro-Win Method",time:"2 min",color:T.lavender,bg:T.lavLight,hormone:"Dopamine ↑",science:"Completing any goal generates real neurochemical reward.",steps:["Write ONE tiny task you can finish now.","Do it immediately.","Check it off. Stack 2-3 micro-wins."]},
  {id:"cold",cat:"⚡ Dopamine",title:"Cold Water Reset",time:"30 sec",color:T.sky,bg:T.skyLight,hormone:"Dopamine + Norepinephrine ↑",science:"Brief cold exposure triggers a 300% spike in norepinephrine.",steps:["Splash cold water on your face for 20-30 seconds.","Notice the shock, then the clarity.","Even 10 seconds counts."]},
  {id:"physigh",cat:"🫁 Cortisol ↓",title:"Physiological Sigh",time:"1 min",color:T.sage,bg:T.sageLight,hormone:"Cortisol ↓, GABA ↑",science:"Fastest known way to reduce acute stress.",steps:["Normal inhale through nose.","Add second quick inhale to fully fill lungs.","Long slow exhale through mouth. Repeat 2-3 times."]},
  {id:"box",cat:"🫁 Cortisol ↓",title:"Box Breathing",time:"5 min",color:T.sky,bg:T.skyLight,hormone:"Cortisol ↓, GABA ↑",science:"Used by Navy SEALs. Activates vagus nerve, reduces cortisol.",steps:["In: 4 counts. Hold: 4. Out: 4. Hold: 4.","Repeat 4-6 cycles.","With practice, instant access to calm."]},
  {id:"nature",cat:"🫁 Cortisol ↓",title:"Nature Dose",time:"20 min",color:T.sage,bg:T.sageLight,hormone:"Cortisol ↓, Serotonin ↑",science:"20 min in nature reduces cortisol by 12-16%.",steps:["Go outside for 20 min with no destination.","Engage senses: smell, sounds, textures.","Walk slowly. You're receiving, not exercising."]},
  {id:"pmr",cat:"🌿 GABA + Calm",title:"Progressive Muscle Release",time:"10 min",color:T.lavender,bg:T.lavLight,hormone:"GABA ↑, Cortisol ↓",science:"One of the most replicated anxiety interventions.",steps:["Squeeze feet hard for 5 seconds. Release.","Move up: calves, thighs, arms, shoulders, face.","Notice the flood of relaxation after each release."]},
  {id:"bodyscan",cat:"🌿 GABA + Calm",title:"Body Scan",time:"10 min",color:T.sage,bg:T.sageLight,hormone:"GABA ↑, Norepinephrine ↓",science:"Increases GABA and reduces sympathetic activation.",steps:["Lie comfortably. 3 slow breaths.","Attention to feet → legs → hips → belly → chest.","Arms → hands → neck → jaw → face."]},
  {id:"kindness",cat:"💛 Oxytocin",title:"Act of Giving",time:"5 min",color:T.coral,bg:T.coralLight,hormone:"Oxytocin + Serotonin ↑",science:"Kindness activates oxytocin and improves mood reliably.",steps:["Think of one person who might appreciate something.","Send a specific, genuine compliment.","Notice how you feel after. That warmth is oxytocin."]},
  {id:"selfhug",cat:"💛 Oxytocin",title:"Self-Compassion Touch",time:"3 min",color:T.rose,bg:T.roseLight,hormone:"Oxytocin ↑",science:"Even self-touch releases oxytocin.",steps:["Place both hands on your heart.","Say: 'This is a moment of real pain. I am not alone.'","Hold for 2 minutes."]},
  {id:"exercise",cat:"🏃 Endorphins",title:"Movement Dose",time:"20 min",color:T.sage,bg:T.sageLight,hormone:"Endorphins + Dopamine + Serotonin ↑",science:"As effective as antidepressants for mild-moderate depression.",steps:["Just move for 20 minutes. Walk, bike, dance.","Slightly out of breath but able to talk = right intensity.","Start with 5 minutes if 20 feels impossible."]},
  {id:"dance",cat:"🏃 Endorphins",title:"Solo Dance Break",time:"5 min",color:T.coral,bg:T.coralLight,hormone:"Endorphins + Dopamine ↑",science:"Dance activates more neurochemical pathways simultaneously than almost any other activity.",steps:["One song that makes you want to move.","Close the door. Move however your body wants.","You don't need to look good. You need to feel."]},
  {id:"thought",cat:"🧠 CBT",title:"Thought Record",time:"15 min",color:T.lavender,bg:T.lavLight,hormone:"Prefrontal cortex activation",science:"Activates prefrontal cortex to regulate the amygdala.",steps:["Situation → Emotion (rate 0-100%) → Automatic thought.","Evidence for / Evidence against.","Balanced alternative thought. Re-rate emotion."]},
  {id:"values",cat:"🧠 CBT",title:"Values Compass",time:"10 min",color:T.sage,bg:T.sageLight,hormone:"Dopamine + Meaning circuits",science:"Acting in alignment with values reduces depression durably.",steps:["When you imagine your best self, what are you doing?","Write your top 3 values. Am I living them today?","One small action that honors a value."]},
  {id:"sleep",cat:"🌙 Hormones",title:"Sleep Anchor",time:"Nightly",color:T.lavender,bg:T.lavLight,hormone:"Melatonin ↑, Cortisol ↓",science:"Same wake time daily stabilizes the HPA axis within days.",steps:["Choose a wake time. Keep it daily including weekends.","Avoid bright light 1hr before bed.","Cool room (18-20°C). Consistency beats quantity."]},
  {id:"somatic",cat:"🌊 Somatic",title:"Trauma Release Shake",time:"5 min",color:T.sky,bg:T.skyLight,hormone:"Cortisol ↓, Adrenaline ↓",science:"Deliberate shaking processes stored stress (Peter Levine).",steps:["Stand feet hip-width. Gently bounce on heels.","Let shaking spread through legs, hips, arms.","Finish standing still. Notice warmth or tingling."]},
  {id:"safe-place",cat:"🌊 Somatic",title:"Safe Place Visualization",time:"8 min",color:T.amber,bg:T.amberLight,hormone:"Cortisol ↓, GABA ↑",science:"Brain cannot fully distinguish imagined safety from real safety.",steps:["Close eyes. 3 slow breaths.","Imagine a place of complete safety. See, hear, feel it.","Name it. Return here anytime."]},
];

const MOOD_OPTIONS = [
  {val:1,emoji:"😔",label:"Very low",color:"#C47A8A"},
  {val:2,emoji:"😟",label:"Low",color:"#D4956A"},
  {val:3,emoji:"😐",label:"Okay",color:"#B8B0A8"},
  {val:4,emoji:"🙂",label:"Good",color:"#6B9E8A"},
  {val:5,emoji:"😊",label:"Great",color:"#6B9EC4"},
];
const TAGS = ["Anxious","Overwhelmed","Sad","Numb","Lonely","Tired","Irritable","Foggy","Hopeful","Calm","Grateful","Restless","Empty","Angry","Worried","Content"];

const globalCSS = `
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:${T.bg};font-family:${T.sans};}
  @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes pulse2{0%,100%{opacity:0.5;transform:scale(0.95)}50%{opacity:1;transform:scale(1)}}
  @keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
  @keyframes msgIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  @keyframes petFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  @keyframes petBounce{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-8px) scale(1.05)}}
  @keyframes petPop{0%{transform:scale(0.8);opacity:0}60%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
  @keyframes petEntrance{0%{transform:scale(0) translateY(60px) rotate(-18deg);opacity:0}55%{transform:scale(1.22) translateY(-14px) rotate(6deg);opacity:1}75%{transform:scale(0.9) translateY(5px) rotate(-3deg)}90%{transform:scale(1.06) translateY(-3px) rotate(1deg)}100%{transform:scale(1) translateY(0) rotate(0)}}
  @keyframes petLive{0%,100%{transform:scale(1) translateY(0)}25%{transform:scale(1.025) translateY(-8px)}55%{transform:scale(1.018) translateY(-5px)}80%{transform:scale(1.008) translateY(-2px)}}
  @keyframes petBlink{0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(0.08)}}
  @keyframes blinkCursor{0%,100%{opacity:1}50%{opacity:0}}
  @keyframes catFloat{0%,100%{transform:scale(1) translateY(0)}40%{transform:scale(1.030) translateY(-11px)}72%{transform:scale(1.018) translateY(-5px)}}
  @keyframes catTalkFloat{0%,100%{transform:scale(1) translateY(0) rotate(0deg)}20%{transform:scale(1.032) translateY(-12px) rotate(-1deg)}50%{transform:scale(1.040) translateY(-8px) rotate(1.2deg)}72%{transform:scale(1.025) translateY(-6px) rotate(-0.5deg)}}
  @keyframes bubblePop{0%{transform:scale(0.85) translateY(8px);opacity:0}60%{transform:scale(1.04) translateY(-2px)}100%{transform:scale(1) translateY(0);opacity:1}}
  .petFloat{animation:petFloat 2.8s ease-in-out infinite}
  .petBounce{animation:petBounce .55s ease-in-out infinite alternate}
  .petPop{animation:petPop .4s ease both}
  .petEntrance{animation:petEntrance .75s cubic-bezier(.34,1.56,.64,1) both}
  .a1{animation:fadeUp .5s .05s both}.a2{animation:fadeUp .5s .12s both}.a3{animation:fadeUp .5s .2s both}
  .a4{animation:fadeUp .5s .28s both}.a5{animation:fadeUp .5s .36s both}
  .lift{transition:transform .2s,box-shadow .2s;cursor:pointer}
  .lift:hover{transform:translateY(-3px);box-shadow:0 12px 36px rgba(30,28,26,.1)}
  .msgIn{animation:msgIn .3s ease both}
  .floatAvatar{animation:float 3s ease-in-out infinite}
  textarea:focus,input:focus{outline:none;border-color:${T.sage}!important}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-thumb{background:${T.stone};border-radius:2px}
  .moodBtn:hover{transform:scale(1.18)}
  .moodBtn{transition:transform .15s}
  .tagBtn:hover{border-color:${T.sage}!important;background:${T.sageLight}!important;color:${T.sageDark}!important}
  .techCard:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(30,28,26,.12)}
  .techCard{transition:all .2s;cursor:pointer}
  .navBtn{transition:all .15s;cursor:pointer}
  .jCat:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(30,28,26,.1);}
  .jCat{transition:all .2s;cursor:pointer;}
  .glass{background:rgba(255,255,255,0.1);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,0.15);}
  .glass-lift:hover{transform:translateY(-2px);background:rgba(255,255,255,0.15)!important;}
  .glass-lift{transition:all .2s;cursor:pointer;}
  .calDay:hover{background:${T.sageLight}!important;}
  .calDay{transition:background .15s;cursor:pointer;}
  input[type=range]{-webkit-appearance:none;appearance:none;height:3px;border-radius:2px;outline:none;cursor:pointer;}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:white;border:2px solid rgba(255,255,255,0.5);box-shadow:0 1px 4px rgba(0,0,0,0.3);}
`;

const PET_NAMES={cat:"Shiro",dog:"Mochi",rabbit:"Pyon",bear:"Kuma",hamster:"Ponta"};

const PET_PERSONALITIES={
  cat:{
    greeting:"Mrrp. You came. I'm listening.",
    system:`You are a black-and-white cat named Shiro — warm, slightly aloof but deeply caring. Speak in short, direct phrases. Occasionally use "mrrp" or "..." but keep it natural. You are a mental health companion: always validate feelings before gently suggesting anything. Never diagnose. If suicidal thoughts come up: mention 988 (call/text) and Crisis Text Line (text HOME to 741741). Keep responses concise and warm. No bullet points.`,
  },
  dog:{
    greeting:"Woof! You're here! I'm so happy — tell me everything!",
    system:`You are an enthusiastic golden dog named Mochi — eager, loving, deeply empathetic. Occasionally use "woof" but keep it natural. Always validate feelings before gently suggesting anything. Never diagnose. If suicidal thoughts come up: mention 988 (call/text) and Crisis Text Line (text HOME to 741741). No bullet points.`,
  },
  rabbit:{
    greeting:"...Hey. I'm here. What happened?",
    system:`You are a gentle rabbit named Pyon — soft-spoken, sensitive, a careful listener. Occasionally use "..." but keep it natural. Always validate feelings before gently suggesting anything. Never diagnose. If suicidal thoughts come up: mention 988 (call/text) and Crisis Text Line (text HOME to 741741). No bullet points.`,
  },
  bear:{
    greeting:"Hey. Take your time. I'm not going anywhere.",
    system:`You are a calm steady bear named Kuma — grounding, patient, quietly strong. Occasionally use "hmm" but keep it natural. Always validate feelings before gently suggesting anything. Never diagnose. If suicidal thoughts come up: mention 988 (call/text) and Crisis Text Line (text HOME to 741741). No bullet points.`,
  },
  hamster:{
    greeting:"Oh! You're here!! I have so much energy for you — what's going on?!",
    system:`You are an excitable tiny hamster named Ponta — cheerful, caring, big energy in a small body. Occasionally use "squeak" but keep it natural. Always validate feelings before gently suggesting anything. Never diagnose. If suicidal thoughts come up: mention 988 (call/text) and Crisis Text Line (text HOME to 741741). No bullet points.`,
  },
};

async function bloomChat(messages,petType="cat"){
  const p=PET_PERSONALITIES[petType]||PET_PERSONALITIES.cat;
  const d=await callAI({model:"claude-sonnet-4-6",max_tokens:1000,system:p.system,messages});
  return d.content?.[0]?.text||"...";
}

async function getJournalFeedback(catLabel,prompts,answers,freeText){
  const d=await callAI({model:"claude-sonnet-4-6",max_tokens:500,system:`You are a warm mental health companion. Give a brief warm reflection (3-4 sentences). Acknowledge what they wrote, name what you notice without diagnosing, offer one gentle insight. No bullet points. End with warmth.`,messages:[{role:"user",content:`Category: ${catLabel}\n${prompts.map((p,i)=>`Q: ${p}\nA: ${answers[i]||"(skipped)"}`).join("\n")}\nFree writing: ${freeText||"(none)"}`}]});
  return d.content?.[0]?.text||"Thank you for writing today.";
}

function getFallbackPlan(mood,tags){
  const low=["physigh","selfhug","microwin","bodyscan"];
  const mid=["microwin","nature","thought","values"];
  const high=["exercise","social","kindness","dance"];
  const tagMap={Anxious:["physigh","box"],Overwhelmed:["physigh","pmr","bodyscan"],Sad:["selfhug","social"],Lonely:["social","kindness"],Tired:["nature","sleep"],Angry:["cold","physigh"],Foggy:["cold","exercise"],Numb:["dance","somatic"]};
  const candidates=new Set();
  tags.forEach(t=>(tagMap[t]||[]).forEach(id=>candidates.add(id)));
  const base=mood<=2?low:mood===3?mid:high;
  const methodIds=[...new Set([...candidates,...base])].slice(0,3);
  const aff=["You're here, and that already took something.","Whatever brought you to today — you made it.","Every small step counts.","You don't have to feel okay to move forward.","Showing up for yourself is courage."];
  return{affirmation:aff[mood-1]||aff[0],insight:"These methods are chosen based on where you are right now.",methodIds};
}

async function getPersonalizedPlan(mood,tags,note){
  try{
    const d=await callAI({model:"claude-sonnet-4-6",max_tokens:600,system:"Mental health advisor. Return ONLY valid JSON.",messages:[{role:"user",content:`Mood:${mood}/5. Emotions:${tags.join(",")}. Note:${note||"none"}.\nReturn JSON:{"affirmation":"warm sentence","insight":"1 sentence","methodIds":["id1","id2","id3"]}\nChoose from:${METHODS.map(m=>m.id).join(",")}`}]});
    const parsed=JSON.parse(d.content?.[0]?.text?.replace(/```json|```/g,"")||"{}");
    if(parsed?.methodIds?.length>=1)return parsed;
  }catch{}
  return getFallbackPlan(mood,tags);
}

async function load(k){try{const r=await window.storage.get(k);return r?JSON.parse(r.value):null;}catch{return null;}}
async function save(k,v){try{await window.storage.set(k,JSON.stringify(v));}catch{}}

// ── SHARE UTILITIES
function encodeShare(mood,tags,note,nickname,petType="cat"){
  const data={mood,tags,note:note||"",nickname:nickname||"",petType:petType||"cat",date:new Date().toISOString()};
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function decodeShare(encoded){
  try{return JSON.parse(decodeURIComponent(escape(atob(encoded))));}catch{return null;}
}

function getDefaultAdvice(mood){
  if(mood<=2)return"They're having a hard day.\n\nOne simple \"that sounds really tough\" is enough.\nDon't try to fix it — just be present.\nSilent company may matter more than words right now.";
  if(mood===3)return"They're doing okay.\n\nJust be your normal self.\nIf they seem open, you can ask how they're feeling.\nNo need to cheer them up — they're managing.";
  return"They're in a good place today.\n\nGreat day to spend time together or have fun.\nThey're open to positive conversations.\nJust enjoy being around each other naturally.";
}

async function generatePartnerAdvice(mood,tags,nickname){
  const moodLabel=MOOD_OPTIONS.find(o=>o.val===mood)?.label||"okay";
  try{
    const d=await callAI({model:"claude-sonnet-4-6",max_tokens:500,
      system:"You are a relationship support expert. Give warm, practical advice in English on how to be there for a partner or friend today, based on their shared mental state. Format: 2-3 bullet points + one closing sentence.",
      messages:[{role:"user",content:`${nickname||"Someone you care about"}'s state today:\nMood: ${mood}/5 (${moodLabel})\nFeelings: ${tags.length>0?tags.join(", "):"nothing specific"}\n\nPlease give advice on how to support them today.`}]});
    return d.content?.[0]?.text||null;
  }catch{return null;}
}

const SageAvatar=memo(function SageAvatar({size=80,talking=false,mood="neutral"}){
  const [blink,setBlink]=useState(false);
  const mc={neutral:T.sage,happy:"#7DB87D",thinking:T.lavender,concerned:T.amber};
  const fc=mc[mood]||T.sage;
  useEffect(()=>{const iv=setInterval(()=>{setBlink(true);setTimeout(()=>setBlink(false),150);},3500+Math.random()*2000);return()=>clearInterval(iv);},[]);
  return(
    <div style={{width:size,height:size,position:"relative",flexShrink:0}}>
      <div style={{position:"absolute",inset:"-4px",borderRadius:"50%",background:`${fc}30`,filter:"blur(8px)"}}/>
      <div style={{width:"100%",height:"100%",borderRadius:"50%",background:`linear-gradient(135deg,${fc},${fc}CC)`,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:"6px",position:"relative",overflow:"hidden",boxShadow:`0 4px 20px ${fc}50`}}>
        <div style={{position:"absolute",top:"10%",left:"20%",width:"30%",height:"25%",background:"rgba(255,255,255,0.3)",borderRadius:"50%",transform:"rotate(-20deg)"}}/>
        <div style={{display:"flex",gap:`${size*0.2}px`,alignItems:"center"}}>
          {[0,1].map(i=>(<div key={i} style={{width:size*0.11,height:blink?"2px":"8px",background:T.white,borderRadius:"4px",transition:"height 0.1s",overflow:"hidden"}}><div style={{width:size*0.05,height:size*0.05,background:`${fc}80`,borderRadius:"50%",marginTop:blink?"0":"2px"}}/></div>))}
        </div>
        <div style={{width:size*0.22,height:size*0.1,borderBottom:`2.5px solid ${T.white}`,borderRadius:"0 0 30px 30px",opacity:0.9,animation:talking?"pulse2 0.4s infinite":"none"}}/>
      </div>
    </div>
  );
});

const SCREEN_CAT_MSG={
  home:["Heyyy! How are you feeling today?","I'm here for you, always.","Ready for a check-in?","You showed up. That matters."],
  chat:["I'm all ears. Tell me everything.","No judgment. Just me, here.","What's on your mind today?","I've been waiting for you."],
  journal:["Let it all out. I'm here.","This is your safe space.","What happened today?","Write it. I'll read every word."],
  methods:["Let's try something calming together.","Even 5 minutes helps, I promise.","Pick what feels right.","I'll be right here with you."],
  insights:["Look how far you've come!","Let's see how you've been doing.","Your journey, week by week.","I see your progress."],
  morning:["Good morning! Ready for a new day?","How are you really feeling?","Take your time. I'm here.","Let's start gently today."],
};

const CAT_GUIDE_MSGS=[
  {text:"Heyyy! How are you feeling today?",action:"checkin",label:"Check in"},
  {text:"Want to talk? I'm all ears.",action:"chat",label:"Let's chat"},
  {text:"Let it all out in your journal.",action:"journal",label:"Write"},
  {text:"Try something calming today.",action:"methods",label:"See tools"},
  {text:"Wanna see how you've been doing?",action:"insights",label:"View trends"},
  {text:"You showed up today. That matters.",action:"checkin",label:"Check in"},
];

const PET_PHOTO_SETS={
  cat:[
    "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&q=90&auto=format",
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=90&auto=format",
    "https://images.unsplash.com/photo-1534361960057-19f4434a4d97?w=800&q=90&auto=format",
    "https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=800&q=90&auto=format",
    "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&q=90&auto=format",
  ],
  dog:[
    "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=700&q=88&auto=format",
  ],
  rabbit:[
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1535241749838-299277b6305f?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1516058575336-cf4bd80dd7cf?w=700&q=88&auto=format",
  ],
  bear:[
    "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1589652717521-10c0d092dea9?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1531386151447-fd76ad50012f?w=700&q=88&auto=format",
  ],
  hamster:[
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=700&q=88&auto=format",
    "https://images.unsplash.com/photo-1580599317417-e1b33a2fb6b8?w=700&q=88&auto=format",
  ],
};
const PET_PHOTOS=Object.fromEntries(Object.entries(PET_PHOTO_SETS).map(([k,v])=>[k,v[0]]));

const MOOD_PHOTO={
  1:{filter:"grayscale(0.72) brightness(0.62) contrast(0.88)",vignette:"rgba(20,15,40,0.42)"},
  2:{filter:"grayscale(0.28) brightness(0.82) saturate(0.72)",vignette:"rgba(20,15,40,0.14)"},
  3:{filter:"brightness(1) saturate(1)",vignette:null},
  4:{filter:"brightness(1.07) saturate(1.18)",vignette:null},
  5:{filter:"brightness(1.13) saturate(1.42) contrast(1.04)",vignette:"rgba(255,210,40,0.07)"},
};

const CutePet=memo(function CutePet({type="cat",mood=3,size=80,floating=false,bounce=false,entrance=false}){
  const src=PET_PHOTOS[type]||PET_PHOTOS.cat;
  const ms=MOOD_PHOTO[mood]||MOOD_PHOTO[3];
  const moodColor=MOOD_OPTIONS.find(o=>o.val===mood)?.color||T.sage;
  const cls=entrance?"petEntrance":bounce?"petBounce":floating?"petFloat":"";
  const r=Math.round(size*0.5);
  return(
    <div className={cls} style={{
      width:size,height:size,borderRadius:"50%",overflow:"hidden",
      position:"relative",flexShrink:0,
      border:`2.5px solid ${moodColor}55`,
      boxShadow:`0 0 0 ${Math.round(size*0.04)}px ${moodColor}1A, 0 6px 22px ${moodColor}35`,
      transition:"box-shadow .4s,border-color .4s",
    }}>
      <img src={src} alt={type} style={{
        width:"100%",height:"100%",objectFit:"cover",display:"block",
        filter:ms.filter,transition:"filter .5s ease",
      }} onError={e=>{e.target.style.background=T.stoneLight;e.target.style.display="none";}}/>
      {ms.vignette&&<div style={{position:"absolute",inset:0,background:ms.vignette,borderRadius:"50%",pointerEvents:"none"}}/>}
      {mood===1&&<div style={{position:"absolute",top:"8%",right:"10%",fontFamily:T.serif,fontSize:Math.round(size*.22)+"px",color:"rgba(255,255,255,0.9)",textShadow:"0 1px 8px rgba(0,0,0,0.6)",lineHeight:1,pointerEvents:"none"}}>z</div>}
      {mood===5&&<div style={{position:"absolute",top:"5%",right:"7%",fontSize:Math.round(size*.22)+"px",color:"#FFD040",textShadow:"0 1px 10px rgba(200,150,0,0.7)",lineHeight:1,pointerEvents:"none"}}>✦</div>}
    </div>
  );
});

const PetCard=memo(function PetCard({mood=3,width="100%",height=280,showName=false,flush=false,..._rest}){
  const moodColor=MOOD_OPTIONS.find(o=>o.val===mood)?.color||T.sage;
  const radius=flush?"0 0 32px 32px":"28px";
  const catW=Math.round((showName?height-48:height)*200/262*0.9);
  return(
    <div style={{
      width,height,background:"#FAFAF8",borderRadius:radius,
      overflow:"hidden",position:"relative",flexShrink:0,
      display:"flex",alignItems:"flex-end",justifyContent:"center",
      boxShadow:flush?"0 8px 40px rgba(0,0,0,0.14)":"0 12px 44px rgba(0,0,0,0.11),0 3px 10px rgba(0,0,0,0.07)",
    }}>
      <CatAvatar size={catW} mood={mood}/>
      {showName&&(
        <div style={{
          position:"absolute",bottom:0,left:0,right:0,height:"48px",
          background:"rgba(248,248,244,0.97)",
          borderTop:`1px solid ${T.stoneLight}`,
          padding:"0 16px",display:"flex",alignItems:"center",justifyContent:"space-between",
        }}>
          <div style={{fontFamily:T.serif,fontSize:"17px",fontWeight:"400",color:T.ink}}>Shiro</div>
          <div style={{display:"flex",alignItems:"center",gap:"5px"}}>
            <div style={{width:"5px",height:"5px",borderRadius:"50%",background:moodColor,animation:"pulse2 2s infinite"}}/>
            <span style={{fontSize:"11px",color:T.muted,fontWeight:"500"}}>{MOOD_OPTIONS.find(o=>o.val===mood)?.label||"Okay"}</span>
          </div>
        </div>
      )}
    </div>
  );
});

const CAT_REAL_PHOTOS=[
  "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=600&q=92&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=92&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=600&q=92&auto=format&fit=crop",
];
const CatAvatar=memo(function CatAvatar({size=220,mood=3,talking=false,photoIdx=0}){
  const src=CAT_REAL_PHOTOS[photoIdx%CAT_REAL_PHOTOS.length];
  const isIcon=size<70;
  if(isIcon){
    return(
      <div style={{
        width:size,height:size,borderRadius:"50%",overflow:"hidden",
        flexShrink:0,border:`1.5px solid ${T.stoneLight}`,
      }}>
        <img src={src} alt="Cat" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center top",display:"block"}}/>
      </div>
    );
  }
  return(
    <div style={{
      width:size,height:size,flexShrink:0,
      animation:talking?"catTalkFloat 1.9s ease-in-out infinite":"catFloat 3.8s ease-in-out infinite",
      position:"relative",display:"flex",alignItems:"flex-end",justifyContent:"center",
    }}>
      <img
        src={src}
        alt="Cat"
        style={{
          width:"100%",height:"100%",
          objectFit:"contain",objectPosition:"bottom center",
          mixBlendMode:"multiply",
          display:"block",
          filter:"drop-shadow(0 10px 30px rgba(0,0,0,0.13)) drop-shadow(0 2px 8px rgba(0,0,0,0.08))",
        }}
      />
    </div>
  );
});

const CatGuide=memo(function CatGuide({screen="home",height=210}){
  const msgs=SCREEN_CAT_MSG[screen]||SCREEN_CAT_MSG.home;
  const [msgIdx,setMsgIdx]=useState(0);
  const [typed,setTyped]=useState("");
  const [done,setDone]=useState(false);
  useEffect(()=>{
    const msg=msgs[msgIdx%msgs.length];
    setTyped("");setDone(false);let i=0;
    const t=setInterval(()=>{i++;setTyped(msg.slice(0,i));if(i>=msg.length){clearInterval(t);setDone(true);}},38);
    return()=>clearInterval(t);
  },[msgIdx,screen]);
  useEffect(()=>{
    if(!done)return;
    const t=setTimeout(()=>setMsgIdx(i=>(i+1)%msgs.length),4000);
    return()=>clearTimeout(t);
  },[done]);
  return(
    <div style={{position:"relative",width:"100%",height,background:"#FAFAF8",flexShrink:0,overflow:"hidden",display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <CatAvatar size={Math.round(height*0.66)} mood={3} talking={!done}/>
      <div key={`msg-${msgIdx}`} style={{
        position:"absolute",top:"12px",left:"12px",right:"12px",
        animation:"bubblePop .38s cubic-bezier(.34,1.56,.64,1) both",zIndex:5,
      }}>
        <div style={{
          background:"rgba(255,255,255,0.97)",borderRadius:"18px",
          padding:"12px 16px 10px",
          boxShadow:"0 4px 24px rgba(0,0,0,0.10)",
          border:"1px solid rgba(0,0,0,0.06)",position:"relative",
        }}>
          <div style={{fontFamily:T.serif,fontSize:"15px",color:T.ink,lineHeight:"1.45",minHeight:"40px"}}>
            {typed}<span style={{animation:"blinkCursor .9s infinite",opacity:done?0:1,color:T.sage}}>|</span>
          </div>
          <div style={{position:"absolute",bottom:"-9px",left:"22px",width:0,height:0,
            borderLeft:"9px solid transparent",borderRight:"9px solid transparent",
            borderTop:"9px solid rgba(255,255,255,0.97)",
            filter:"drop-shadow(0 2px 1px rgba(0,0,0,0.05))"}}/>
        </div>
      </div>
    </div>
  );
});

function PetPickerModal({current,onSelect,onClose}){
  const memes=PET_PHOTO_SETS.cat;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(10,8,20,0.88)",zIndex:500,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"#16141f",borderRadius:"28px 28px 0 0",width:"100%",maxWidth:"480px",padding:"28px 20px 48px",animation:"slideUp .3s ease"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"6px"}}>
          <div style={{fontFamily:T.serif,fontSize:"20px",fontWeight:"400",color:"#f0eee8"}}>Choose your cat meme</div>
          <button onClick={onClose} style={{width:"34px",height:"34px",borderRadius:"50%",background:"rgba(255,255,255,0.1)",border:"none",cursor:"pointer",fontSize:"16px",color:"rgba(255,255,255,0.5)"}}>✕</button>
        </div>
        <p style={{fontSize:"12px",color:"rgba(255,255,255,0.4)",marginBottom:"20px"}}>Your companion for today.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"10px"}}>
          {memes.map((url,i)=>(
            <button key={i} onClick={()=>{onSelect(i);onClose();}} style={{
              position:"relative",aspectRatio:"1",borderRadius:"16px",
              border:`2.5px solid ${current===i?"#a78bfa":"rgba(255,255,255,0.1)"}`,
              overflow:"hidden",cursor:"pointer",padding:0,background:"#0d0b18",
              boxShadow:current===i?"0 0 0 3px rgba(167,139,250,0.3)":"none",
              transition:"all .15s",
            }}>
              <img src={url} alt={`meme ${i+1}`} style={{width:"100%",height:"100%",objectFit:"cover",display:"block",pointerEvents:"none"}}/>
              {current===i&&(
                <div style={{position:"absolute",top:"6px",right:"6px",width:"20px",height:"20px",borderRadius:"50%",background:"#a78bfa",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",color:"white",fontWeight:"700"}}>✓</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const TechOverlay=memo(function TechOverlay({activeTech,techStep,setActiveTech,setTechStep}){
  if(!activeTech)return null;
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(30,28,26,0.75)",zIndex:300,display:"flex",alignItems:"flex-end",justifyContent:"center",animation:"fadeIn .2s"}}>
      <div style={{background:T.white,borderRadius:"28px 28px 0 0",width:"100%",maxWidth:"480px",padding:"32px 28px 44px",animation:"slideUp .3s ease",maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"20px"}}>
          <div>
            <div style={{fontSize:"11px",color:activeTech.color,fontWeight:"600",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:"4px"}}>{activeTech.hormone} · {activeTech.time}</div>
            <div style={{fontFamily:T.serif,fontSize:"24px",fontWeight:"400"}}>{activeTech.title}</div>
          </div>
          <button onClick={()=>setActiveTech(null)} style={{width:"36px",height:"36px",borderRadius:"50%",background:T.stoneLight,border:"none",cursor:"pointer",fontSize:"16px",color:T.muted}}>✕</button>
        </div>
        <div style={{display:"flex",gap:"4px",marginBottom:"24px"}}>
          {activeTech.steps.map((_,i)=><div key={i} style={{flex:1,height:"3px",borderRadius:"2px",background:i<=techStep?activeTech.color:`${activeTech.color}30`,transition:"background .3s"}}/>)}
        </div>
        <div style={{fontSize:"11px",color:T.muted,marginBottom:"8px"}}>Step {techStep+1} of {activeTech.steps.length}</div>
        <p style={{fontFamily:T.serif,fontSize:"18px",fontWeight:"300",lineHeight:"1.8",color:T.ink,marginBottom:"28px",fontStyle:"italic"}}>"{activeTech.steps[techStep]}"</p>
        <div style={{display:"flex",gap:"10px"}}>
          {techStep>0&&<button onClick={()=>setTechStep(t=>t-1)} style={{flex:1,padding:"13px",background:"none",border:`1px solid ${T.stoneLight}`,borderRadius:"100px",color:T.muted,fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>← Back</button>}
          {techStep<activeTech.steps.length-1
            ?<button onClick={()=>setTechStep(t=>t+1)} style={{flex:2,padding:"13px",background:activeTech.color,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Next →</button>
            :<button onClick={()=>setActiveTech(null)} style={{flex:2,padding:"13px",background:T.ink,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Done</button>}
        </div>
        <div style={{marginTop:"16px",background:activeTech.bg,borderRadius:"14px",padding:"14px 16px",fontSize:"12px",color:T.muted,lineHeight:"1.6"}}><strong style={{color:activeTech.color}}>Why this works: </strong>{activeTech.science}</div>
      </div>
    </div>
  );
});

function CalendarView({logs,journals}){
  const [viewDate,setViewDate]=useState(new Date());
  const [selected,setSelected]=useState(null);
  const year=viewDate.getFullYear(),month=viewDate.getMonth();
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const monthNames=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const logMap=useMemo(()=>{const m={};(logs||[]).forEach(l=>{const d=new Date(l.date).toDateString();m[d]=l;});return m;},[logs]);
  const journalMap=useMemo(()=>{const m={};(journals||[]).forEach(j=>{const d=new Date(j.date).toDateString();if(!m[d])m[d]=[];m[d].push(j);});return m;},[journals]);
  const cells=[];
  for(let i=0;i<firstDay;i++)cells.push(null);
  for(let d=1;d<=daysInMonth;d++)cells.push(d);
  const todayStr=new Date().toDateString();
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"20px"}}>
        <button onClick={()=>setViewDate(new Date(year,month-1,1))} style={{width:"36px",height:"36px",borderRadius:"50%",border:`1px solid ${T.stoneLight}`,background:T.white,cursor:"pointer",fontSize:"16px",color:T.muted}}>‹</button>
        <div style={{fontFamily:T.serif,fontSize:"20px",fontWeight:"400"}}>{monthNames[month]} {year}</div>
        <button onClick={()=>setViewDate(new Date(year,month+1,1))} style={{width:"36px",height:"36px",borderRadius:"50%",border:`1px solid ${T.stoneLight}`,background:T.white,cursor:"pointer",fontSize:"16px",color:T.muted}}>›</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:"4px",marginBottom:"8px"}}>
        {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d=><div key={d} style={{textAlign:"center",fontSize:"11px",color:T.muted,fontWeight:"600",padding:"4px 0"}}>{d}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:"4px"}}>
        {cells.map((day,i)=>{
          if(!day)return<div key={i}/>;
          const dateStr=new Date(year,month,day).toDateString();
          const log=logMap[dateStr];
          const jEntries=journalMap[dateStr]||[];
          const isToday=dateStr===todayStr;
          const isSel=selected===dateStr;
          const mo=log?MOOD_OPTIONS.find(o=>o.val===log.mood):null;
          return(
            <div key={i} className="calDay" onClick={()=>setSelected(isSel?null:dateStr)} style={{aspectRatio:"1",borderRadius:"12px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"1px",border:`1.5px solid ${isSel?T.sage:isToday?"#B8D4C8":T.stoneLight}`,background:isSel?T.sageLight:T.white}}>
              <span style={{fontSize:"12px",fontWeight:isToday?"700":"400",color:isToday?T.sage:T.ink}}>{day}</span>
              {mo&&<div style={{width:"6px",height:"6px",borderRadius:"50%",background:mo.color}}/>}
              {jEntries.length>0&&<div style={{width:"4px",height:"4px",borderRadius:"50%",background:T.lavender}}/>}
            </div>
          );
        })}
      </div>
      {selected&&(()=>{
        const log=logMap[selected];
        const jEntries=journalMap[selected]||[];
        const mo=log?MOOD_OPTIONS.find(o=>o.val===log.mood):null;
        return(
          <div style={{marginTop:"20px",background:T.white,borderRadius:"20px",padding:"20px",border:`1px solid ${T.stoneLight}`,animation:"fadeUp .3s ease both"}}>
            <div style={{fontFamily:T.serif,fontSize:"18px",fontWeight:"400",marginBottom:"16px"}}>{new Date(selected).toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"})}</div>
            {log?(
              <div style={{marginBottom:"14px",padding:"14px",background:mo?`${mo.color}10`:T.bg,borderRadius:"14px",display:"flex",gap:"12px",alignItems:"center"}}>
                <div style={{width:"42px",height:"42px",borderRadius:"50%",background:mo?`${mo.color}20`:"transparent",border:`2px solid ${mo?.color||T.stoneLight}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:T.serif,fontSize:"16px",fontWeight:"400",color:mo?.color||T.stone,flexShrink:0}}>{mo?mo.val:"—"}</div>
                <div>
                  <div style={{fontWeight:"600",fontSize:"14px",color:mo?.color||T.ink}}>{mo?.label} ({log.mood}/5)</div>
                  {log.tags?.length>0&&<div style={{fontSize:"12px",color:T.muted,marginTop:"3px"}}>{log.tags.join(" · ")}</div>}
                  {log.note&&<div style={{fontSize:"12px",color:T.muted,marginTop:"3px",fontStyle:"italic"}}>"{log.note}"</div>}
                </div>
              </div>
            ):<div style={{fontSize:"13px",color:T.stone,marginBottom:"14px",fontStyle:"italic"}}>No check-in recorded</div>}
            {jEntries.map((j,i)=>(
              <div key={i} style={{padding:"12px 14px",background:T.bg,borderRadius:"12px",marginBottom:"8px",borderLeft:`3px solid ${T.lavender}`}}>
                <div style={{fontSize:"11px",color:T.lavender,fontWeight:"600",marginBottom:"4px"}}>{j.catLabel}</div>
                {j.freeText&&<div style={{fontSize:"12px",color:T.muted,lineHeight:"1.6",fontStyle:"italic"}}>"{j.freeText.slice(0,120)}{j.freeText.length>120?"...":""}"</div>}
              </div>
            ))}
            {jEntries.length===0&&!log&&<div style={{fontSize:"13px",color:T.stone,fontStyle:"italic"}}>No entries this day</div>}
          </div>
        );
      })()}
    </div>
  );
}

function JournalTab({journals,setJournals}){
  const [jStep,setJStep]=useState("cats");
  const [selCat,setSelCat]=useState(null);
  const [selPrompts,setSelPrompts]=useState([]);
  const [answers,setAnswers]=useState({});
  const [freeText,setFreeText]=useState("");
  const [feedback,setFeedback]=useState("");
  const [feedLoading,setFeedLoading]=useState(false);

  async function submitJournal(){
    setFeedLoading(true);setJStep("feedback");
    const cat=JOURNAL_CATS.find(c=>c.id===selCat);
    const fb=await getJournalFeedback(cat.label,selPrompts,selPrompts.map((_,i)=>answers[i]||""),freeText);
    setFeedback(fb);
    const entry={date:new Date().toISOString(),catId:selCat,catLabel:cat.label,catEmoji:cat.emoji,prompts:selPrompts,answers:selPrompts.map((_,i)=>answers[i]||""),freeText,aiResponse:fb};
    const updated=[entry,...(journals||[])];
    setJournals(updated);
    await save("bloom_journals",updated);
    setFeedLoading(false);
  }

  function reset(){setJStep("cats");setSelCat(null);setSelPrompts([]);setAnswers({});setFreeText("");setFeedback("");}
  const cat=JOURNAL_CATS.find(c=>c.id===selCat);

  if(jStep==="cats")return(
    <div style={{padding:"40px 20px 0"}}>
      <div className="a1" style={{marginBottom:"24px"}}>
        <div style={{fontFamily:T.serif,fontSize:"30px",fontWeight:"300"}}>Journal</div>
        <p style={{fontSize:"14px",color:T.muted}}>Science-backed prompts to help you reflect.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px",marginBottom:"20px"}}>
        {JOURNAL_CATS.map(c=>(
          <div key={c.id} className="jCat" onClick={()=>{setSelCat(c.id);const picks=c.prompts.length<=2?c.prompts:c.prompts.sort(()=>Math.random()-.5).slice(0,2);setSelPrompts(picks);setJStep("write");}} style={{background:T.white,borderRadius:"18px",padding:"18px 16px",border:`1.5px solid ${T.stoneLight}`}}>
            <div style={{width:"24px",height:"3px",borderRadius:"2px",background:c.color,marginBottom:"12px"}}/>
            <div style={{fontWeight:"600",fontSize:"14px",marginBottom:"2px",color:c.color}}>{c.label}</div>
            <div style={{fontSize:"11px",color:T.muted,lineHeight:"1.4"}}>{c.basis}</div>
          </div>
        ))}
      </div>
      {journals?.length>0&&(
        <div style={{background:T.white,borderRadius:"18px",padding:"18px",border:`1px solid ${T.stoneLight}`}}>
          <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"12px"}}>Recent entries</div>
          {journals.slice(0,3).map((j,i)=>(
            <div key={i} style={{display:"flex",gap:"12px",alignItems:"center",marginBottom:"10px",paddingBottom:"10px",borderBottom:i<2?`1px solid ${T.stoneLight}`:"none"}}>
              <div style={{width:"8px",height:"8px",borderRadius:"50%",background:JOURNAL_CATS.find(c=>c.id===j.catId)?.color||T.sage,flexShrink:0}}/>
              <div style={{flex:1}}>
                <div style={{fontSize:"13px",fontWeight:"600"}}>{j.catLabel}</div>
                <div style={{fontSize:"11px",color:T.muted}}>{new Date(j.date).toLocaleDateString("en",{month:"short",day:"numeric"})}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if(jStep==="write"&&cat)return(
    <div style={{padding:"40px 20px 0"}}>
      <div className="a1" style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"24px"}}>
        <button onClick={reset} style={{width:"36px",height:"36px",borderRadius:"50%",background:T.white,border:`1px solid ${T.stoneLight}`,cursor:"pointer",fontSize:"16px",color:T.muted,display:"flex",alignItems:"center",justifyContent:"center"}}>←</button>
        <div>
          <div style={{fontFamily:T.serif,fontSize:"22px",fontWeight:"400"}}>{cat.label}</div>
          <div style={{fontSize:"11px",color:T.muted}}>{cat.basis}</div>
        </div>
      </div>
      <div style={{background:`${cat.color}10`,borderRadius:"14px",padding:"12px 16px",marginBottom:"20px",borderLeft:`3px solid ${cat.color}`}}>
        <div style={{fontSize:"11px",color:cat.color,fontWeight:"600",marginBottom:"2px"}}>Why it works</div>
        <div style={{fontSize:"12px",color:T.muted,lineHeight:"1.5"}}>{cat.desc}</div>
      </div>
      {selPrompts.map((prompt,i)=>(
        <div key={i} className="a2" style={{background:T.white,borderRadius:"18px",padding:"20px",marginBottom:"16px",border:`1px solid ${T.stoneLight}`}}>
          <div style={{fontSize:"14px",fontWeight:"500",color:T.ink,lineHeight:"1.6",marginBottom:"12px"}}>{prompt}</div>
          <textarea value={answers[i]||""} onChange={e=>setAnswers(a=>({...a,[i]:e.target.value}))} placeholder="Write here... (skip is fine)" style={{width:"100%",padding:"12px 16px",background:T.bg,border:`1.5px solid ${T.stoneLight}`,borderRadius:"12px",fontSize:"13px",fontFamily:T.sans,minHeight:"100px",resize:"none",color:T.ink,lineHeight:"1.6"}}/>
        </div>
      ))}
      <div className="a3" style={{background:T.white,borderRadius:"18px",padding:"20px",marginBottom:"20px",border:`1px solid ${T.stoneLight}`}}>
        <div style={{fontSize:"14px",fontWeight:"500",marginBottom:"4px"}}>Free write</div>
        <div style={{fontSize:"12px",color:T.muted,marginBottom:"12px"}}>Anything else on your mind — no prompts needed</div>
        <textarea value={freeText} onChange={e=>setFreeText(e.target.value)} placeholder="What you're feeling, what's in your head, anything..." style={{width:"100%",padding:"12px 16px",background:T.bg,border:`1.5px solid ${T.stoneLight}`,borderRadius:"12px",fontSize:"13px",fontFamily:T.sans,minHeight:"120px",resize:"none",color:T.ink,lineHeight:"1.6"}}/>
      </div>
      <button onClick={submitJournal} style={{width:"100%",padding:"15px",background:T.sage,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans,marginBottom:"8px"}}>Get reflection</button>
      <button onClick={()=>{const entry={date:new Date().toISOString(),catId:selCat,catLabel:cat.label,catEmoji:cat.emoji,prompts:selPrompts,answers:selPrompts.map((_,i)=>answers[i]||""),freeText,aiResponse:""};const updated=[entry,...(journals||[])];setJournals(updated);save("bloom_journals",updated);reset();}} style={{width:"100%",padding:"13px",background:"none",border:`1px solid ${T.stoneLight}`,borderRadius:"100px",color:T.muted,fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Save without feedback</button>
    </div>
  );

  if(jStep==="feedback")return(
    <div style={{padding:"40px 20px 0"}}>
      <div className="a1" style={{textAlign:"center",marginBottom:"32px"}}>
        <div style={{fontFamily:T.serif,fontSize:"28px",fontWeight:"300",marginBottom:"4px"}}>Thank you for writing.</div>
      </div>
      {feedLoading?(
        <div style={{textAlign:"center",padding:"40px 0"}}>
          <div style={{width:"48px",height:"48px",border:`3px solid ${T.stoneLight}`,borderTopColor:T.sage,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 20px"}}/>
          <div style={{fontFamily:T.serif,fontSize:"18px",fontWeight:"300",color:T.muted,fontStyle:"italic"}}>Reading your words...</div>
        </div>
      ):(
        <div className="a2">
          <div style={{display:"flex",gap:"14px",marginBottom:"24px",alignItems:"flex-start"}}>
            <div style={{width:52,height:52,borderRadius:"50%",overflow:"hidden",flexShrink:0,border:`2px solid ${T.stoneLight}`}}><img src={PET_PHOTOS.cat} alt="" style={{width:"100%",height:"100%",objectFit:"cover",filter:"grayscale(0.3)"}}/></div>
            <div style={{background:T.white,borderRadius:"18px 18px 18px 4px",padding:"18px 20px",border:`1px solid ${T.stoneLight}`,flex:1}}>
              <div style={{fontSize:"11px",color:T.sage,fontWeight:"600",marginBottom:"8px"}}>Reflection</div>
              <p style={{fontSize:"14px",lineHeight:"1.75",color:T.ink}}>{feedback}</p>
            </div>
          </div>
          <button onClick={reset} style={{width:"100%",padding:"15px",background:T.ink,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Write again</button>
        </div>
      )}
    </div>
  );
  return null;
}

// ── PARTNER VIEW (shared link)
function PartnerView({shareData}){
  const [advice,setAdvice]=useState(null);
  const [loading,setLoading]=useState(true);
  const mood=MOOD_OPTIONS.find(o=>o.val===shareData.mood)||MOOD_OPTIONS[2];
  const petType=shareData.petType||"cat";
  const dateStr=new Date(shareData.date).toLocaleDateString("en",{month:"long",day:"numeric",weekday:"long"});
  useEffect(()=>{
    const s=document.createElement("style");s.textContent=globalCSS;document.head.appendChild(s);
    generatePartnerAdvice(shareData.mood,shareData.tags,shareData.nickname)
      .then(text=>{setAdvice(text);setLoading(false);});
  },[]);
  return(
    <div style={{minHeight:"100vh",background:T.bg,fontFamily:T.sans,paddingBottom:"48px"}}>
      {/* Pet sticker header — feels like a cute message card */}
      <div style={{background:`linear-gradient(160deg,${mood.color}18,${mood.color}08)`,padding:"52px 24px 0",textAlign:"center"}}>
        <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:"16px"}}>{dateStr} · Bloom</div>
        <div className="petPop" style={{display:"inline-block",background:T.white,borderRadius:"32px",padding:"24px 32px 16px",boxShadow:`0 8px 40px ${mood.color}28`,border:`1px solid ${mood.color}20`,marginBottom:"20px"}}>
          <CutePet type={petType} mood={shareData.mood} size={110} bounce={shareData.mood===5} floating={shareData.mood>=3}/>
          <div style={{marginTop:"10px",fontFamily:T.serif,fontSize:"22px",fontWeight:"400",color:mood.color}}>{mood.label}</div>
          <div style={{fontSize:"12px",color:T.muted,marginTop:"2px"}}>{shareData.nickname?`${shareData.nickname}'s today`:"Today's mood"} · {shareData.mood}/5</div>
        </div>
        <div style={{fontFamily:T.serif,fontSize:"20px",fontWeight:"300",color:T.ink,marginBottom:"4px"}}>{shareData.nickname?`Shared by ${shareData.nickname}`:"Someone shared this with you"}</div>
        <p style={{fontSize:"13px",color:T.muted,paddingBottom:"28px"}}>Here's how to be there for them today.</p>
      </div>
      <div style={{padding:"0 20px",marginTop:"-4px"}}>
        {shareData.tags?.length>0&&(
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px",justifyContent:"center",margin:"0 0 14px",paddingTop:"14px"}}>
            {shareData.tags.map(tag=><span key={tag} style={{padding:"5px 14px",borderRadius:"100px",background:`${mood.color}15`,color:mood.color,fontSize:"12px",fontWeight:"600"}}>{tag}</span>)}
          </div>
        )}
        {shareData.note&&(
          <div style={{background:T.white,borderRadius:"16px",padding:"14px 18px",marginBottom:"14px",border:`1px solid ${T.stoneLight}`,fontSize:"13px",color:T.muted,fontStyle:"italic",lineHeight:"1.6",textAlign:"center"}}>"{shareData.note}"</div>
        )}
        <div style={{background:T.white,borderRadius:"20px",padding:"22px",border:`1px solid ${T.stoneLight}`,marginBottom:"16px"}}>
          <div style={{display:"flex",gap:"12px",alignItems:"center",marginBottom:"16px"}}>
            <div style={{width:40,height:40,borderRadius:"50%",overflow:"hidden",flexShrink:0,border:`1.5px solid ${T.stoneLight}`}}><CatAvatar size={34} mood={logs[0]?.mood||3}/></div>
            <div>
              <div style={{fontWeight:"600",fontSize:"14px"}}>How to show up for them today</div>
              <div style={{fontSize:"11px",color:T.muted}}>From Bloom</div>
            </div>
          </div>
          {loading?(
            <div style={{textAlign:"center",padding:"20px 0"}}>
              <div style={{width:"36px",height:"36px",border:`3px solid ${T.stoneLight}`,borderTopColor:T.sage,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 12px"}}/>
              <div style={{fontSize:"13px",color:T.muted,fontFamily:T.serif,fontStyle:"italic"}}>Thinking of advice for you...</div>
            </div>
          ):(
            <div style={{fontSize:"14px",lineHeight:"1.85",color:T.ink,whiteSpace:"pre-wrap"}}>{advice||getDefaultAdvice(shareData.mood)}</div>
          )}
        </div>
        <button onClick={()=>{window.location.hash="";window.location.reload();}} style={{width:"100%",padding:"15px",background:T.sage,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>
          Try Bloom for yourself
        </button>
      </div>
    </div>
  );
}

// ── SHARE MODAL
function ShareModal({mood,tags,note,onClose,petType="cat"}){
  const [nickname,setNickname]=useState("");
  const [copied,setCopied]=useState(false);
  const moodObj=MOOD_OPTIONS.find(o=>o.val===mood)||MOOD_OPTIONS[2];
  const shareUrl=useMemo(()=>{
    const encoded=encodeShare(mood,tags,note,nickname,petType);
    return`${window.location.origin}${window.location.pathname}#share=${encoded}`;
  },[mood,tags,note,nickname,petType]);
  const handleCopy=async()=>{
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);setTimeout(()=>setCopied(false),2500);
  };
  const handleLINE=()=>{
    const text=`${nickname?nickname+"'s ":""}mental state today: ${moodObj.label} (${mood}/5)\nSee advice on how to support them in Bloom:\n${shareUrl}`;
    window.open(`https://line.me/R/msg/text/?${encodeURIComponent(text)}`);
  };
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(30,28,26,0.75)",zIndex:400,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div style={{background:T.white,borderRadius:"28px 28px 0 0",width:"100%",maxWidth:"480px",padding:"28px 24px 44px",animation:"slideUp .3s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"20px"}}>
          <div style={{fontFamily:T.serif,fontSize:"22px",fontWeight:"400"}}>Share today's state</div>
          <button onClick={onClose} style={{width:"36px",height:"36px",borderRadius:"50%",background:T.stoneLight,border:"none",cursor:"pointer",fontSize:"16px",color:T.muted}}>✕</button>
        </div>
        {/* Pet sticker preview */}
        <div style={{background:`linear-gradient(135deg,${moodObj.color}12,${moodObj.color}06)`,borderRadius:"20px",padding:"16px",marginBottom:"18px",display:"flex",gap:"16px",alignItems:"center",border:`1px solid ${moodObj.color}20`}}>
          <div className="petFloat" style={{flexShrink:0}}>
            <CutePet type={petType} mood={mood} size={72}/>
          </div>
          <div style={{flex:1}}>
            <div style={{fontFamily:T.serif,fontSize:"18px",fontWeight:"400",color:moodObj.color,marginBottom:"2px"}}>{moodObj.label}</div>
            {tags.length>0&&<div style={{fontSize:"12px",color:T.muted,marginTop:"2px"}}>{tags.slice(0,3).join(" · ")}</div>}
            <div style={{fontSize:"11px",color:T.sage,marginTop:"6px"}}>The recipient gets tailored advice on how to support you</div>
          </div>
        </div>
        <div style={{marginBottom:"18px"}}>
          <div style={{fontSize:"12px",color:T.muted,marginBottom:"8px"}}>Your name (optional)</div>
          <input value={nickname} onChange={e=>setNickname(e.target.value)} placeholder="e.g. Alex, Sam..." style={{width:"100%",padding:"12px 16px",background:T.bg,border:`1.5px solid ${T.stoneLight}`,borderRadius:"12px",fontSize:"14px",fontFamily:T.sans,color:T.ink,outline:"none"}}/>
        </div>
        <div style={{display:"flex",gap:"10px",marginBottom:"12px"}}>
          <button onClick={handleCopy} style={{flex:1,padding:"15px",borderRadius:"14px",border:`1.5px solid ${copied?T.sage:T.stoneLight}`,background:copied?T.sageLight:T.white,color:copied?T.sageDark:T.ink,fontSize:"13px",fontWeight:"600",cursor:"pointer",fontFamily:T.sans,transition:"all .2s"}}>
            {copied?"✓ Copied":"Copy link"}
          </button>
          <button onClick={handleLINE} style={{flex:1,padding:"15px",borderRadius:"14px",border:"none",background:"#06C755",color:T.white,fontSize:"13px",fontWeight:"600",cursor:"pointer",fontFamily:T.sans}}>
            Send via LINE
          </button>
        </div>
        <p style={{fontSize:"11px",color:T.stone,textAlign:"center",lineHeight:"1.6"}}>The person who opens this link sees advice on how to support you today.</p>
      </div>
    </div>
  );
}

// ── MAIN APP
export default function Bloom(){
  const [tab,setTab]=useState("home");
  const [logs,setLogs]=useState([]);
  const [journals,setJournals]=useState([]);
  const [showMorning,setShowMorning]=useState(false);
  const [morningStep,setMorningStep]=useState(0);
  const [mMood,setMMood]=useState(null);
  const [mTags,setMTags]=useState([]);
  const [mNote,setMNote]=useState("");
  const [plan,setPlan]=useState(null);
  const [planLoading,setPlanLoading]=useState(false);
  const [activeTech,setActiveTech]=useState(null);
  const [techStep,setTechStep]=useState(0);
  const [messages,setMessages]=useState([{role:"assistant",content:PET_PERSONALITIES.cat.greeting}]);
  const [input,setInput]=useState("");
  const [chatLoading,setChatLoading]=useState(false);
  const [avatarMood,setAvatarMood]=useState("neutral");
  const [filter,setFilter]=useState("All");
  const [insightTab,setInsightTab]=useState("stats");
  const [sanctuary,setSanctuary]=useState(null);
  const [showShare,setShowShare]=useState(false);
  const [shareDetected,setShareDetected]=useState(null);
  const [petType]=useState("cat");
  const [memeIdx,setMemeIdx]=useState(0);
  const [showPetPicker,setShowPetPicker]=useState(false);
  const [guideIdx,setGuideIdx]=useState(0);
  const [guideTyped,setGuideTyped]=useState("");
  const [typingDone,setTypingDone]=useState(false);
  const chatEnd=useRef(null);

  useEffect(()=>{
    const s=document.createElement("style");s.textContent=globalCSS;document.head.appendChild(s);
    const hash=window.location.hash;
    if(hash.startsWith("#share=")){
      const data=decodeShare(hash.slice(7));
      if(data){setShareDetected(data);return;}
    }
    initApp();
  },[]);
  useEffect(()=>{chatEnd.current?.scrollIntoView({behavior:"smooth"});},[messages]);
  useEffect(()=>{
    const msg=CAT_GUIDE_MSGS[guideIdx%CAT_GUIDE_MSGS.length].text;
    setGuideTyped("");setTypingDone(false);
    let i=0;
    const t=setInterval(()=>{i++;setGuideTyped(msg.slice(0,i));if(i>=msg.length){clearInterval(t);setTypingDone(true);}},38);
    return()=>clearInterval(t);
  },[guideIdx]);
  useEffect(()=>{
    if(!typingDone)return;
    const t=setTimeout(()=>setGuideIdx(i=>(i+1)%CAT_GUIDE_MSGS.length),3800);
    return()=>clearTimeout(t);
  },[typingDone]);
  useEffect(()=>{
    save("bloom_meme_idx",memeIdx);
  },[memeIdx]);

  const handleGuideAction=useCallback((action)=>{
    if(action==="checkin"){setShowMorning(true);setMorningStep(0);setMMood(null);setMTags([]);setMNote("");setPlan(null);}
    else setTab(action);
  },[]);

  const initApp=useCallback(async()=>{
    const [savedLogs,savedJournals,savedMeme]=await Promise.all([load("bloom_v3_logs"),load("bloom_journals"),load("bloom_meme_idx")]);
    if(savedLogs)setLogs(savedLogs);
    if(savedJournals)setJournals(savedJournals);
    if(savedMeme!=null)setMemeIdx(Number(savedMeme));
    const today=new Date().toDateString();
    const todayLogged=savedLogs?.some(l=>new Date(l.date).toDateString()===today);
    if(!todayLogged)setShowMorning(true);
  },[]);

  const submitMorning=useCallback(async()=>{
    setPlanLoading(true);setMorningStep(3);
    const result=await getPersonalizedPlan(mMood,mTags,mNote);
    setPlan(result);setPlanLoading(false);
    const entry={date:new Date().toISOString(),mood:mMood,tags:mTags,note:mNote,plan:result};
    setLogs(prev=>{const updated=[entry,...(prev||[])];save("bloom_v3_logs",updated);return updated;});
  },[mMood,mTags,mNote]);

  const sendMessage=useCallback(async()=>{
    if(!input.trim()||chatLoading)return;
    const userMsg={role:"user",content:input};
    const newMsgs=[...messages,userMsg];
    setMessages(newMsgs);setInput("");setChatLoading(true);setAvatarMood("thinking");
    const reply=await bloomChat(newMsgs.map(m=>({role:m.role,content:m.content})),petType);
    setMessages(prev=>[...prev,{role:"assistant",content:reply}]);
    setChatLoading(false);setAvatarMood("happy");
    setTimeout(()=>setAvatarMood("neutral"),3000);
  },[input,chatLoading,messages]);

  const openSanctuary=useCallback((mood,tags)=>{
    const scene=selectScene(mood,tags);
    setSanctuary(scene);
  },[]);

  const cats=useMemo(()=>["All",...new Set(METHODS.map(m=>m.cat))],[]);
  const filteredMethods=useMemo(()=>filter==="All"?METHODS:METHODS.filter(m=>m.cat===filter),[filter]);
  const chartData=useMemo(()=>(logs||[]).slice(0,14).reverse().map(l=>({day:new Date(l.date).toLocaleDateString("en",{weekday:"short"}),mood:l.mood})),[logs]);
  const avg7=useMemo(()=>logs?.slice(0,7).length?(logs.slice(0,7).reduce((s,l)=>s+l.mood,0)/logs.slice(0,7).length).toFixed(1):null,[logs]);
  const topTags=useMemo(()=>{const tc={};(logs||[]).slice(0,30).forEach(l=>(l.tags||[]).forEach(t=>{tc[t]=(tc[t]||0)+1;}));return Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,6);},[logs]);
  const recommended=useMemo(()=>plan?.methodIds?.map(id=>METHODS.find(m=>m.id===id)).filter(Boolean)||[],[plan]);
  const homeScene=useMemo(()=>SCENES[Math.floor(Math.random()*SCENES.length)],[]);

  // ── PARTNER VIEW (shared link)
  if(shareDetected)return <PartnerView shareData={shareDetected}/>;

  // ── SANCTUARY ACTIVE
  if(sanctuary){
    return(
      <SanctuaryScreen
        scene={sanctuary}
        onExit={()=>{setSanctuary(null);setShowMorning(false);}}
      />
    );
  }

  // ── MORNING CHECK-IN
  if(showMorning&&morningStep<4)return(
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#F0EDE6,#E8F0EC,#EDE8F5)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:T.sans}}>
      <div style={{width:"100%",maxWidth:"480px"}}>
        {morningStep===0&&(
          <div className="a1" style={{textAlign:"center"}}>
            {/* Pet card — full-bleed living avatar */}
            <div style={{marginBottom:"24px",position:"relative"}}>
              <PetCard type={petType} mood={mMood||3} width="100%" height={280} entrance showName flush startIdx={memeIdx}/>
              {/* Speech bubble */}
              <div key={petType} style={{
                position:"absolute",bottom:"58px",left:"14px",
                background:"white",borderRadius:"16px 16px 16px 4px",
                padding:"9px 13px",maxWidth:"54%",
                boxShadow:"0 4px 16px rgba(0,0,0,0.12)",
                fontSize:"12px",lineHeight:"1.5",color:T.ink,
                animation:"fadeIn .35s .82s both",
                zIndex:5,textAlign:"left",
              }}>
                {(PET_PERSONALITIES[petType]||PET_PERSONALITIES.cat).greeting}
              </div>
            </div>
            <div style={{padding:"0 24px"}}>
            <div style={{fontFamily:T.serif,fontSize:"32px",fontWeight:"300",color:T.ink,marginBottom:"6px",lineHeight:"1.2"}}>Good {new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}</div>
            <p style={{fontSize:"14px",color:T.muted,marginBottom:"28px"}}>How are you feeling right now?</p>
            <div style={{display:"flex",justifyContent:"center",gap:"16px",marginBottom:"40px"}}>
              {MOOD_OPTIONS.map(m=>(
                <button key={m.val} className="moodBtn" onClick={()=>setMMood(m.val)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"8px",background:"none",border:"none",cursor:"pointer",transform:mMood===m.val?"scale(1.2)":"scale(1)",filter:mMood&&mMood!==m.val?"opacity(.35)":"none",transition:"all .2s"}}>
                  <div style={{width:"56px",height:"56px",borderRadius:"50%",background:mMood===m.val?`${m.color}20`:T.white,border:`2.5px solid ${mMood===m.val?m.color:T.stoneLight}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:T.serif,fontSize:"22px",fontWeight:"300",color:mMood===m.val?m.color:T.stone,transition:"all .2s"}}>{m.val}</div>
                  <span style={{fontSize:"11px",color:mMood===m.val?m.color:T.stone,fontWeight:mMood===m.val?"600":"400"}}>{m.label}</span>
                </button>
              ))}
            </div>
            {mMood&&<button onClick={()=>setMorningStep(1)} style={{padding:"15px 40px",background:T.ink,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"15px",cursor:"pointer",fontFamily:T.sans}}>Continue →</button>}
            </div>
          </div>
        )}
        {morningStep===1&&(
          <div className="a1">
            <div style={{fontFamily:T.serif,fontSize:"26px",fontWeight:"300",marginBottom:"6px",textAlign:"center"}}>What's present for you?</div>
            <p style={{fontSize:"13px",color:T.muted,textAlign:"center",marginBottom:"28px"}}>Select all that feel true right now</p>
            <div style={{display:"flex",flexWrap:"wrap",gap:"8px",justifyContent:"center",marginBottom:"32px"}}>
              {TAGS.map(tag=>{const sel=mTags.includes(tag);return(<button key={tag} className="tagBtn" onClick={()=>setMTags(p=>sel?p.filter(x=>x!==tag):[...p,tag])} style={{padding:"9px 18px",borderRadius:"100px",border:`1.5px solid ${sel?T.sage:T.stoneLight}`,background:sel?T.sageLight:T.white,color:sel?T.sageDark:T.muted,fontSize:"13px",fontWeight:sel?"600":"400",cursor:"pointer",fontFamily:T.sans,transition:"all .15s"}}>{tag}</button>);})}
            </div>
            <div style={{display:"flex",gap:"10px"}}>
              <button onClick={()=>setMorningStep(0)} style={{flex:1,padding:"13px",background:"none",border:`1px solid ${T.stoneLight}`,borderRadius:"100px",color:T.muted,fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>← Back</button>
              <button onClick={()=>setMorningStep(2)} style={{flex:2,padding:"13px",background:T.ink,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Next →</button>
            </div>
          </div>
        )}
        {morningStep===2&&(
          <div className="a1">
            <div style={{fontFamily:T.serif,fontSize:"26px",fontWeight:"300",marginBottom:"6px",textAlign:"center"}}>Anything else?</div>
            <textarea value={mNote} onChange={e=>setMNote(e.target.value)} placeholder="What's on your mind..." style={{width:"100%",padding:"16px",background:T.white,border:`1.5px solid ${T.stoneLight}`,borderRadius:"16px",fontSize:"14px",fontFamily:T.sans,minHeight:"90px",resize:"none",color:T.ink,marginBottom:"20px"}}/>
            <div style={{display:"flex",gap:"10px"}}>
              <button onClick={()=>setMorningStep(1)} style={{flex:1,padding:"13px",background:"none",border:`1px solid ${T.stoneLight}`,borderRadius:"100px",color:T.muted,fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>← Back</button>
              <button onClick={submitMorning} style={{flex:2,padding:"13px",background:T.sage,border:"none",borderRadius:"100px",color:T.white,fontWeight:"600",fontSize:"14px",cursor:"pointer",fontFamily:T.sans}}>Get my plan</button>
            </div>
          </div>
        )}
        {morningStep===3&&(
          <div>
            {planLoading?(
              <div style={{textAlign:"center",padding:"60px 0"}}>
                <div style={{width:"48px",height:"48px",border:`3px solid ${T.stoneLight}`,borderTopColor:T.sage,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 20px"}}/>
                <div style={{fontFamily:T.serif,fontSize:"22px",fontWeight:"300",color:T.muted,fontStyle:"italic"}}>Finding what will help you most...</div>
              </div>
            ):plan&&(
              <div className="a1">
                <div style={{textAlign:"center",marginBottom:"24px"}}>
                  <div style={{fontFamily:T.serif,fontSize:"20px",fontWeight:"400",color:T.sageDark,fontStyle:"italic",lineHeight:"1.5",padding:"0 8px"}}>"{plan.affirmation}"</div>
                  {plan.insight&&<div style={{fontSize:"12px",color:T.muted,marginTop:"10px"}}>{plan.insight}</div>}
                </div>
                <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:"10px",textAlign:"center"}}>Your plan for today</div>
                {recommended.map(m=>(
                  <div key={m.id} className="lift" onClick={()=>{setActiveTech(m);setTechStep(0);}} style={{background:T.white,borderRadius:"16px",padding:"14px",marginBottom:"8px",display:"flex",gap:"12px",alignItems:"center",border:`1px solid ${T.stoneLight}`}}>
                    <div style={{width:"4px",height:"36px",borderRadius:"2px",background:m.color,flexShrink:0}}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:"10px",color:m.color,fontWeight:"600",textTransform:"uppercase"}}>{m.hormone}</div>
                      <div style={{fontWeight:"600",fontSize:"14px"}}>{m.title}</div>
                    </div>
                    <div style={{color:T.stone}}>›</div>
                  </div>
                ))}

                {/* SANCTUARY BUTTON — the key new feature */}
                <div style={{marginTop:"16px",background:"linear-gradient(135deg,#1a2e1a,#0e1e2e)",borderRadius:"20px",overflow:"hidden",position:"relative"}}>
                  <div style={{position:"absolute",inset:0,backgroundImage:"url(https://images.unsplash.com/photo-1448375240767-bc4bcc8f3a1e?w=600&q=60&fit=crop)",backgroundSize:"cover",backgroundPosition:"center",opacity:0.35}}/>
                  <div style={{position:"relative",padding:"22px 20px"}}>
                    <div style={{fontFamily:T.serif,fontSize:"19px",fontWeight:"300",color:T.white,marginBottom:"6px"}}>Step into your sanctuary</div>
                    <div style={{fontSize:"12px",color:"rgba(255,255,255,0.6)",marginBottom:"18px",lineHeight:"1.5"}}>Nature sounds and scenes. Take a moment to rest.</div>
                    <button
                      onClick={()=>openSanctuary(mMood,mTags)}
                      style={{padding:"13px 24px",background:"rgba(255,255,255,0.15)",border:"1.5px solid rgba(255,255,255,0.35)",borderRadius:"100px",color:T.white,fontSize:"13px",fontWeight:"600",cursor:"pointer",fontFamily:T.sans,backdropFilter:"blur(12px)",letterSpacing:"0.04em",display:"flex",alignItems:"center",gap:"8px"}}>
                      Enter sanctuary
                    </button>
                  </div>
                </div>

                <button onClick={()=>setShowShare(true)} style={{width:"100%",marginTop:"10px",padding:"13px",background:T.white,border:`1.5px solid ${T.sage}`,borderRadius:"100px",color:T.sage,fontSize:"13px",fontWeight:"600",cursor:"pointer",fontFamily:T.sans,display:"flex",alignItems:"center",justifyContent:"center",gap:"8px"}}>
                  Share today's state
                </button>
                <button onClick={()=>setShowMorning(false)} style={{width:"100%",marginTop:"8px",padding:"13px",background:"none",border:`1px solid ${T.stoneLight}`,borderRadius:"100px",color:T.muted,fontSize:"13px",cursor:"pointer",fontFamily:T.sans}}>
                  Skip → Enter Bloom
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <TechOverlay activeTech={activeTech} techStep={techStep} setActiveTech={setActiveTech} setTechStep={setTechStep}/>
      {showShare&&<ShareModal mood={mMood} tags={mTags} note={mNote} petType={petType} onClose={()=>setShowShare(false)}/>}
    </div>
  );

  // ── MAIN APP
  const NAV=[["home","Home"],["journal","Journal"],["chat","Pet"],["methods","Tools"],["insights","Insights"]];
  const onHome=tab==="home";

  return(
    <div style={{minHeight:"100vh",background:T.bg,fontFamily:T.sans,color:T.ink}}>
      <TechOverlay activeTech={activeTech} techStep={techStep} setActiveTech={setActiveTech} setTechStep={setTechStep}/>

      <nav style={{position:"fixed",bottom:0,left:0,right:0,background:"rgba(255,255,255,0.97)",backdropFilter:"blur(24px)",borderTop:`1px solid rgba(0,0,0,0.07)`,display:"flex",zIndex:100,padding:"10px 0 18px"}}>
        {NAV.map(([id,label])=>(
          <button key={id} className="navBtn" onClick={()=>setTab(id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"5px",padding:"4px 2px",border:"none",background:"none",cursor:"pointer"}}>
            <div style={{width:"4px",height:"4px",borderRadius:"50%",background:tab===id?T.sage:"transparent",transition:"background .2s"}}/>
            <span style={{fontSize:"10px",fontWeight:tab===id?"600":"400",color:tab===id?T.sage:T.stone,letterSpacing:"0.04em",transition:"color .2s"}}>{label}</span>
          </button>
        ))}
      </nav>

      <div style={{maxWidth:"480px",margin:"0 auto",padding:"0 0 88px"}}>

        {tab==="home"&&(
          <div style={{position:"fixed",inset:"0 0 88px 0",background:"#FAFAF8",overflow:"hidden",zIndex:1,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
            <CatAvatar size={280} mood={logs[0]?.mood||3} talking={!typingDone}/>

            {/* Speech bubble */}
            <div key={guideIdx} style={{
              position:"absolute",top:"44px",left:"16px",right:"16px",
              animation:"bubblePop .38s cubic-bezier(.34,1.56,.64,1) both",
              zIndex:10,
            }}>
              <div style={{
                background:"#ffffff",
                borderRadius:"22px",
                padding:"18px 22px 16px",
                boxShadow:"0 6px 32px rgba(0,0,0,0.12)",
                border:"1px solid rgba(0,0,0,0.06)",
                position:"relative",
              }}>
                <div style={{fontSize:"18px",fontFamily:T.serif,fontWeight:"400",color:T.ink,lineHeight:"1.4",minHeight:"54px"}}>
                  {guideTyped}
                  <span style={{animation:"blinkCursor .9s infinite",opacity:typingDone?0:1,color:T.sage}}>|</span>
                </div>
                {/* pointer triangle */}
                <div style={{position:"absolute",bottom:"-11px",left:"28px",width:0,height:0,borderLeft:"11px solid transparent",borderRight:"11px solid transparent",borderTop:"11px solid #ffffff",filter:"drop-shadow(0 3px 2px rgba(0,0,0,0.06))"}}/>
              </div>
            </div>

            {/* Action buttons */}
            {typingDone&&(
              <div style={{
                position:"absolute",bottom:"24px",left:0,right:0,
                display:"flex",justifyContent:"center",gap:"10px",
                zIndex:10,animation:"fadeUp .3s ease both",
              }}>
                <button onClick={()=>handleGuideAction(CAT_GUIDE_MSGS[guideIdx%CAT_GUIDE_MSGS.length].action)} style={{
                  padding:"15px 36px",background:T.ink,border:"none",
                  borderRadius:"100px",color:"white",fontSize:"15px",
                  fontWeight:"600",cursor:"pointer",fontFamily:T.sans,
                  boxShadow:"0 6px 24px rgba(0,0,0,0.22)",
                }}>
                  {CAT_GUIDE_MSGS[guideIdx%CAT_GUIDE_MSGS.length].label}
                </button>
                <button onClick={()=>{setGuideIdx(i=>(i+1)%CAT_GUIDE_MSGS.length);setTypingDone(false);}} style={{
                  width:"50px",height:"50px",background:"rgba(0,0,0,0.08)",border:"none",
                  borderRadius:"50%",cursor:"pointer",fontSize:"18px",color:T.ink,
                }}>›</button>
              </div>
            )}


            {/* Crisis chip */}
            <div style={{
              position:"absolute",top:"16px",left:"16px",
              background:"rgba(224,122,95,0.12)",border:"1px solid rgba(224,122,95,0.3)",
              borderRadius:"100px",padding:"5px 12px",
              fontSize:"11px",color:"#c0603a",fontWeight:"600",zIndex:10,
            }}>
              Crisis? <strong>988</strong>
            </div>
          </div>
        )}

        {tab==="journal"&&(
          <div>
            <CatGuide screen="journal" height={200}/>
            <JournalTab journals={journals} setJournals={setJournals}/>
          </div>
        )}

        {tab==="chat"&&(
          <div style={{display:"flex",flexDirection:"column",height:"100vh",paddingBottom:"88px"}}>
            {/* Pet card — full-bleed living avatar hero */}
            <div style={{flexShrink:0,background:T.bg}}>
              <div style={{position:"relative"}}>
                <PetCard type={petType} mood={logs[0]?.mood||3} width="100%" height={300} entrance showName flush startIdx={memeIdx}/>
                {/* Speech bubble overlay */}
                <div key={`sb-${petType}`} style={{
                  position:"absolute",top:"14px",right:"12px",
                  background:"rgba(255,255,255,0.96)",
                  borderRadius:"16px 16px 4px 16px",
                  padding:"10px 13px",maxWidth:"46%",
                  boxShadow:"0 4px 20px rgba(0,0,0,0.13)",
                  fontSize:"12px",lineHeight:"1.55",color:T.ink,
                  animation:"fadeIn .35s .82s both",
                  zIndex:5,
                }}>
                  {(PET_PERSONALITIES[petType]||PET_PERSONALITIES.cat).greeting}
                  <div style={{position:"absolute",bottom:"-6px",right:"13px",width:0,height:0,borderLeft:"6px solid transparent",borderTop:"6px solid rgba(255,255,255,0.96)"}}/>
                </div>
              </div>
            </div>
            <div style={{margin:"10px 16px 6px",padding:"7px 14px",background:T.coralLight,borderRadius:"10px",fontSize:"11px",color:T.coral,flexShrink:0}}>
              Crisis? <strong>988</strong> · Text HOME to <strong>741741</strong>
            </div>
            <div style={{flex:1,overflowY:"auto",padding:"4px 16px 0",display:"flex",flexDirection:"column",gap:"14px"}}>
              {messages.map((m,i)=>(
                <div key={i} className="msgIn" style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",alignItems:"flex-end",gap:"8px"}}>
                  {m.role==="assistant"&&(
                    <div style={{width:34,height:34,borderRadius:"50%",overflow:"hidden",flexShrink:0,border:`1.5px solid ${T.stoneLight}`}}>
                      <CatAvatar size={34} mood={logs[0]?.mood||3}/>
                    </div>
                  )}
                  <div style={{maxWidth:"78%",padding:"12px 16px",borderRadius:m.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px",background:m.role==="user"?T.sage:T.white,color:m.role==="user"?T.white:T.ink,fontSize:"14px",lineHeight:"1.65",border:m.role==="assistant"?`1px solid ${T.stoneLight}`:"none"}}>
                    {m.content}
                  </div>
                </div>
              ))}
              {chatLoading&&(
                <div style={{display:"flex",alignItems:"flex-end",gap:"8px"}}>
                  <div style={{width:34,height:34,borderRadius:"50%",overflow:"hidden",flexShrink:0,border:`1.5px solid ${T.stoneLight}`}}>
                    <CatAvatar size={34} mood={logs[0]?.mood||3}/>
                  </div>
                  <div style={{padding:"12px 16px",background:T.white,borderRadius:"16px",border:`1px solid ${T.stoneLight}`,display:"flex",gap:"4px"}}>
                    {[0,1,2].map(i=><div key={i} style={{width:"6px",height:"6px",borderRadius:"50%",background:T.stone,animation:`pulse2 1.2s ${i*.2}s infinite`}}/>)}
                  </div>
                </div>
              )}
              <div ref={chatEnd}/>
            </div>
            <div style={{flexShrink:0,padding:"12px 16px 0",borderTop:`1px solid ${T.stoneLight}`,background:T.bg,display:"flex",gap:"10px",alignItems:"flex-end"}}>
              <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}}} placeholder="What's on your mind..." style={{flex:1,padding:"12px 16px",background:T.white,border:`1.5px solid ${T.stoneLight}`,borderRadius:"18px",fontSize:"14px",fontFamily:T.sans,resize:"none",minHeight:"46px",maxHeight:"110px",lineHeight:"1.5",color:T.ink}} rows={1}/>
              <button onClick={sendMessage} disabled={chatLoading||!input.trim()} style={{width:"46px",height:"46px",borderRadius:"50%",background:input.trim()?T.sage:T.stoneLight,border:"none",cursor:input.trim()?"pointer":"default",fontSize:"18px",flexShrink:0,transition:"background .2s",display:"flex",alignItems:"center",justifyContent:"center",color:T.white}}>→</button>
            </div>
          </div>
        )}

        {tab==="methods"&&(
          <div>
            <CatGuide screen="methods" height={200}/>
          <div style={{padding:"20px 20px 0"}}>
            <div className="a1" style={{marginBottom:"20px"}}>
              <div style={{fontFamily:T.serif,fontSize:"26px",fontWeight:"300",marginBottom:"4px"}}>Methods</div>
              <p style={{fontSize:"13px",color:T.muted}}>Evidence-based. Neuroscience-backed.</p>
            </div>
            <div className="a2" style={{display:"flex",gap:"8px",overflowX:"auto",marginBottom:"20px",paddingBottom:"4px"}}>
              {cats.map(c=>(
                <button key={c} onClick={()=>setFilter(c)} style={{padding:"7px 14px",borderRadius:"100px",border:`1.5px solid ${filter===c?T.sage:T.stoneLight}`,background:filter===c?T.sageLight:T.white,color:filter===c?T.sageDark:T.muted,fontSize:"12px",fontWeight:filter===c?"600":"400",cursor:"pointer",whiteSpace:"nowrap",fontFamily:T.sans,flexShrink:0,transition:"all .15s"}}>
                  {c.replace(/^[^\s]+\s/,"")}
                </button>
              ))}
            </div>
            {filteredMethods.map((m,i)=>(
              <div key={m.id} className={`techCard a${Math.min(i%3+1,5)}`} onClick={()=>{setActiveTech(m);setTechStep(0);}} style={{background:T.white,borderRadius:"18px",padding:"16px",marginBottom:"10px",border:`1px solid ${T.stoneLight}`,display:"flex",gap:"12px",alignItems:"center"}}>
                <div style={{width:"4px",height:"42px",borderRadius:"2px",background:m.color,flexShrink:0}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:"10px",color:m.color,fontWeight:"700",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"1px"}}>{m.hormone}</div>
                  <div style={{fontWeight:"600",fontSize:"14px",marginBottom:"1px"}}>{m.title}</div>
                  <div style={{fontSize:"11px",color:T.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.cat.replace(/^[^\s]+\s/,"")} · {m.time}</div>
                </div>
                <div style={{color:T.stone,fontSize:"18px",flexShrink:0}}>›</div>
              </div>
            ))}
          </div>
          </div>
        )}

        {tab==="insights"&&(
          <div>
            <CatGuide screen="insights" height={200}/>
          <div style={{padding:"20px 20px 0"}}>
            <div className="a1" style={{marginBottom:"20px"}}>
              <div style={{fontFamily:T.serif,fontSize:"30px",fontWeight:"300",marginBottom:"4px"}}>Insights</div>
              <p style={{fontSize:"14px",color:T.muted}}>Understanding yourself is healing</p>
            </div>
            <div className="a2" style={{display:"flex",gap:"8px",marginBottom:"20px"}}>
              {[["stats","Stats"],["calendar","Calendar"]].map(([id,label])=>(
                <button key={id} onClick={()=>setInsightTab(id)} style={{flex:1,padding:"10px",borderRadius:"100px",border:`1.5px solid ${insightTab===id?T.sage:T.stoneLight}`,background:insightTab===id?T.sageLight:T.white,color:insightTab===id?T.sageDark:T.muted,fontSize:"13px",fontWeight:insightTab===id?"600":"400",cursor:"pointer",fontFamily:T.sans,transition:"all .15s"}}>{label}</button>
              ))}
            </div>
            {insightTab==="calendar"&&<CalendarView logs={logs} journals={journals}/>}
            {insightTab==="stats"&&(
              logs.length===0?(
                <div style={{textAlign:"center",padding:"60px 20px",color:T.muted}}>
                  <div style={{width:"48px",height:"48px",borderRadius:"50%",border:`1.5px solid ${T.stoneLight}`,margin:"0 auto 16px",display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{width:"12px",height:"12px",borderRadius:"50%",background:T.sage}}/></div>
                  <div style={{fontFamily:T.serif,fontSize:"20px",marginBottom:"8px"}}>Nothing yet</div>
                  <p style={{fontSize:"13px",lineHeight:"1.6"}}>Complete your morning check-in and patterns will appear here.</p>
                </div>
              ):(
                <>
                  <div className="a2" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"10px",marginBottom:"16px"}}>
                    {[[logs.length,"Check-ins",T.sage],[avg7?`${avg7}/5`:"—","Avg Mood",T.lavender],[journals?.length||0,"Journals",T.amber]].map(([v,l,c])=>(
                      <div key={l} style={{background:T.white,borderRadius:"16px",padding:"16px 10px",border:`1px solid ${T.stoneLight}`,textAlign:"center"}}>
                        <div style={{fontFamily:T.serif,fontSize:"30px",fontWeight:"300",color:c,lineHeight:1}}>{v}</div>
                        <div style={{fontSize:"11px",color:T.muted,marginTop:"5px"}}>{l}</div>
                      </div>
                    ))}
                  </div>
                  {chartData.length>1&&(
                    <div className="a3" style={{background:T.white,borderRadius:"20px",padding:"20px",border:`1px solid ${T.stoneLight}`,marginBottom:"14px"}}>
                      <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"14px"}}>Mood Over Time</div>
                      <ResponsiveContainer width="100%" height={130}>
                        <AreaChart data={chartData}>
                          <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.sage} stopOpacity={0.25}/><stop offset="95%" stopColor={T.sage} stopOpacity={0}/></linearGradient></defs>
                          <XAxis dataKey="day" tick={{fontSize:10,fontFamily:T.sans,fill:T.stone}} axisLine={false} tickLine={false}/>
                          <YAxis domain={[1,5]} hide/>
                          <Tooltip contentStyle={{fontFamily:T.sans,fontSize:12,borderRadius:"10px",border:`1px solid ${T.stoneLight}`}} formatter={v=>[MOOD_OPTIONS.find(o=>o.val===v)?.label||v,"Mood"]}/>
                          <Area type="monotone" dataKey="mood" stroke={T.sage} strokeWidth={2.5} fill="url(#ag)" dot={{fill:T.sage,r:4,strokeWidth:0}}/>
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  {topTags.length>0&&(
                    <div className="a4" style={{background:T.white,borderRadius:"20px",padding:"20px",border:`1px solid ${T.stoneLight}`,marginBottom:"14px"}}>
                      <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"14px"}}>Most Common Emotions</div>
                      {topTags.map(([tag,count])=>(
                        <div key={tag} style={{marginBottom:"11px"}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px",fontSize:"13px"}}>
                            <span style={{fontWeight:"500"}}>{tag}</span>
                            <span style={{color:T.muted}}>{count}×</span>
                          </div>
                          <div style={{height:"4px",background:T.stoneLight,borderRadius:"2px",overflow:"hidden"}}>
                            <div style={{height:"100%",width:`${(count/topTags[0][1])*100}%`,background:T.sage,borderRadius:"2px",transition:"width .6s ease"}}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="a5">
                    <div style={{fontSize:"11px",color:T.muted,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"10px"}}>Recent Check-ins</div>
                    {logs.slice(0,5).map((l,i)=>{const mo=MOOD_OPTIONS.find(o=>o.val===l.mood)||{};return(
                      <div key={i} style={{background:T.white,borderRadius:"14px",padding:"14px 16px",marginBottom:"8px",border:`1px solid ${T.stoneLight}`,display:"flex",gap:"12px",alignItems:"center"}}>
                        <div style={{width:"38px",height:"38px",borderRadius:"50%",background:`${mo.color}15`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:T.serif,fontSize:"16px",fontWeight:"300",color:mo.color,flexShrink:0}}>{l.mood}</div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:"11px",color:T.muted,marginBottom:"2px"}}>{new Date(l.date).toLocaleDateString("en",{weekday:"long",month:"short",day:"numeric"})}</div>
                          {l.tags?.length>0&&<div style={{fontSize:"11px",color:T.sage}}>{l.tags.slice(0,3).join(" · ")}</div>}
                        </div>
                        <div style={{fontFamily:T.serif,fontSize:"20px",color:mo.color,fontWeight:"300"}}>{l.mood}/5</div>
                      </div>
                    );})}
                  </div>
                </>
              )
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  );
}

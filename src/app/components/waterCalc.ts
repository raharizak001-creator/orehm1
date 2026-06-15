import type { AppConfig, WaterCalcResult } from "./types";

export function calcWater(distanceFiltered: number, config: AppConfig): WaterCalcResult {
  if (config.mode === "river") {
    const { sensorToGround } = config.river;
    const waterLevelCm = Math.max(0, sensorToGround - distanceFiltered);
    return { waterLevelCm, waterLevelPercent: 0 };
  }

  const { shape, cubic, cylindrical } = config.reservoir;

  if (shape === "cubic") {
    const { length, width, height, sensorHeight } = cubic;
    const waterLevelCm = Math.max(0, sensorHeight - distanceFiltered);
    const waterLevelPercent = Math.min(100, (waterLevelCm / height) * 100);
    const volumeM3 = (length * width * waterLevelCm) / 1_000_000; // cm³ → m³
    const maxVolumeM3 = (length * width * height) / 1_000_000;
    return { waterLevelCm, waterLevelPercent, volumeM3, maxVolumeM3 };
  } else {
    const { diameter, height, sensorHeight } = cylindrical;
    const r = diameter / 2;
    const waterLevelCm = Math.max(0, sensorHeight - distanceFiltered);
    const waterLevelPercent = Math.min(100, (waterLevelCm / height) * 100);
    const volumeM3 = (Math.PI * r * r * waterLevelCm) / 1_000_000;
    const maxVolumeM3 = (Math.PI * r * r * height) / 1_000_000;
    return { waterLevelCm, waterLevelPercent, volumeM3, maxVolumeM3 };
  }
}

// Median filter: returns filtered value and whether input was a spike
export function medianFilter(buffer: number[], newValue: number, maxDeviationPct = 0.2): { filtered: number; isSpike: boolean } {
  if (buffer.length < 3) return { filtered: newValue, isSpike: false };
  const sorted = [...buffer].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  if (median === 0) return { filtered: newValue, isSpike: false };
  const deviation = Math.abs(newValue - median) / median;
  if (deviation > maxDeviationPct) {
    return { filtered: median, isSpike: true };
  }
  return { filtered: newValue, isSpike: false };
}
